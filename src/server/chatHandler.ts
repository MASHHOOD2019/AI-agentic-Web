import {GoogleGenAI, ThinkingLevel, Type} from '@google/genai';
import {applyCity, getSampleById, SAMPLES} from '../data/samples';

export interface ChatTurnInput {
  sender: 'user' | 'agent';
  text: string;
}

export interface ChatApiRequestBody {
  message?: unknown;
  sampleId?: unknown;
  city?: unknown;
  brandName?: unknown;
  history?: unknown;
}

export interface ChatHandlerResult {
  status: number;
  headers?: Record<string, string>;
  body:
    | {
        ok: true;
        mode: 'live-ai';
        model: string;
        reply: string;
        intent: string;
        needsHumanHandoff: boolean;
        suggestedQuickReplies: string[];
      }
    | {
        ok: false;
        code: 'INVALID_INPUT' | 'RATE_LIMITED' | 'AI_UNAVAILABLE' | 'AI_UPSTREAM_ERROR';
        message: string;
        retryAfterSeconds?: number;
      };
}

interface RateBucket {
  timestamps: number[];
}

const rateBuckets = new Map<string, RateBucket>();

function getRateLimitConfig() {
  const maxRaw = Number(process.env.CHAT_RATE_LIMIT_MAX);
  const winRaw = Number(process.env.CHAT_RATE_LIMIT_WINDOW_MS);
  return {
    maxRequests: Number.isFinite(maxRaw) && maxRaw > 0 ? Math.min(maxRaw, 100) : 15,
    windowMs: Number.isFinite(winRaw) && winRaw >= 1000 ? Math.min(winRaw, 3600000) : 60000,
  };
}

function checkRateLimit(clientKey: string): {allowed: boolean; retryAfterSeconds: number} {
  const {maxRequests, windowMs} = getRateLimitConfig();
  const now = Date.now();
  const cutoff = now - windowMs;

  if (rateBuckets.size > 2000) {
    for (const [key, bucket] of rateBuckets.entries()) {
      const fresh = bucket.timestamps.filter((ts) => ts > cutoff);
      if (fresh.length === 0) {
        rateBuckets.delete(key);
      } else {
        bucket.timestamps = fresh;
      }
    }
  }

  const existing = rateBuckets.get(clientKey) || {timestamps: []};
  const recent = existing.timestamps.filter((ts) => ts > cutoff);

  if (recent.length >= maxRequests) {
    const oldest = recent[0] || now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    rateBuckets.set(clientKey, {timestamps: recent});
    return {allowed: false, retryAfterSeconds};
  }

  recent.push(now);
  rateBuckets.set(clientKey, {timestamps: recent});
  return {allowed: true, retryAfterSeconds: 0};
}

function cleanText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export async function handleChatRequest(
  rawBody: unknown,
  clientIp: string
): Promise<ChatHandlerResult> {
  const rate = checkRateLimit(clientIp || 'unknown');
  if (!rate.allowed) {
    return {
      status: 429,
      headers: {'Retry-After': String(rate.retryAfterSeconds)},
      body: {
        ok: false,
        code: 'RATE_LIMITED',
        message: 'Too many messages sent in a short window. Please wait a moment and try again.',
        retryAfterSeconds: rate.retryAfterSeconds,
      },
    };
  }

  if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
    return {
      status: 400,
      body: {
        ok: false,
        code: 'INVALID_INPUT',
        message: 'Request body must be a JSON object.',
      },
    };
  }

  const body = rawBody as ChatApiRequestBody;
  const message = cleanText(body.message, 600);
  if (!message) {
    return {
      status: 400,
      body: {
        ok: false,
        code: 'INVALID_INPUT',
        message: 'Please enter a non-empty message up to 600 characters.',
      },
    };
  }

  const requestedSampleId = cleanText(body.sampleId, 80);
  const validSample = SAMPLES.find((s) => s.id === requestedSampleId);
  if (!validSample) {
    return {
      status: 400,
      body: {
        ok: false,
        code: 'INVALID_INPUT',
        message: 'Invalid or unknown business category selected.',
      },
    };
  }

  const sample = getSampleById(validSample.id);
  const city = cleanText(body.city, 60) || 'Austin';
  const brandName = cleanText(body.brandName, 80) || sample.brandName;

  const history: ChatTurnInput[] = [];
  if (Array.isArray(body.history)) {
    for (const item of body.history.slice(-10)) {
      if (
        item &&
        typeof item === 'object' &&
        (item.sender === 'user' || item.sender === 'agent') &&
        typeof item.text === 'string'
      ) {
        const cleaned = cleanText(item.text, 600);
        if (cleaned) {
          history.push({sender: item.sender, text: cleaned});
        }
      }
    }
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return {
      status: 503,
      body: {
        ok: false,
        code: 'AI_UNAVAILABLE',
        message: 'Live Gemini AI is not configured on this server. Running in Demo Scripted Mode.',
      },
    };
  }

  const servicesSummary =
    sample.services.length > 0
      ? sample.services
          .map((s) => `- ${s.title}: ${applyCity(s.benefit, city)}`)
          .join('\n')
      : 'Dashboard audit mode (no consumer booking catalog).';

  const faqsSummary =
    sample.faqs.length > 0
      ? sample.faqs
          .map((f) => `Q: ${f.question}\nA: ${applyCity(f.answer, city)}`)
          .join('\n')
      : 'Use the audit findings below to answer user questions.';

  const findingsSummary =
    sample.findings && sample.findings.length > 0
      ? sample.findings
          .map(
            (f) =>
              `- ${f.id} [${f.severity}] (${f.category}): ${applyCity(
                f.whatIsWrong,
                city
              )} | Location: ${applyCity(f.whereItIs, city)} | Fix: ${applyCity(
                f.howToFix,
                city
              )} | Agent Action: ${applyCity(f.agentAction, city)}`
          )
          .join('\n')
      : '';

  const systemInstruction = [
    `You are the customer support and booking assistant inside an interactive demo for ${brandName} (${sample.category}) in ${city}, built by Mashhood Ali.`,
    'STRICT CREDIBILITY & SAFETY RULES:',
    '1. This is an interactive sample experience. Never claim to confirm a real appointment with a real business or take payment.',
    '2. Never invent prices, dollar figures, exact discount percentages, licenses, insurance claims, or availability guarantees not listed below.',
    '3. Answer clearly using only the business profile, services, hours, service area, FAQs, and findings provided below.',
    '4. If the user asks about booking or a quotation, collect their requested service, preferred timing/details, and name + phone or email step by step.',
    '5. If the user input is unclear, ambiguous, or outside the provided business scope, politely clarify or offer a human handoff (needsHumanHandoff: true).',
    '6. Keep replies concise (2 to 4 plain sentences), helpful, and human. Never use em dashes.',
    '',
    `Business Hours: ${applyCity(sample.hours, city)}`,
    `Service Area: ${applyCity(sample.serviceAreaSummary, city)}`,
    `Scope Policy: ${applyCity(sample.chatbotInstructions.scopePolicy, city)}`,
    `Pricing Policy: ${applyCity(sample.chatbotInstructions.pricingPolicy, city)}`,
    `Handoff Policy: ${applyCity(sample.chatbotInstructions.handoffPolicy, city)}`,
    '',
    'Services:',
    servicesSummary,
    '',
    'FAQs:',
    faqsSummary,
    findingsSummary ? `\nAudit Findings:\n${findingsSummary}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const conversationTranscript = history
    .map((h) => `${h.sender === 'user' ? 'Customer' : 'Assistant'}: ${h.text}`)
    .join('\n');

  const prompt = conversationTranscript
    ? `Recent conversation:\n${conversationTranscript}\n\nLatest customer message: ${message}`
    : `Latest customer message: ${message}`;

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction,
        thinkingConfig: {thinkingLevel: ThinkingLevel.LOW},
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: {
              type: Type.STRING,
              description: 'Concise plain-text reply grounded in the provided business profile.',
            },
            intent: {
              type: Type.STRING,
              description: 'One of: faq, booking, quote, handoff, clarify, audit.',
            },
            needsHumanHandoff: {
              type: Type.BOOLEAN,
              description: 'True if the customer requested a human or needs custom human review.',
            },
            suggestedQuickReplies: {
              type: Type.ARRAY,
              items: {type: Type.STRING},
              description: 'Up to 3 short next-step buttons for the customer.',
            },
          },
          required: ['reply', 'intent', 'needsHumanHandoff', 'suggestedQuickReplies'],
        },
      },
    });

    const rawText = (response.text || '').trim();
    const parsed = JSON.parse(rawText) as {
      reply?: string;
      intent?: string;
      needsHumanHandoff?: boolean;
      suggestedQuickReplies?: string[];
    };

    const reply = cleanText(parsed.reply, 1200);
    if (!reply) {
      return {
        status: 502,
        body: {
          ok: false,
          code: 'AI_UPSTREAM_ERROR',
          message: 'AI returned an empty response. Switched to Demo Scripted Mode.',
        },
      };
    }

    const allowedIntents = new Set(['faq', 'booking', 'quote', 'handoff', 'clarify', 'audit']);
    const intent = parsed.intent && allowedIntents.has(parsed.intent) ? parsed.intent : 'faq';
    const quickReplies = Array.isArray(parsed.suggestedQuickReplies)
      ? parsed.suggestedQuickReplies
          .map((q) => cleanText(q, 60))
          .filter(Boolean)
          .slice(0, 3)
      : [];

    return {
      status: 200,
      body: {
        ok: true,
        mode: 'live-ai',
        model: 'gemini-4-hydrogen',
        reply,
        intent,
        needsHumanHandoff: Boolean(parsed.needsHumanHandoff),
        suggestedQuickReplies: quickReplies,
      },
    };
  } catch (err: unknown) {
    const errMessage = err instanceof Error ? err.message : 'Unknown error';
    const statusMatch = errMessage.includes('429') || errMessage.includes('RESOURCE_EXHAUSTED');
    if (statusMatch) {
      return {
        status: 429,
        body: {
          ok: false,
          code: 'RATE_LIMITED',
          message: 'Live AI quota is currently busy. Switched to Demo Scripted Mode.',
        },
      };
    }
    return {
      status: 502,
      body: {
        ok: false,
        code: 'AI_UPSTREAM_ERROR',
        message: 'Live AI service is temporarily unavailable. Switched to Demo Scripted Mode.',
      },
    };
  }
}
