import {useEffect, useMemo, useRef, useState, FormEvent} from 'react';
import {
  Calendar,
  CheckCircle2,
  ClipboardList,
  MessageSquare,
  Minus,
  RotateCcw,
  Send,
  ShieldCheck,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import {applyCity, getCityAreas} from '../data/samples';
import type {
  AuditFinding,
  ChatMessage,
  PendingActionDraft,
  SampleConfig,
  SessionMemoryContext,
} from '../types';

interface AiAgentWidgetProps {
  sample: SampleConfig;
  city: string;
  brandName: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  externalPrompt: {id: number; text: string; finding?: AuditFinding} | null;
  onNavigate?: (targetId: string) => void;
}

type IntakeStage =
  | 'idle'
  | 'ask_slot'
  | 'ask_quote_details'
  | 'ask_contact'
  | 'ask_handoff_contact'
  | 'completed';

interface ChatIntakeState {
  kind: 'booking' | 'quote' | 'handoff';
  service: string;
  details: string;
  contact: string;
}

type AiTransportState = 'checking' | 'live-ai' | 'demo-fallback';

function nowTime(): string {
  return new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
}

function getTodayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

function getOrCreateSessionId(): string {
  if (typeof window === 'undefined') return 'session-ssr';
  const key = 'agentic_web_session_id_v2';
  const existing = window.sessionStorage.getItem(key);
  if (existing && existing.length >= 8) return existing;
  const created = `sess_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
  window.sessionStorage.setItem(key, created);
  return created;
}

function isGreeting(lower: string): boolean {
  const cleaned = lower.replace(/[!.,?]/g, '').trim();
  return ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening', 'help', 'start'].includes(
    cleaned
  );
}

function isHumanHandoffRequest(lower: string): boolean {
  return (
    lower.includes('human') ||
    lower.includes('person') ||
    lower.includes('real agent') ||
    lower.includes('staff') ||
    lower.includes('talk to someone') ||
    lower.includes('representative') ||
    lower.includes('manager')
  );
}

function isValidContactString(raw: string): boolean {
  const trimmed = raw.trim();
  if (trimmed.length < 4) return false;
  const digits = trimmed.replace(/\D/g, '');
  const hasEmail = /[^\s@]+@[^\s@]+\.[^\s@]+/.test(trimmed);
  return digits.length >= 7 || hasEmail;
}

function extractContactParts(raw: string): {name: string; phone: string; email: string; contact: string} {
  const emailMatch = raw.match(/[^\s,;]+@[^\s,;]+\.[^\s,;]+/);
  const email = emailMatch ? emailMatch[0].trim() : '';
  const phoneMatch = raw.match(/(\+?\d[\d\s\-()]{6,16}\d)/);
  const phone = phoneMatch ? phoneMatch[0].trim() : '';
  let namePart = raw
    .replace(email, '')
    .replace(phone, '')
    .replace(/[,;|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (namePart.length < 2) namePart = 'Guest Visitor';
  return {
    name: namePart.slice(0, 80),
    phone,
    email,
    contact: phone || email || raw.trim(),
  };
}

export function AiAgentWidget({
  sample,
  city,
  brandName,
  isOpen,
  onOpenChange,
  externalPrompt,
  onNavigate,
}: AiAgentWidgetProps) {
  const areas = getCityAreas(city);
  const [sessionId] = useState<string>(() => getOrCreateSessionId());
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [stage, setStage] = useState<IntakeStage>('idle');
  const [agentStepStatus, setAgentStepStatus] = useState<string | null>(null);
  const [aiTransport, setAiTransport] = useState<AiTransportState>('checking');
  const [transportNotice, setTransportNotice] = useState<string>('Checking Live AI connection...');
  const [isMinimized, setIsMinimized] = useState(false);
  const [submittingActionId, setSubmittingActionId] = useState<string | null>(null);
  const [sessionMemory, setSessionMemory] = useState<SessionMemoryContext>({sessionId});
  const [intake, setIntake] = useState<ChatIntakeState>({
    kind: 'booking',
    service: '',
    details: '',
    contact: '',
  });

  // Contextual Proactive Suggestion state (dismissible, never repeats)
  const [activeSuggestionId, setActiveSuggestionId] = useState<string | null>(null);
  const [suggestionsSuppressed, setSuggestionsSuppressed] = useState(false);
  const shownSuggestionIdsRef = useRef<Set<string>>(new Set());

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const lastHandledPromptId = useRef<number>(0);

  const storageKey = useMemo(
    () => `agentic_web_chat_v2_${sample.id}_${city.toLowerCase()}`,
    [sample.id, city]
  );

  const checkServerHealth = async () => {
    try {
      const res = await fetch('/api/health');
      if (!res.ok) {
        setAiTransport('demo-fallback');
        setTransportNotice('Live AI endpoint unreachable. Running in Demo Scripted Fallback.');
        return;
      }
      const data = (await res.json()) as {
        ok?: boolean;
        liveAiConfigured?: boolean;
        model?: string;
        toolsCount?: number;
      };
      if (data.liveAiConfigured) {
        setAiTransport('live-ai');
        setTransportNotice(
          `Live Gemini AI (${data.model || 'gemini-4-hydrogen'}) · ${data.toolsCount || 12} tools ready`
        );
      } else {
        setAiTransport('demo-fallback');
        setTransportNotice('GEMINI_API_KEY not configured on server. Running Demo Scripted Fallback.');
      }
    } catch {
      setAiTransport('demo-fallback');
      setTransportNotice('Live AI endpoint unavailable. Running Demo Scripted Fallback.');
    }
  };

  useEffect(() => {
    void checkServerHealth();
  }, []);

  const buildInitialMessages = (): ChatMessage[] => {
    if (sample.mode === 'dashboard') {
      return [
        {
          id: 'welcome',
          sender: 'agent',
          stepBadge: 'Assistant Ready',
          responseMode: aiTransport === 'live-ai' ? 'live-ai' : 'demo-scripted',
          text: `Hello. I am the AI assistant for the ${brandName} audit workspace. Ask me to prioritize High severity issues, explain any finding ID, or arrange a human consultation.`,
          quickReplies: [
            'Which high severity item should we fix first?',
            'Summarize all High issues',
            'Talk to a human',
          ],
          timestamp: nowTime(),
        },
      ];
    }

    const topServices = sample.services.slice(0, 2).map((s) => s.title);
    return [
      {
        id: 'welcome',
        sender: 'agent',
        stepBadge: 'Assistant Ready',
        responseMode: aiTransport === 'live-ai' ? 'live-ai' : 'demo-scripted',
        text: `Hello. I am the AI assistant for ${brandName} in ${city}. Ask about our services, business hours, pricing policy, or start a booking or quotation request. You can speak to a human anytime.`,
        quickReplies: [...topServices, 'Hours & Service Area', 'Request a quotation', 'Talk to a human'],
        timestamp: nowTime(),
      },
    ];
  };

  // Restore session conversation for this category or initialize cleanly
  useEffect(() => {
    try {
      const savedRaw = window.sessionStorage.getItem(storageKey);
      if (savedRaw) {
        const parsed = JSON.parse(savedRaw) as {
          messages?: ChatMessage[];
          memory?: SessionMemoryContext;
        };
        if (Array.isArray(parsed.messages) && parsed.messages.length > 0) {
          setMessages(parsed.messages);
          setSessionMemory(parsed.memory || {sessionId});
          setStage('idle');
          setAgentStepStatus(null);
          return;
        }
      }
    } catch {
      // Fall back to fresh conversation
    }
    setMessages(buildInitialMessages());
    setSessionMemory({sessionId});
    setStage('idle');
    setAgentStepStatus(null);
    setIntake({kind: 'booking', service: '', details: '', contact: ''});
    setInputValue('');
  }, [storageKey]);

  useEffect(() => {
    if (messages.length === 0) return;
    try {
      window.sessionStorage.setItem(
        storageKey,
        JSON.stringify({
          messages: messages.slice(-30),
          memory: sessionMemory,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [messages, sessionMemory, storageKey]);

  // Proactive category-aware suggestion bubble (never repeats, stops after dismissal)
  useEffect(() => {
    if (isOpen || suggestionsSuppressed) {
      setActiveSuggestionId(null);
      return;
    }

    const nextCandidate = sample.proactiveSuggestions.find(
      (s) => !shownSuggestionIdsRef.current.has(s.id)
    );
    if (!nextCandidate) {
      setActiveSuggestionId(null);
      return;
    }

    const timer = window.setTimeout(() => {
      shownSuggestionIdsRef.current.add(nextCandidate.id);
      setActiveSuggestionId(nextCandidate.id);
    }, 2400);

    return () => window.clearTimeout(timer);
  }, [sample.id, isOpen, suggestionsSuppressed, sample.proactiveSuggestions]);

  const activeSuggestion = useMemo(
    () => sample.proactiveSuggestions.find((s) => s.id === activeSuggestionId) || null,
    [sample.proactiveSuggestions, activeSuggestionId]
  );

  useEffect(() => {
    if (!externalPrompt || externalPrompt.id === lastHandledPromptId.current) return;
    lastHandledPromptId.current = externalPrompt.id;
    setIsMinimized(false);
    setActiveSuggestionId(null);
    onOpenChange(true);

    if (externalPrompt.finding) {
      const f = externalPrompt.finding;
      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        sender: 'user',
        text: `Explain ${f.id}: ${applyCity(f.whatIsWrong, city)}`,
        timestamp: nowTime(),
      };
      const agentMsg: ChatMessage = {
        id: `a-${Date.now() + 1}`,
        sender: 'agent',
        stepBadge: 'Audit Finding Explanation',
        responseMode: 'demo-scripted',
        executedTools: ['Inspected service details'],
        text: `${applyCity(f.aiSummary, city)} Automated action: ${applyCity(
          f.agentAction,
          city
        )} Prevention: ${applyCity(f.preventionNote, city)}`,
        quickReplies: ['Which high severity item should we fix first?', 'Talk to a human'],
        timestamp: nowTime(),
      };
      setMessages((prev) => [...prev, userMsg, agentMsg]);
      return;
    }

    if (externalPrompt.text) {
      void processUserMessage(externalPrompt.text);
    }
  }, [externalPrompt]);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      scrollEndRef.current?.scrollIntoView({behavior: 'smooth'});
    }
  }, [messages, agentStepStatus, isOpen, isMinimized]);

  const appendScriptedReply = (
    statusLabel: string,
    agentText: string,
    stepBadge: string,
    quickReplies?: string[],
    options?: {
      responseMode?: 'demo-scripted' | 'handoff';
      needsHumanHandoff?: boolean;
      executedTools?: string[];
      pendingAction?: PendingActionDraft | null;
    }
  ) => {
    setAgentStepStatus(statusLabel);
    window.setTimeout(() => {
      const a: ChatMessage = {
        id: `a-${Date.now() + 1}-${Math.random()}`,
        sender: 'agent',
        stepBadge,
        responseMode: options?.responseMode || 'demo-scripted',
        needsHumanHandoff: options?.needsHumanHandoff,
        executedTools: options?.executedTools,
        pendingAction: options?.pendingAction || null,
        text: agentText,
        quickReplies,
        timestamp: nowTime(),
      };
      setAgentStepStatus(null);
      setMessages((prev) => [...prev, a]);
    }, 220);
  };

  const handleConfirmPendingAction = async (msgId: string, draft: PendingActionDraft) => {
    setSubmittingActionId(msgId);
    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(draft.payload),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        referenceId?: string;
        status?: string;
        storageBackend?: string;
        message?: string;
      };

      if (!res.ok || !data.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-err-${Date.now()}`,
            sender: 'agent',
            stepBadge: 'Submission Validation',
            responseMode: 'demo-scripted',
            text: data.message || 'Unable to submit request. Please review details and try again.',
            timestamp: nowTime(),
          },
        ]);
        return;
      }

      setMessages((prev) =>
        prev.map((m) =>
          m.id === msgId
            ? {
                ...m,
                pendingAction: null,
              }
            : m
        )
      );

      const confirmationText =
        draft.kind === 'booking'
          ? `Demo booking request logged (${data.referenceId}). Status: "requested" (pending confirmation by ${brandName}). No real appointment has been confirmed.`
          : draft.kind === 'quote'
          ? `Quotation request submitted (${data.referenceId}) for business review. ${sample.pricingRule.summary}`
          : `Human follow-up request queued (${data.referenceId}) for ${brandName}'s team.`;

      setMessages((prev) => [
        ...prev,
        {
          id: `a-ok-${Date.now()}`,
          sender: 'agent',
          stepBadge: `Submitted · Ref ${data.referenceId}`,
          responseMode: draft.kind === 'handoff' ? 'handoff' : aiTransport === 'live-ai' ? 'live-ai' : 'demo-scripted',
          executedTools: [`Recorded ${draft.kind} request (${data.referenceId})`],
          text: confirmationText,
          quickReplies: ['Hours & Service Area', 'Start a new request'],
          timestamp: nowTime(),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-err-${Date.now()}`,
          sender: 'agent',
          stepBadge: 'Network Error',
          responseMode: 'demo-scripted',
          text: 'Could not reach the submission endpoint right now. Please try again.',
          timestamp: nowTime(),
        },
      ]);
    } finally {
      setSubmittingActionId(null);
    }
  };

  const runScriptedFallback = (text: string) => {
    const lower = text.toLowerCase();

    // Emergency / urgent trigger check in fallback
    const emergencyHit = sample.emergencyKeywords.find((kw) => lower.includes(kw));
    if (emergencyHit || isHumanHandoffRequest(lower)) {
      setIntake({kind: 'handoff', service: 'Human Follow-Up', details: text, contact: ''});
      setStage('ask_handoff_contact');
      const prefix = emergencyHit
        ? `It sounds like this may be urgent ("${emergencyHit}"). `
        : '';
      appendScriptedReply(
        'Preparing human handoff',
        `${prefix}${applyCity(sample.chatbotInstructions.handoffPolicy, city)} Share your name and phone number or email if you would like me to prepare a human handoff request for your confirmation.`,
        'Demo Scripted Fallback · Handoff',
        ['Alex Demo, 555-000-0000', 'alex@example.com'],
        {responseMode: 'handoff', needsHumanHandoff: true, executedTools: ['Checked escalation policy']}
      );
      return;
    }

    if (sample.mode === 'dashboard') {
      const findings = sample.findings || [];
      const highItems = findings.filter((f) => f.severity === 'High');

      if (isGreeting(lower)) {
        appendScriptedReply(
          'Checking audit overview',
          `Hello. This is the Demo Scripted Fallback for ${brandName}. Ask which High severity item to fix first, enter a finding ID like ${findings[0]?.id || 'ID'}, or request a human consultation.`,
          'Demo Scripted Fallback',
          ['Which high severity item should we fix first?', 'Summarize all High issues', 'Talk to a human'],
          {executedTools: ['Checked audit overview']}
        );
        return;
      }

      if (lower.includes('first') || lower.includes('priorit')) {
        const top = highItems[0] || findings[0];
        appendScriptedReply(
          'Inspecting priority queue',
          top
            ? `Priority item is ${top.id} (${top.category}): ${applyCity(
                top.whatIsWrong,
                city
              )} Suggested fix: ${applyCity(top.howToFix, city)}`
            : 'Start with High severity items first.',
          'Demo Scripted Fallback',
          ['Summarize all High issues', 'Talk to a human'],
          {executedTools: ['Listed audit checks']}
        );
        return;
      }

      if (lower.includes('high') || lower.includes('summar')) {
        const list = highItems.map((h) => `${h.id}: ${applyCity(h.whatIsWrong, city)}`).join(' ');
        appendScriptedReply(
          'Grouping High severity findings',
          highItems.length
            ? `There are ${highItems.length} example High severity items: ${list}`
            : 'No High severity findings are currently open.',
          'Demo Scripted Fallback',
          ['Which high severity item should we fix first?', 'Talk to a human'],
          {executedTools: ['Searched audit findings']}
        );
        return;
      }

      const matched = findings.find(
        (f) =>
          lower.includes(f.id.toLowerCase()) ||
          lower.includes(f.category.toLowerCase()) ||
          f.whatIsWrong.toLowerCase().includes(lower)
      );
      if (matched) {
        appendScriptedReply(
          'Inspecting finding details',
          `${matched.id} (${matched.severity}): ${applyCity(matched.aiSummary, city)}`,
          'Demo Scripted Fallback',
          ['Which high severity item should we fix first?', 'Talk to a human'],
          {executedTools: ['Inspected finding details']}
        );
        return;
      }

      appendScriptedReply(
        'Checking question scope',
        `In Demo Scripted Fallback for ${brandName}, I can prioritize High severity items, explain finding IDs (like ${findings[0]?.id || 'ID'}), or connect you with a human.`,
        'Demo Scripted Fallback · Clarification',
        ['Which high severity item should we fix first?', 'Talk to a human']
      );
      return;
    }

    // Website Mode scripted fallback stages
    if (stage === 'ask_handoff_contact') {
      if (!isValidContactString(text)) {
        appendScriptedReply(
          'Validating contact info',
          'Please share your name plus a valid 7+ digit phone number or email address so I can prepare your handoff request.',
          'Demo Scripted Fallback · Contact Validation',
          ['Alex Demo, 555-000-0000']
        );
        return;
      }
      const contact = extractContactParts(text);
      setSessionMemory((prev) => ({
        ...prev,
        customerName: contact.name,
        ...(contact.phone ? {customerPhone: contact.phone} : {}),
        ...(contact.email ? {customerEmail: contact.email} : {}),
      }));
      setStage('completed');
      const draft: PendingActionDraft = {
        kind: 'handoff',
        title: 'Confirm Human Handoff Request',
        statusLabel: 'Awaiting your confirmation (not yet submitted)',
        summary: `${contact.name} (${contact.contact}) · Reason: ${intake.details}`,
        requiresConfirmation: true,
        payload: {
          type: 'handoff',
          sampleId: sample.id,
          brandName,
          city,
          urgency: 'normal',
          reason: intake.details || 'Requested human follow-up',
          summary: `Fallback chat handoff from ${contact.name}`,
          customerName: contact.name,
          customerContact: contact.contact,
        },
      };
      appendScriptedReply(
        'Preparing handoff confirmation',
        'I have prepared your human handoff summary below. Click "Confirm & Submit Request" whenever you are ready to send it.',
        'Demo Scripted Fallback · Confirm Handoff',
        undefined,
        {responseMode: 'handoff', needsHumanHandoff: true, pendingAction: draft}
      );
      return;
    }

    if (stage === 'ask_quote_details') {
      if (text.length < 8) {
        appendScriptedReply(
          'Checking quote requirements',
          'Could you describe your requirement in at least a short sentence so the business team can review it properly?',
          'Demo Scripted Fallback · Clarification'
        );
        return;
      }
      setIntake((prev) => ({...prev, details: text}));
      setSessionMemory((prev) => ({...prev, quoteRequirements: text}));
      setStage('ask_contact');
      appendScriptedReply(
        'Applying pricing rules',
        `${sample.pricingRule.summary} Please share your name and best phone number or email so I can prepare the quotation request for your confirmation.`,
        'Demo Scripted Fallback · Contact Step',
        ['Alex Demo, 555-000-0000']
      );
      return;
    }

    if (stage === 'ask_slot') {
      if (text.length < 3) {
        appendScriptedReply(
          'Clarifying slot preference',
          `Which area in ${city} and preferred time window (${sample.bookingSettings.timeWindows[0]}) work best?`,
          'Demo Scripted Fallback · Clarification',
          [`${areas[0]}, ${sample.bookingSettings.timeWindows[0]}`]
        );
        return;
      }
      setIntake((prev) => ({...prev, details: text}));
      setSessionMemory((prev) => ({...prev, preferredTime: text}));
      setStage('ask_contact');
      appendScriptedReply(
        'Checking illustrative slots',
        'Thank you. Please share your name and phone number (or email) so I can prepare the demo booking request for your confirmation.',
        'Demo Scripted Fallback · Contact Step',
        ['Alex Demo, 555-000-0000']
      );
      return;
    }

    if (stage === 'ask_contact') {
      if (!isValidContactString(text)) {
        appendScriptedReply(
          'Validating contact info',
          'Please enter your name along with a valid 7+ digit phone number or email address.',
          'Demo Scripted Fallback · Validation',
          ['Alex Demo, 555-000-0000', 'Talk to a human']
        );
        return;
      }
      const contact = extractContactParts(text);
      setSessionMemory((prev) => ({
        ...prev,
        customerName: contact.name,
        ...(contact.phone ? {customerPhone: contact.phone} : {}),
        ...(contact.email ? {customerEmail: contact.email} : {}),
      }));
      setStage('completed');

      if (intake.kind === 'quote') {
        const draft: PendingActionDraft = {
          kind: 'quote',
          title: 'Confirm Quotation Request',
          statusLabel: 'Custom business review required · Awaiting confirmation',
          summary: `${intake.service} · "${intake.details}" · ${contact.name} (${contact.contact})`,
          requiresConfirmation: true,
          payload: {
            type: 'quote',
            sampleId: sample.id,
            brandName,
            city,
            service: intake.service,
            detailOption: applyCity(sample.quoteFormConfig.detailOptions[0] || 'Standard', city),
            requirements: intake.details,
            timeframe: 'This Week',
            area: areas[0] || city,
            customerName: contact.name,
            customerContact: contact.contact,
            source: 'chat-agent',
          },
        };
        appendScriptedReply(
          'Preparing quote confirmation',
          `${sample.pricingRule.summary} Review your quotation summary below and click Confirm when ready.`,
          'Demo Scripted Fallback · Confirm Quote',
          undefined,
          {pendingAction: draft, executedTools: ['Prepared quotation draft']}
        );
        return;
      }

      const defaultTime = sample.bookingSettings.timeWindows[0] || 'Morning Window';
      const draft: PendingActionDraft = {
        kind: 'booking',
        title: 'Confirm Demo Booking Request',
        statusLabel: 'Status will be "requested" (pending confirmation)',
        summary: `${intake.service} · ${getTodayIso()} · ${intake.details} · ${contact.name} (${
          contact.phone || contact.contact
        })`,
        requiresConfirmation: true,
        payload: {
          type: 'booking',
          sampleId: sample.id,
          brandName,
          city,
          service: intake.service,
          preferredDate: getTodayIso(),
          preferredTime: defaultTime,
          area: areas[0] || city,
          customerName: contact.name,
          customerPhone: contact.phone || contact.contact,
          customerEmail: contact.email || undefined,
          notes: intake.details,
          source: 'chat-agent',
        },
      };
      appendScriptedReply(
        'Preparing booking confirmation',
        'Please review the demo booking request details below and click Confirm to submit. No real appointment is booked.',
        'Demo Scripted Fallback · Confirm Booking',
        undefined,
        {pendingAction: draft, executedTools: ['Prepared booking draft']}
      );
      return;
    }

    if (isGreeting(lower)) {
      appendScriptedReply(
        'Ready',
        `Hello! Welcome to ${brandName} (${city}) in Demo Scripted Fallback. Hours: ${applyCity(
          sample.hours,
          city
        )}. Ask about services, pricing rules, or start a booking or quote request.`,
        'Demo Scripted Fallback',
        [...sample.services.slice(0, 2).map((s) => s.title), 'Hours & Service Area', 'Talk to a human'],
        {executedTools: ['Checked business hours']}
      );
      return;
    }

    const isPriceFaq =
      lower.includes('price') ||
      lower.includes('cost') ||
      lower.includes('quote') ||
      lower.includes('how much') ||
      lower.includes('estimate') ||
      lower.includes('fee');

    const isTimingFaq =
      lower.includes('timing') ||
      lower.includes('hour') ||
      lower.includes('when') ||
      lower.includes('open') ||
      lower.includes('schedule');

    const isAreaFaq =
      lower.includes('area') ||
      lower.includes('cover') ||
      lower.includes('where') ||
      lower.includes('neighborhood') ||
      lower.includes('location') ||
      areas.some((a) => lower.includes(a.toLowerCase()));

    if (isPriceFaq) {
      const chosen = sessionMemory.selectedService || sample.services[0]?.title || 'Service Inquiry';
      setIntake({kind: 'quote', service: chosen, details: '', contact: ''});
      setStage('ask_quote_details');
      appendScriptedReply(
        'Checking pricing rules',
        `${sample.pricingRule.summary} Tell me briefly what you need quoted for ${chosen}, and I will prepare a quotation request for review.`,
        'Demo Scripted Fallback · Quote Intake',
        [...sample.services.slice(0, 2).map((s) => s.title), 'Talk to a human'],
        {executedTools: ['Checked pricing rules']}
      );
      return;
    }

    if (isTimingFaq) {
      appendScriptedReply(
        'Checking business hours',
        `Configured hours for ${brandName}: ${applyCity(sample.hours, city)}. ${applyCity(
          sample.chatbotInstructions.hoursSummary,
          city
        )}`,
        'Demo Scripted Fallback · Hours',
        [...sample.services.slice(0, 2).map((s) => s.title), 'Request a quotation', 'Talk to a human'],
        {executedTools: ['Checked business hours']}
      );
      return;
    }

    if (isAreaFaq) {
      appendScriptedReply(
        'Checking service area',
        `${applyCity(sample.serviceAreaSummary, city)}. Areas include ${areas.slice(0, 4).join(', ')}.`,
        'Demo Scripted Fallback · Service Area',
        [...sample.services.slice(0, 2).map((s) => s.title), 'Talk to a human'],
        {executedTools: ['Checked service area']}
      );
      return;
    }

    const matchedFaq = sample.faqs.find((f) => {
      const qWords = f.question.toLowerCase().split(/\W+/).filter((w) => w.length > 4);
      return qWords.some((w) => lower.includes(w));
    });
    if (matchedFaq) {
      appendScriptedReply(
        'Searching FAQs',
        applyCity(matchedFaq.answer, city),
        'Demo Scripted Fallback · FAQ',
        ['Book a Demo Slot', 'Request a quotation', 'Talk to a human'],
        {executedTools: ['Searched business FAQs']}
      );
      return;
    }

    const matchedService = sample.services.find((s) => {
      const titleLower = s.title.toLowerCase();
      const titleWords = titleLower.split(/\W+/).filter((w) => w.length > 3);
      return (
        lower.includes(titleLower) ||
        titleLower.includes(lower) ||
        titleWords.some((w) => lower.includes(w))
      );
    });

    if (matchedService || lower.includes('book') || lower.includes('appointment') || lower.includes('slot')) {
      const chosenService = matchedService
        ? matchedService.title
        : sessionMemory.selectedService || sample.services[0]?.title || 'Service Inquiry';
      setSessionMemory((prev) => ({...prev, selectedService: chosenService}));
      setIntake({kind: 'booking', service: chosenService, details: '', contact: ''});
      setStage('ask_slot');
      appendScriptedReply(
        'Checking demo availability',
        `Let's prepare a demo booking request for ${chosenService}. Which neighborhood in ${city} and preferred time window (${sample.bookingSettings.timeWindows[0]}) would you like?`,
        'Demo Scripted Fallback · Slot Step',
        [
          `${areas[0]}, ${sample.bookingSettings.timeWindows[0]}`,
          `${areas[1] || areas[0]}, ${sample.bookingSettings.timeWindows[1] || sample.bookingSettings.timeWindows[0]}`,
          'Talk to a human',
        ],
        {executedTools: ['Checked demo availability']}
      );
      return;
    }

    appendScriptedReply(
      'Checking question scope',
      `In Demo Scripted Fallback (Live AI offline), I can answer ${brandName} hours, service areas, FAQs, pricing rules, or start a booking/quote request. Which would help most?`,
      'Demo Scripted Fallback · Clarification',
      [...sample.services.slice(0, 2).map((s) => s.title), 'Hours & Service Area', 'Talk to a human']
    );
  };

  const processUserMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}-${Math.random()}`,
      sender: 'user',
      text,
      timestamp: nowTime(),
    };
    const recentHistory = messages.slice(-10).map((m) => ({
      sender: m.sender,
      text: m.text,
    }));

    setMessages((prev) => [...prev, userMsg]);

    if (aiTransport !== 'demo-fallback') {
      setAgentStepStatus('Reasoning & checking business tools');
      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            message: text,
            sampleId: sample.id,
            city,
            brandName,
            sessionId,
            history: recentHistory,
          }),
        });

        const data = (await res.json()) as {
          ok?: boolean;
          mode?: 'live-ai';
          model?: string;
          reply?: string;
          executedTools?: string[];
          sessionContext?: SessionMemoryContext;
          pendingAction?: PendingActionDraft | null;
          needsHumanHandoff?: boolean;
          suggestedQuickReplies?: string[];
          message?: string;
        };

        if (res.ok && data.ok && data.reply) {
          setAiTransport('live-ai');
          setTransportNotice(`Live Gemini AI (${data.model || 'gemini-4-hydrogen'}) · Session memory active`);
          if (data.sessionContext) {
            setSessionMemory(data.sessionContext);
          }
          setAgentStepStatus(null);
          const aiMsg: ChatMessage = {
            id: `a-${Date.now() + 1}-${Math.random()}`,
            sender: 'agent',
            stepBadge: data.needsHumanHandoff
              ? 'Live Gemini AI · Human Handoff'
              : 'Live Gemini AI',
            responseMode: data.needsHumanHandoff ? 'handoff' : 'live-ai',
            needsHumanHandoff: data.needsHumanHandoff,
            executedTools: data.executedTools,
            pendingAction: data.pendingAction || null,
            text: data.reply,
            quickReplies:
              data.suggestedQuickReplies && data.suggestedQuickReplies.length > 0
                ? data.suggestedQuickReplies
                : ['Talk to a human'],
            timestamp: nowTime(),
          };
          setMessages((prev) => [...prev, aiMsg]);
          return;
        }

        setAiTransport('demo-fallback');
        setTransportNotice(
          data.message || 'Live AI unavailable. Running in Demo Scripted Fallback.'
        );
      } catch {
        setAiTransport('demo-fallback');
        setTransportNotice('Live AI connection unavailable. Running in Demo Scripted Fallback.');
      }
    }

    runScriptedFallback(text);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || agentStepStatus) return;
    const val = inputValue;
    setInputValue('');
    void processUserMessage(val);
  };

  const handleClearMemory = async () => {
    try {
      window.sessionStorage.removeItem(storageKey);
      await fetch('/api/submissions', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({type: 'session-clear', sessionId}),
      });
    } catch {
      // Non-fatal
    }
    setMessages(buildInitialMessages());
    setSessionMemory({sessionId});
    setStage('idle');
    setAgentStepStatus(null);
    setIntake({kind: 'booking', service: '', details: '', contact: ''});
  };

  const rememberedChips = [
    sessionMemory.customerName ? `Name: ${sessionMemory.customerName}` : null,
    sessionMemory.selectedService ? `Service: ${sessionMemory.selectedService}` : null,
    sessionMemory.preferredTime ? `Time: ${sessionMemory.preferredTime}` : null,
    sessionMemory.quoteRequirements ? 'Quote scope saved' : null,
  ].filter(Boolean) as string[];

  return (
    <div className="fixed bottom-16 md:bottom-5 right-3 sm:right-5 z-40 flex flex-col items-end gap-2.5 max-w-[calc(100vw-24px)]">
      {/* Dismissible Contextual Proactive Suggestion Bubble */}
      {!isOpen && activeSuggestion && (
        <div
          role="region"
          aria-label="Contextual assistant suggestion"
          className="w-[300px] sm:w-[340px] rounded-xl border border-slate-200 bg-white p-3.5 shadow-lg ios-transition"
        >
          <div className="flex items-start justify-between gap-2 mb-2">
            <span className="text-[11px] font-semibold text-slate-500">
              {brandName} · Assistant Tip
            </span>
            <button
              type="button"
              onClick={() => {
                setActiveSuggestionId(null);
                setSuggestionsSuppressed(true);
              }}
              aria-label="Dismiss assistant suggestions"
              className="p-0.5 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-xs text-slate-800 leading-relaxed mb-2.5">
            {activeSuggestion.headline}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveSuggestionId(null);
                setIsMinimized(false);
                onOpenChange(true);
                void processUserMessage(activeSuggestion.prompt);
              }}
              style={{backgroundColor: sample.primaryColor}}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white hover:opacity-95 ios-transition cursor-pointer"
            >
              {activeSuggestion.actionLabel}
            </button>
            {activeSuggestion.targetSection && onNavigate && (
              <button
                type="button"
                onClick={() => {
                  setActiveSuggestionId(null);
                  onNavigate(activeSuggestion.targetSection!);
                }}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                Jump to section
              </button>
            )}
          </div>
        </div>
      )}

      {/* Expanded / Minimized Assistant Panel */}
      {isOpen && (
        <section
          aria-label={`${brandName} AI Assistant`}
          className={`w-[calc(100vw-24px)] sm:w-[420px] flex flex-col rounded-xl border border-slate-200 bg-white shadow-2xl overflow-hidden ios-transition ${
            isMinimized ? 'max-h-[58px]' : 'max-h-[78vh]'
          }`}
        >
          {/* Header */}
          <div
            style={{backgroundColor: sample.primaryColor}}
            className="px-4 py-3 text-white flex items-center justify-between gap-2 shrink-0"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    aiTransport === 'live-ai' ? 'bg-emerald-300' : 'bg-amber-300'
                  }`}
                />
                <h2 className="font-display text-sm font-bold truncate">
                  {brandName} AI Assistant
                </h2>
              </div>
              {!isMinimized && (
                <p className="text-[11px] text-white/90 truncate pl-4">
                  {aiTransport === 'live-ai'
                    ? 'Live Gemini AI · Tool-enabled'
                    : 'Demo Scripted Fallback (AI offline)'}
                </p>
              )}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => void processUserMessage('Talk to a human')}
                title="Request human handoff"
                aria-label="Request human handoff"
                className="px-2 py-1 rounded-md text-[11px] font-semibold text-white bg-white/15 hover:bg-white/25 ios-transition cursor-pointer inline-flex items-center gap-1"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Human</span>
              </button>
              <button
                type="button"
                onClick={() => setIsMinimized(!isMinimized)}
                aria-label={isMinimized ? 'Expand assistant' : 'Minimize assistant'}
                title={isMinimized ? 'Expand' : 'Minimize'}
                className="p-1.5 rounded-md text-white/85 hover:text-white hover:bg-white/15 ios-transition cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleClearMemory}
                aria-label="Clear session memory and reset chat"
                title="Clear session memory"
                className="p-1.5 rounded-md text-white/85 hover:text-white hover:bg-white/15 ios-transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Close assistant"
                className="p-1.5 rounded-md text-white/85 hover:text-white hover:bg-white/15 ios-transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {!isMinimized && (
            <>
              {/* Connection Status & Privacy Banner */}
              <div className="px-3.5 py-2 bg-slate-100 border-b border-slate-200 flex items-center justify-between gap-2 text-[11px] text-slate-600">
                <span className="truncate">{transportNotice}</span>
                {aiTransport === 'demo-fallback' ? (
                  <button
                    type="button"
                    onClick={() => {
                      setAiTransport('checking');
                      setTransportNotice('Re-checking Live AI connection...');
                      void checkServerHealth();
                    }}
                    className="font-semibold text-slate-900 underline shrink-0 cursor-pointer"
                  >
                    Retry AI
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 text-slate-500 shrink-0">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Session-only</span>
                  </span>
                )}
              </div>

              {/* Remembered Context Strip */}
              {rememberedChips.length > 0 && (
                <div className="px-3.5 py-2 bg-white border-b border-slate-200 flex items-center justify-between gap-2 text-[11px] text-slate-700">
                  <span className="truncate">
                    <span className="font-semibold text-slate-900">Remembered:</span>{' '}
                    {rememberedChips.join(' · ')}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleClearMemory()}
                    className="text-slate-500 hover:text-slate-900 inline-flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Clear</span>
                  </button>
                </div>
              )}

              {/* Quick Workflow Shortcuts */}
              {onNavigate && (
                <div className="px-3.5 py-1.5 bg-slate-50 border-b border-slate-200 flex items-center gap-3 overflow-x-auto text-[11px] font-medium text-slate-600">
                  {sample.mode === 'website' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onNavigate('#book')}
                        className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap cursor-pointer"
                      >
                        <Calendar className="w-3 h-3" />
                        <span>Open Booking Form</span>
                      </button>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={() => onNavigate('#quote')}
                        className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap cursor-pointer"
                      >
                        <ClipboardList className="w-3 h-3" />
                        <span>Open Quote Form</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onNavigate('#findings')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 whitespace-nowrap cursor-pointer"
                    >
                      <ClipboardList className="w-3 h-3" />
                      <span>Jump to Audit Findings</span>
                    </button>
                  )}
                </div>
              )}

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
                {messages.map((msg, idx) => {
                  const isLast = idx === messages.length - 1;
                  return (
                    <div key={msg.id} className="space-y-2">
                      <div
                        className={`flex flex-col ${
                          msg.sender === 'user' ? 'items-end' : 'items-start'
                        }`}
                      >
                        {msg.sender === 'agent' && (
                          <span className="text-[10px] font-mono font-medium text-slate-500 mb-1">
                            {msg.stepBadge || 'Assistant'} · {msg.timestamp}
                            {msg.executedTools && msg.executedTools.length > 0
                              ? ` · Tools: ${msg.executedTools.join(', ')}`
                              : ''}
                          </span>
                        )}
                        <div
                          style={
                            msg.sender === 'user' ? {backgroundColor: sample.primaryColor} : undefined
                          }
                          className={`max-w-[90%] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                            msg.sender === 'user'
                              ? 'text-white'
                              : 'bg-white text-slate-800 border border-slate-200'
                          }`}
                        >
                          {msg.text}
                        </div>
                      </div>

                      {/* Explicit Confirmation Card (required before backend submission) */}
                      {msg.pendingAction && (
                        <div className="rounded-xl border border-slate-300 bg-white p-3.5 space-y-2.5">
                          <div className="flex items-start gap-2">
                            <CheckCircle2
                              className="w-4 h-4 shrink-0 mt-0.5"
                              style={{color: sample.primaryColor}}
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-900">
                                {msg.pendingAction.title}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {msg.pendingAction.statusLabel}
                              </p>
                            </div>
                          </div>
                          <p className="text-xs text-slate-700 bg-slate-50 rounded-lg p-2.5 border border-slate-200">
                            {msg.pendingAction.summary}
                          </p>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={submittingActionId === msg.id}
                              onClick={() =>
                                void handleConfirmPendingAction(msg.id, msg.pendingAction!)
                              }
                              style={{backgroundColor: sample.primaryColor}}
                              className="flex-1 h-9 px-3 rounded-lg text-xs font-semibold text-white hover:opacity-95 disabled:opacity-50 ios-transition cursor-pointer"
                            >
                              {submittingActionId === msg.id
                                ? 'Submitting...'
                                : 'Confirm & Submit Request'}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void processUserMessage('I would like to update those details first.')
                              }
                              className="h-9 px-3 rounded-lg text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 cursor-pointer"
                            >
                              Edit
                            </button>
                          </div>
                        </div>
                      )}

                      {msg.sender === 'agent' &&
                        isLast &&
                        !agentStepStatus &&
                        !msg.pendingAction &&
                        msg.quickReplies &&
                        msg.quickReplies.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {msg.quickReplies.map((reply) => (
                              <button
                                key={reply}
                                type="button"
                                onClick={() => void processUserMessage(reply)}
                                style={{borderColor: sample.primaryColor, color: sample.primaryColor}}
                                className="px-2.5 py-1.5 text-xs font-semibold bg-white border rounded-lg hover:bg-slate-50 ios-transition ios-press cursor-pointer text-left"
                              >
                                {reply}
                              </button>
                            ))}
                          </div>
                        )}
                    </div>
                  );
                })}

                {agentStepStatus && (
                  <div className="flex justify-start">
                    <div className="rounded-xl px-3.5 py-2 bg-white border border-slate-200 text-xs font-mono text-slate-600">
                      {agentStepStatus}...
                    </div>
                  </div>
                )}
                <div ref={scrollEndRef} />
              </div>

              {/* Input + Privacy Notice */}
              <div className="p-3 bg-white border-t border-slate-200 shrink-0">
                <form onSubmit={handleSubmit} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    maxLength={600}
                    placeholder="Ask anything, request a quote, or book a slot..."
                    aria-label="Ask the AI assistant"
                    className="flex-1 h-10 px-3 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-2 focus:outline-offset-0"
                  />
                  <button
                    type="submit"
                    disabled={Boolean(agentStepStatus)}
                    aria-label="Send message"
                    style={{backgroundColor: sample.primaryColor}}
                    className="w-10 h-10 rounded-lg text-white flex items-center justify-center shrink-0 hover:opacity-95 disabled:opacity-50 ios-transition ios-press cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
                <p className="text-[11px] text-slate-500 text-center mt-2">
                  Illustrative demo assistant · Submissions require your confirmation · Clear memory anytime
                </p>
              </div>
            </>
          )}
        </section>
      )}

      {/* Floating Launcher */}
      <button
        type="button"
        onClick={() => {
          setActiveSuggestionId(null);
          if (isOpen && isMinimized) {
            setIsMinimized(false);
          } else {
            onOpenChange(!isOpen);
            setIsMinimized(false);
          }
        }}
        style={{backgroundColor: sample.primaryColor}}
        className="h-12 px-4 rounded-xl text-white shadow-lg flex items-center gap-2.5 text-sm font-semibold hover:opacity-95 ios-transition ios-press cursor-pointer"
      >
        <span
          aria-hidden="true"
          className={`w-2 h-2 rounded-full shrink-0 ${
            aiTransport === 'live-ai' ? 'bg-emerald-300' : 'bg-amber-300'
          }`}
        />
        {isOpen && !isMinimized ? (
          <>
            <X className="w-4 h-4" />
            <span>Close Assistant</span>
          </>
        ) : (
          <>
            <MessageSquare className="w-4 h-4" />
            <span>{isOpen && isMinimized ? 'Resume AI Agent' : 'Ask AI Agent'}</span>
          </>
        )}
      </button>
    </div>
  );
}
