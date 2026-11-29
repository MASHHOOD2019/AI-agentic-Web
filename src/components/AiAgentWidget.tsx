import {useEffect, useRef, useState, FormEvent} from 'react';
import {MessageSquare, RotateCcw, Send, UserCheck, X} from 'lucide-react';
import {applyCity, getCityAreas} from '../data/samples';
import {AuditFinding, ChatMessage, SampleConfig} from '../types';

interface AiAgentWidgetProps {
  sample: SampleConfig;
  city: string;
  brandName: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  externalPrompt: {id: number; text: string; finding?: AuditFinding} | null;
}

type IntakeStage =
  | 'idle'
  | 'ask_slot'
  | 'ask_quote_details'
  | 'ask_contact'
  | 'ask_handoff_contact'
  | 'ask_reminder'
  | 'completed';

interface ChatIntakeState {
  kind: 'booking' | 'quote' | 'handoff';
  service: string;
  details: string;
  contact: string;
}

type AiTransportState = 'checking' | 'live-ai' | 'demo-fallback';

const FLOW_STEPS = [
  '1. Intent Check',
  '2. Details & Slot',
  '3. Contact Info',
  '4. Summary / Handoff',
] as const;

function nowTime(): string {
  return new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
}

function isGreeting(lower: string): boolean {
  const cleaned = lower.replace(/[!.,?]/g, '').trim();
  return [
    'hi',
    'hello',
    'hey',
    'good morning',
    'good afternoon',
    'good evening',
    'help',
    'start',
  ].includes(cleaned);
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

function isLikelyUnclearInput(raw: string): boolean {
  const trimmed = raw.trim();
  if (trimmed.length <= 2) return true;
  if (/^[^a-zA-Z0-9]+$/.test(trimmed)) return true;
  const words = trimmed.split(/\s+/);
  if (words.length === 1 && trimmed.length > 14) return true;
  return false;
}

export function AiAgentWidget({
  sample,
  city,
  brandName,
  isOpen,
  onOpenChange,
  externalPrompt,
}: AiAgentWidgetProps) {
  const areas = getCityAreas(city);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [stage, setStage] = useState<IntakeStage>('idle');
  const [agentStepStatus, setAgentStepStatus] = useState<string | null>(null);
  const [aiTransport, setAiTransport] = useState<AiTransportState>('checking');
  const [transportNotice, setTransportNotice] = useState<string>(
    'Checking Live AI availability...'
  );
  const [intake, setIntake] = useState<ChatIntakeState>({
    kind: 'booking',
    service: '',
    details: '',
    contact: '',
  });

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const lastHandledPromptId = useRef<number>(0);

  const activeFlowIndex =
    stage === 'idle'
      ? 0
      : stage === 'ask_slot' || stage === 'ask_quote_details'
      ? 1
      : stage === 'ask_contact' || stage === 'ask_handoff_contact'
      ? 2
      : 3;

  // Check if server-side Gemini API is configured without exposing any key
  const checkServerHealth = async () => {
    try {
      const res = await fetch('/api/health');
      if (!res.ok) {
        setAiTransport('demo-fallback');
        setTransportNotice('Live AI endpoint unreachable. Running in Demo Scripted Mode.');
        return;
      }
      const data = (await res.json()) as {ok?: boolean; liveAiConfigured?: boolean};
      if (data.liveAiConfigured) {
        setAiTransport('live-ai');
        setTransportNotice('Live AI (Gemini) connected via server.');
      } else {
        setAiTransport('demo-fallback');
        setTransportNotice('GEMINI_API_KEY not set on server. Running in Demo Scripted Mode.');
      }
    } catch {
      setAiTransport('demo-fallback');
      setTransportNotice('Live AI endpoint unavailable. Running in Demo Scripted Mode.');
    }
  };

  useEffect(() => {
    checkServerHealth();
  }, []);

  const buildInitialMessages = (): ChatMessage[] => {
    if (sample.mode === 'dashboard') {
      return [
        {
          id: 'welcome',
          sender: 'agent',
          stepBadge: 'Demo Assistant Ready',
          responseMode: 'demo-scripted',
          text: `Hi. I am the support assistant for the ${brandName} demo. I can explain any audit finding, summarize High priority issues, or connect you with Mashhood Ali for a custom audit.`,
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
        stepBadge: 'Demo Assistant Ready',
        responseMode: 'demo-scripted',
        text: `Hi. I am the customer support demo assistant for ${brandName} in ${city}. Ask about our services, hours, pricing policy, or request a demo booking or quote. You can also ask to speak with a human anytime.`,
        quickReplies: [
          ...topServices,
          'Hours & Service Area',
          'Get a Quote',
          'Talk to a human',
        ],
        timestamp: nowTime(),
      },
    ];
  };

  useEffect(() => {
    setMessages(buildInitialMessages());
    setStage('idle');
    setAgentStepStatus(null);
    setIntake({kind: 'booking', service: '', details: '', contact: ''});
    setInputValue('');
  }, [sample.id, city, brandName]);

  useEffect(() => {
    if (!externalPrompt || externalPrompt.id === lastHandledPromptId.current) return;
    lastHandledPromptId.current = externalPrompt.id;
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
        stepBadge: 'Demo Scripted Explanation',
        responseMode: 'demo-scripted',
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
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({behavior: 'smooth'});
    }
  }, [messages, agentStepStatus, isOpen]);

  const appendScriptedReply = (
    statusLabel: string,
    agentText: string,
    stepBadge: string,
    quickReplies?: string[],
    responseMode: 'demo-scripted' | 'handoff' = 'demo-scripted',
    needsHumanHandoff = false
  ) => {
    setAgentStepStatus(statusLabel);
    window.setTimeout(() => {
      const a: ChatMessage = {
        id: `a-${Date.now() + 1}-${Math.random()}`,
        sender: 'agent',
        stepBadge,
        responseMode,
        needsHumanHandoff,
        text: agentText,
        quickReplies,
        timestamp: nowTime(),
      };
      setAgentStepStatus(null);
      setMessages((prev) => [...prev, a]);
    }, 240);
  };

  const runScriptedFallback = (text: string) => {
    const lower = text.toLowerCase();

    // 1. Human Handoff request at any point
    if (isHumanHandoffRequest(lower)) {
      setIntake({kind: 'handoff', service: 'Human Follow-Up', details: text, contact: ''});
      setStage('ask_handoff_contact');
      appendScriptedReply(
        'Preparing human handoff',
        `Of course. I can prepare a handoff note for ${brandName}'s team (${applyCity(
          sample.chatbotInstructions.handoffPolicy,
          city
        )}). Please share your name and phone number or email so someone can follow up.`,
        'Human Handoff Ready',
        ['Alex Demo, 555-000-0000', 'alex@example.com'],
        'handoff',
        true
      );
      return;
    }

    // 2. Dashboard Mode scripted intelligence
    if (sample.mode === 'dashboard') {
      const findings = sample.findings || [];
      const highItems = findings.filter((f) => f.severity === 'High');

      if (isGreeting(lower)) {
        appendScriptedReply(
          'Checking audit overview',
          `Hello. This is an illustrative audit dashboard for ${brandName}. Ask which High severity item to fix first, search by finding ID (like ${findings[0]?.id || 'ID'}), or ask to talk to a human.`,
          'Demo Scripted Mode',
          ['Which high severity item should we fix first?', 'Summarize all High issues', 'Talk to a human']
        );
        return;
      }

      if (lower.includes('first') || lower.includes('priorit')) {
        const top = highItems[0] || findings[0];
        appendScriptedReply(
          'Checking severity queue',
          top
            ? `Priority item is ${top.id} (${top.category}): ${applyCity(
                top.whatIsWrong,
                city
              )} Suggested fix: ${applyCity(top.howToFix, city)}`
            : 'Start with High severity items first.',
          'Demo Scripted Mode',
          ['Summarize all High issues', 'Talk to a human']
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
          'Demo Scripted Mode',
          ['Which high severity item should we fix first?', 'Talk to a human']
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
          'Demo Scripted Mode',
          ['Which high severity item should we fix first?', 'Talk to a human']
        );
        return;
      }

      appendScriptedReply(
        'Checking scope',
        `I could not match that to a specific finding in the ${brandName} sample. Try entering a finding ID (such as ${findings[0]?.id || 'ID'}), asking for High priority items, or selecting Talk to a human.`,
        'Clarification Needed',
        ['Which high severity item should we fix first?', 'Talk to a human']
      );
      return;
    }

    // 3. Website Mode multi-step state machine
    if (stage === 'ask_handoff_contact') {
      if (!isValidContactString(text)) {
        appendScriptedReply(
          'Checking contact info',
          'Please include your name along with a valid phone number (7+ digits) or email address so the team can reach you.',
          'Contact Validation',
          ['Alex Demo, 555-000-0000']
        );
        return;
      }
      setStage('completed');
      appendScriptedReply(
        'Logging human handoff summary',
        `Demo handoff brief ready for ${text}. In a live deployment, this conversation summary is sent straight to ${brandName}'s team for personal follow-up.`,
        'Human Handoff Logged (Demo)',
        ['Start over', 'Hours & Service Area'],
        'handoff',
        true
      );
      return;
    }

    if (stage === 'ask_reminder') {
      setStage('completed');
      const wantsReminder =
        lower.includes('yes') || lower.includes('sure') || lower.includes('remind');
      appendScriptedReply(
        'Updating demo summary',
        wantsReminder
          ? 'Demo reminder preference noted. Remember this is an illustrative demo only, and no real appointment was scheduled.'
          : 'Got it, no reminder preference added. Let me know if you want to test another service or speak with a human.',
        'Demo Summary Complete',
        ['Book another service', 'Get a Quote', 'Talk to a human']
      );
      return;
    }

    if (stage === 'ask_quote_details') {
      if (text.length < 5) {
        appendScriptedReply(
          'Clarifying requirements',
          'Could you share a brief sentence about what you need quoted so we can include it in your summary?',
          'Clarification Needed'
        );
        return;
      }
      setIntake((prev) => ({...prev, details: text}));
      setStage('ask_contact');
      appendScriptedReply(
        'Preparing quote intake',
        'Thank you. What is your name and best phone number or email so the team can confirm your custom estimate?',
        'Step 3: Contact Details',
        ['Alex Demo, 555-000-0000']
      );
      return;
    }

    if (stage === 'ask_slot') {
      if (text.length < 3 || isLikelyUnclearInput(text)) {
        appendScriptedReply(
          'Clarifying slot preference',
          `Could you share your preferred day, time window, and area in ${city}?`,
          'Clarification Needed',
          [`${areas[0]}, Today Afternoon`, `${areas[1] || areas[0]}, Tomorrow Morning`]
        );
        return;
      }
      setIntake((prev) => ({...prev, details: text}));
      setStage('ask_contact');
      appendScriptedReply(
        'Checking schedule preferences',
        'Noted. What is your name and phone number or email to complete your demo booking request summary?',
        'Step 3: Contact Details',
        ['Alex Demo, 555-000-0000']
      );
      return;
    }

    if (stage === 'ask_contact') {
      if (!isValidContactString(text)) {
        appendScriptedReply(
          'Validating contact info',
          'To finish your demo summary, please enter your name plus a valid 7+ digit phone number or email address.',
          'Contact Validation',
          ['Alex Demo, 555-000-0000', 'Talk to a human']
        );
        return;
      }
      const completed = {...intake, contact: text};
      setIntake(completed);
      setStage('ask_reminder');
      appendScriptedReply(
        'Generating demo summary',
        `Demo ${completed.kind === 'quote' ? 'quotation' : 'booking'} request logged for ${
          completed.service
        } (${completed.details}, contact: ${completed.contact}). Illustrative demo only: no real appointment was booked. Would you like to simulate a reminder preference?`,
        'Demo Summary Ready',
        ['Yes, add reminder', 'No thanks']
      );
      return;
    }

    // Idle / Completed stage: handle greetings, FAQs, quotes, bookings, or unclear text politely
    if (isGreeting(lower)) {
      appendScriptedReply(
        'Ready',
        `Hello! Welcome to the ${brandName} demo in ${city}. I can explain our services, share business hours (${applyCity(
          sample.hours,
          city
        )}), start a demo quote or booking, or connect you to a human.`,
        'Demo Scripted Mode',
        [...sample.services.slice(0, 2).map((s) => s.title), 'Hours & Service Area', 'Talk to a human']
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
      setIntake({kind: 'quote', service: sample.services[0]?.title || 'Custom Request', details: '', contact: ''});
      setStage('ask_quote_details');
      appendScriptedReply(
        'Checking pricing policy',
        `${applyCity(sample.chatbotInstructions.pricingPolicy, city)} ${applyCity(
          sample.faqQuickAnswers.price,
          city
        )} Tell me briefly what service or scope you need quoted, or ask to talk to a human.`,
        'Demo Scripted Mode · Quote Intake',
        [...sample.services.slice(0, 2).map((s) => s.title), 'Talk to a human']
      );
      return;
    }

    if (isTimingFaq) {
      appendScriptedReply(
        'Checking business hours',
        `Hours: ${applyCity(sample.hours, city)}. ${applyCity(
          sample.faqQuickAnswers.timing,
          city
        )} Would you like to start a demo booking request?`,
        'Demo Scripted Mode · Hours',
        [...sample.services.slice(0, 2).map((s) => s.title), 'Get a Quote', 'Talk to a human']
      );
      return;
    }

    if (isAreaFaq) {
      appendScriptedReply(
        'Checking service area',
        `${applyCity(sample.serviceAreaSummary, city)}. ${applyCity(
          sample.faqQuickAnswers.area,
          city
        )} Which service are you interested in?`,
        'Demo Scripted Mode · Area',
        [...sample.services.slice(0, 2).map((s) => s.title), 'Talk to a human']
      );
      return;
    }

    // Check FAQ match
    const matchedFaq = sample.faqs.find((f) => {
      const qWords = f.question
        .toLowerCase()
        .split(/\W+/)
        .filter((w) => w.length > 4);
      return qWords.some((w) => lower.includes(w));
    });
    if (matchedFaq) {
      appendScriptedReply(
        'Checking business FAQs',
        applyCity(matchedFaq.answer, city),
        'Demo Scripted Mode · FAQ',
        ['Book a Demo Slot', 'Get a Quote', 'Talk to a human']
      );
      return;
    }

    // Check matching service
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
        : sample.services[0]?.title || 'Service Inquiry';
      setIntake({kind: 'booking', service: chosenService, details: '', contact: ''});
      setStage('ask_slot');
      appendScriptedReply(
        'Checking service scope',
        `Great, let's set up a demo booking request for ${chosenService}. Which area in ${city} and what preferred day and time window work best?`,
        'Step 2: Details & Slot',
        [
          `${areas[0]}, Today Afternoon`,
          `${areas[1] || areas[0]}, Tomorrow Morning`,
          'Talk to a human',
        ]
      );
      return;
    }

    // Unclear / unrecognized input fallback (polite clarification + handoff)
    appendScriptedReply(
      'Checking question scope',
      `I want to make sure I give you accurate information and never guess policies or prices. In this ${brandName} demo, I can help with ${sample.services
        .slice(0, 3)
        .map((s) => s.title)
        .join(', ')}, hours, service areas, or connect you with a human. Which would you prefer?`,
      'Clarification Needed',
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
    const recentHistory = messages.slice(-8).map((m) => ({
      sender: m.sender,
      text: m.text,
    }));

    setMessages((prev) => [...prev, userMsg]);

    // If the user is already mid-way through local structured contact collection or explicitly wants a human handoff,
    // or if live AI is unavailable, try server first unless in structured fallback mode.
    if (aiTransport !== 'demo-fallback') {
      setAgentStepStatus('Calling Live AI (Gemini)');
      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            message: text,
            sampleId: sample.id,
            city,
            brandName,
            history: recentHistory,
          }),
        });

        const data = (await res.json()) as {
          ok?: boolean;
          mode?: 'live-ai';
          model?: string;
          reply?: string;
          intent?: string;
          needsHumanHandoff?: boolean;
          suggestedQuickReplies?: string[];
          code?: string;
          message?: string;
        };

        if (res.ok && data.ok && data.reply) {
          setAiTransport('live-ai');
          setTransportNotice('Live AI (Gemini) connected via server.');
          setAgentStepStatus(null);
          const aiMsg: ChatMessage = {
            id: `a-${Date.now() + 1}-${Math.random()}`,
            sender: 'agent',
            stepBadge: data.needsHumanHandoff
              ? 'Live AI (Gemini) · Human Handoff Suggested'
              : `Live AI (Gemini)`,
            responseMode: data.needsHumanHandoff ? 'handoff' : 'live-ai',
            needsHumanHandoff: data.needsHumanHandoff,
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

        // Honest unavailable / rate limit / upstream error handling -> switch transparently to Demo Scripted Mode
        setAiTransport('demo-fallback');
        setTransportNotice(
          data.message || 'Live AI service unavailable. Switched to Demo Scripted Mode.'
        );
      } catch {
        setAiTransport('demo-fallback');
        setTransportNotice('Live AI connection unavailable. Switched to Demo Scripted Mode.');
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

  const handleReset = () => {
    setMessages(buildInitialMessages());
    setStage('idle');
    setAgentStepStatus(null);
    setIntake({kind: 'booking', service: '', details: '', contact: ''});
  };

  return (
    <div className="fixed bottom-16 md:bottom-5 right-3 sm:right-5 z-40 flex flex-col items-end">
      <div
        aria-hidden={!isOpen}
        style={{transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)'}}
        className={`origin-bottom-right transition-all duration-300 ${
          isOpen
            ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto mb-3'
            : 'opacity-0 scale-95 translate-y-3 pointer-events-none h-0 overflow-hidden mb-0'
        }`}
      >
        <section
          aria-label={`${brandName} Support Assistant`}
          className="w-[calc(100vw-24px)] sm:w-[400px] max-h-[75vh] flex flex-col rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden"
        >
          {/* Chat Header */}
          <div
            style={{backgroundColor: sample.primaryColor}}
            className="px-4 py-3 text-white flex items-center justify-between gap-2 shrink-0"
          >
            <div className="min-w-0">
              <h2 className="font-display text-sm font-bold truncate">
                {brandName} Support Assistant
              </h2>
              <p className="text-[11px] text-white/90 truncate">
                {aiTransport === 'live-ai'
                  ? 'Live AI (Gemini)'
                  : 'Demo Scripted Mode (Fallback)'}
              </p>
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
                onClick={handleReset}
                aria-label="Reset chat"
                title="Reset chat"
                className="p-1.5 rounded-md text-white/85 hover:text-white hover:bg-white/15 ios-transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Close chat"
                className="p-1.5 rounded-md text-white/85 hover:text-white hover:bg-white/15 ios-transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Transparent Mode Banner */}
          <div className="px-3 py-1.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between gap-2 text-[11px] text-slate-600">
            <span className="truncate">{transportNotice}</span>
            {aiTransport === 'demo-fallback' && (
              <button
                type="button"
                onClick={() => {
                  setAiTransport('checking');
                  setTransportNotice('Re-checking Live AI availability...');
                  void checkServerHealth();
                }}
                className="font-semibold text-slate-900 underline shrink-0 cursor-pointer"
              >
                Retry Live AI
              </button>
            )}
          </div>

          {/* Step Strip */}
          {sample.mode === 'website' && aiTransport === 'demo-fallback' && (
            <div className="px-3 py-2 bg-white border-b border-slate-200 flex items-center justify-between gap-1 overflow-x-auto">
              {FLOW_STEPS.map((label, idx) => {
                const isActive = idx === activeFlowIndex;
                const isPast = idx < activeFlowIndex;
                return (
                  <span
                    key={label}
                    style={isActive ? {color: sample.primaryColor} : undefined}
                    className={`text-[10px] font-semibold whitespace-nowrap ${
                      isActive
                        ? 'underline underline-offset-4'
                        : isPast
                        ? 'text-slate-700'
                        : 'text-slate-400'
                    }`}
                  >
                    {label}
                  </span>
                );
              })}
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
                    {msg.sender === 'agent' && msg.stepBadge && (
                      <span className="text-[10px] font-mono font-medium text-slate-500 mb-1">
                        {msg.stepBadge} · {msg.timestamp}
                      </span>
                    )}
                    <div
                      style={
                        msg.sender === 'user' ? {backgroundColor: sample.primaryColor} : undefined
                      }
                      className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                        msg.sender === 'user'
                          ? 'text-white'
                          : 'bg-white text-slate-800 border border-slate-200'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>

                  {msg.sender === 'agent' &&
                    isLast &&
                    !agentStepStatus &&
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

          {/* Input + Demo Note */}
          <div className="p-3 bg-white border-t border-slate-200 shrink-0">
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                maxLength={600}
                placeholder={
                  stage === 'ask_slot'
                    ? `Area in ${city}, preferred day and time...`
                    : stage === 'ask_quote_details'
                    ? 'Briefly describe what you need quoted...'
                    : stage === 'ask_contact' || stage === 'ask_handoff_contact'
                    ? 'Your name and phone or email...'
                    : 'Ask about services, hours, quotes, or booking...'
                }
                aria-label="Chat message"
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
              {aiTransport === 'live-ai'
                ? 'Live Gemini AI grounded in demo data. Illustrative experience only.'
                : 'Demo scripted responses shown when Live AI is offline. No real bookings created.'}
            </p>
          </div>
        </section>
      </div>

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => onOpenChange(!isOpen)}
        style={{backgroundColor: sample.primaryColor}}
        className="h-12 px-4 rounded-xl text-white shadow-lg flex items-center gap-2 text-sm font-semibold hover:opacity-95 ios-transition ios-press cursor-pointer"
      >
        {isOpen ? (
          <>
            <X className="w-4 h-4" />
            <span>Close AI Agent</span>
          </>
        ) : (
          <>
            <MessageSquare className="w-4 h-4" />
            <span>AI Support Demo</span>
          </>
        )}
      </button>
    </div>
  );
}
