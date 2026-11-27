import {useEffect, useRef, useState, FormEvent} from 'react';
import {MessageSquare, RotateCcw, Send, X} from 'lucide-react';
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

type BookingStage = 'idle' | 'ask_slot' | 'ask_contact' | 'ask_reminder' | 'completed';

interface ChatBookingState {
  service: string;
  slotAndArea: string;
  contact: string;
}

const FLOW_STEPS = [
  '1. Intent Check',
  '2. Slot & Area',
  '3. Contact Details',
  '4. Handoff & Reminder',
] as const;

function nowTime(): string {
  return new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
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
  const [stage, setStage] = useState<BookingStage>('idle');
  const [agentStepStatus, setAgentStepStatus] = useState<string | null>(null);
  const [booking, setBooking] = useState<ChatBookingState>({
    service: '',
    slotAndArea: '',
    contact: '',
  });

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const lastHandledPromptId = useRef<number>(0);

  const activeFlowIndex =
    stage === 'idle'
      ? 0
      : stage === 'ask_slot'
      ? 1
      : stage === 'ask_contact'
      ? 2
      : 3;

  const buildInitialMessages = (): ChatMessage[] => {
    if (sample.mode === 'dashboard') {
      return [
        {
          id: 'welcome',
          sender: 'agent',
          stepBadge: 'Ready / Confirmed',
          text: `Hi. I am the AI assistant for ${brandName}. I can explain any finding, walk through root cause and fixes, and show how automation prevents recurrence. Where would you like to start?`,
          quickReplies: [
            'Which high severity item should we fix first?',
            'Summarize all High issues',
            'Show next steps',
          ],
          timestamp: nowTime(),
        },
      ];
    }

    const topServices = sample.services.slice(0, 3).map((s) => s.title);
    return [
      {
        id: 'welcome',
        sender: 'agent',
        stepBadge: 'Ready / Confirmed',
        text: `Hi. I am the AI assistant for ${brandName}. I can answer questions, check service fit, match times, and set up your booking. How can I help?`,
        quickReplies: [...topServices, 'Pricing / Quotes', 'Hours & Timing', 'Service Area'],
        timestamp: nowTime(),
      },
    ];
  };

  useEffect(() => {
    setMessages(buildInitialMessages());
    setStage('idle');
    setAgentStepStatus(null);
    setBooking({service: '', slotAndArea: '', contact: ''});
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
        stepBadge: 'Triggering Workflow · Ready',
        text: `${applyCity(f.aiSummary, city)} Automated agent action: ${applyCity(f.agentAction, city)} Prevention: ${applyCity(f.preventionNote, city)}`,
        quickReplies: ['Which high severity item should we fix first?', 'Show next steps'],
        timestamp: nowTime(),
      };
      setMessages((prev) => [...prev, userMsg, agentMsg]);
      return;
    }

    if (externalPrompt.text) {
      processUserMessage(externalPrompt.text);
    }
  }, [externalPrompt]);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({behavior: 'smooth'});
    }
  }, [messages, agentStepStatus, isOpen]);

  const appendWithAgentMotion = (
    userText: string,
    statusLabel: string,
    agentText: string,
    stepBadge: string,
    quickReplies?: string[]
  ) => {
    const u: ChatMessage = {
      id: `u-${Date.now()}-${Math.random()}`,
      sender: 'user',
      text: userText,
      timestamp: nowTime(),
    };
    setMessages((prev) => [...prev, u]);
    setAgentStepStatus(statusLabel);

    window.setTimeout(() => {
      const a: ChatMessage = {
        id: `a-${Date.now() + 1}-${Math.random()}`,
        sender: 'agent',
        stepBadge,
        text: agentText,
        quickReplies,
        timestamp: nowTime(),
      };
      setAgentStepStatus(null);
      setMessages((prev) => [...prev, a]);
    }, 260);
  };

  const handleDashboardReply = (text: string) => {
    const lower = text.toLowerCase();
    const findings = sample.findings || [];
    const highItems = findings.filter((f) => f.severity === 'High');

    if (lower.includes('first') || lower.includes('priorit')) {
      const top = highItems[0] || findings[0];
      appendWithAgentMotion(
        text,
        'Analyzing Request -> Checking Rules',
        top
          ? `Start with ${top.id} (${top.category}): ${applyCity(top.whatIsWrong, city)} Automated action: ${applyCity(top.agentAction, city)}`
          : 'Start with High severity items first.',
        'Ready / Confirmed',
        ['Summarize all High issues', 'Show next steps']
      );
      return;
    }

    if (lower.includes('high') || lower.includes('summar')) {
      const list = highItems.map((h) => `${h.id}: ${applyCity(h.whatIsWrong, city)}`).join(' ');
      appendWithAgentMotion(
        text,
        'Checking Audit Queue -> Grouping Severity',
        highItems.length
          ? `There are ${highItems.length} High severity findings. ${list}`
          : 'No High severity findings are currently open.',
        'Ready / Confirmed',
        ['Which high severity item should we fix first?', 'Show next steps']
      );
      return;
    }

    if (lower.includes('next') || lower.includes('fix')) {
      appendWithAgentMotion(
        text,
        'Triggering Workflow -> Preparing Fix List',
        'Click Ask AI to explain on any finding row to inspect root cause, automated agent actions, and prevention rules, or filter by High severity above.',
        'Ready / Confirmed',
        ['Summarize all High issues']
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
      appendWithAgentMotion(
        text,
        'Analyzing Finding -> Checking Fix',
        `${matched.id} (${matched.severity}): ${applyCity(matched.aiSummary, city)}`,
        'Ready / Confirmed',
        ['Which high severity item should we fix first?']
      );
      return;
    }

    appendWithAgentMotion(
      text,
      'Analyzing Request -> Searching Findings',
      `I checked ${brandName} in ${city}. Ask about any finding ID, High severity items, or click Ask AI to explain next to any row.`,
      'Ready / Confirmed',
      ['Which high severity item should we fix first?', 'Summarize all High issues']
    );
  };

  const processUserMessage = (rawText: string) => {
    const text = rawText.trim();
    if (!text) return;

    if (sample.mode === 'dashboard') {
      handleDashboardReply(text);
      return;
    }

    const lower = text.toLowerCase();

    if (stage === 'ask_reminder') {
      if (lower.includes('yes') || lower.includes('sure') || lower.includes('remind')) {
        setStage('completed');
        appendWithAgentMotion(
          text,
          'Triggering Workflow -> Arming Reminder',
          'Reminder preference saved in demo mode. Your booking brief and scheduled reminder are ready for team handoff. Anything else I can help with?',
          'Ready / Confirmed',
          ['Book another visit', 'Pricing / Quotes', 'Hours & Timing']
        );
      } else {
        setStage('completed');
        appendWithAgentMotion(
          text,
          'Triggering Workflow -> Updating Preference',
          'No problem, no extra reminder will be queued. Let me know anytime if you want to adjust your slot.',
          'Ready / Confirmed',
          ['Book another visit', 'Service Area']
        );
      }
      return;
    }

    const isPriceFaq =
      lower.includes('price') ||
      lower.includes('cost') ||
      lower.includes('quote') ||
      lower.includes('how much') ||
      lower.includes('fee') ||
      lower.includes('pay');

    const isTimingFaq =
      lower.includes('timing') ||
      lower.includes('hour') ||
      lower.includes('when') ||
      lower.includes('open') ||
      lower.includes('after hours') ||
      lower.includes('fast');

    const isAreaFaq =
      lower.includes('area') ||
      lower.includes('cover') ||
      lower.includes('where') ||
      lower.includes('neighborhood') ||
      lower.includes('location') ||
      areas.some((a) => lower === a.toLowerCase());

    if (stage !== 'ask_slot' && stage !== 'ask_contact') {
      if (isPriceFaq) {
        appendWithAgentMotion(
          text,
          'Analyzing Request -> Checking Quote Rules',
          `${applyCity(sample.faqQuickAnswers.price, city)} Would you like to set up a booking or quote check now?`,
          'Checked quote rules',
          [...sample.services.slice(0, 2).map((s) => s.title), 'Book a Visit']
        );
        return;
      }

      if (isTimingFaq) {
        appendWithAgentMotion(
          text,
          'Analyzing Request -> Checking Schedule Rules',
          `${applyCity(sample.faqQuickAnswers.timing, city)} Want me to match an open slot for you?`,
          'Checked schedule rules',
          [...sample.services.slice(0, 2).map((s) => s.title), 'Book a Visit']
        );
        return;
      }

      if (isAreaFaq) {
        appendWithAgentMotion(
          text,
          'Analyzing Request -> Checking Coverage Zone',
          `${applyCity(sample.faqQuickAnswers.area, city)} Ready to book a visit there?`,
          'Checked coverage area',
          [...sample.services.slice(0, 2).map((s) => s.title), 'Book a Visit']
        );
        return;
      }
    }

    // Step A: Understands selected service or messy free-text request
    if (stage === 'idle' || stage === 'completed') {
      const matchedService = sample.services.find(
        (s) => lower.includes(s.title.toLowerCase()) || s.title.toLowerCase().includes(lower)
      );
      const chosenService = matchedService ? matchedService.title : text;

      setBooking({
        service: chosenService,
        slotAndArea: '',
        contact: '',
      });
      setStage('ask_slot');

      appendWithAgentMotion(
        text,
        'Analyzing Request -> Checking Service & Availability',
        `I matched your request to ${chosenService}. Which area in ${city}, and what preferred day and time work best for you?`,
        'Checked service & availability',
        [
          `${areas[0]}, Today Afternoon`,
          `${areas[1] || areas[0]}, Tomorrow Morning`,
          `${areas[2] || areas[0]}, This Week`,
        ]
      );
      return;
    }

    // Step B: Got area, day, time -> Ask name and phone
    if (stage === 'ask_slot') {
      setBooking((prev) => ({...prev, slotAndArea: text}));
      setStage('ask_contact');
      appendWithAgentMotion(
        text,
        'Checking Slot & Rules -> Holding Window',
        'That window and area look open. What is your name and best phone number to finish your handoff summary?',
        'Slot & area matched',
        ['Alex Demo, 555-000-0000']
      );
      return;
    }

    // Step C -> D & E: Confirm details and ask reminder
    if (stage === 'ask_contact') {
      const updated = {...booking, contact: text};
      setBooking(updated);
      setStage('ask_reminder');
      appendWithAgentMotion(
        text,
        'Triggering Workflow -> Preparing Summary',
        `Confirmed for ${updated.service} (${updated.slotAndArea} in ${city}). Request logged in demo mode. Your booking summary and reminder preference are ready. Would you like a reminder before your scheduled time?`,
        'Ready / Confirmed',
        ['Yes, send reminder', 'No thanks']
      );
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    const val = inputValue;
    setInputValue('');
    processUserMessage(val);
  };

  const handleReset = () => {
    setMessages(buildInitialMessages());
    setStage('idle');
    setAgentStepStatus(null);
    setBooking({service: '', slotAndArea: '', contact: ''});
  };

  return (
    <div className="fixed bottom-16 md:bottom-5 right-3 sm:right-5 z-40 flex flex-col items-end">
      {/* Smooth iOS-style drawer/sheet expand & collapse */}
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
          aria-label={`${brandName} Agentic AI`}
          className="w-[calc(100vw-24px)] sm:w-[392px] max-h-[72vh] flex flex-col rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden"
        >
          {/* Chat Header */}
          <div
            style={{backgroundColor: sample.primaryColor}}
            className="px-4 py-3 text-white flex items-center justify-between gap-2 shrink-0"
          >
            <div className="min-w-0 flex items-center gap-2">
              <h2 className="font-display text-sm font-bold truncate">
                {brandName} Agentic AI
              </h2>
              <span className="text-[10px] font-semibold text-white/95 bg-white/18 px-2 py-0.5 rounded whitespace-nowrap shrink-0">
                Autonomous + Instant
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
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

          {/* Transparent Agentic Step Strip (Website Mode) */}
          {sample.mode === 'website' && (
            <div className="px-3 py-2 bg-slate-100 border-b border-slate-200 flex items-center justify-between gap-1 overflow-x-auto">
              {FLOW_STEPS.map((label, idx) => {
                const isActive = idx === activeFlowIndex;
                const isPast = idx < activeFlowIndex;
                return (
                  <span
                    key={label}
                    style={isActive ? {color: sample.primaryColor} : undefined}
                    className={`text-[10px] font-semibold whitespace-nowrap ${
                      isActive ? 'underline underline-offset-4' : isPast ? 'text-slate-700' : 'text-slate-400'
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
                        {msg.stepBadge}
                      </span>
                    )}
                    <div
                      style={
                        msg.sender === 'user' ? {backgroundColor: sample.primaryColor} : undefined
                      }
                      className={`max-w-[86%] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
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
                            onClick={() => processUserMessage(reply)}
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
                placeholder={
                  stage === 'ask_slot'
                    ? `Area in ${city}, day, and time...`
                    : stage === 'ask_contact'
                    ? 'Your name and phone number...'
                    : 'Ask a question or describe what you need...'
                }
                aria-label="Chat message"
                className="flex-1 h-10 px-3 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-2 focus:outline-offset-0"
              />
              <button
                type="submit"
                aria-label="Send message"
                style={{backgroundColor: sample.primaryColor}}
                className="w-10 h-10 rounded-lg text-white flex items-center justify-center shrink-0 hover:opacity-95 ios-transition ios-press cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
            <p className="text-[11px] text-slate-500 text-center mt-2">
              Demo agentic assistant. Shows 24/7 AI intake, qualification, and workflow handoff.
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
            <span>Agentic AI</span>
          </>
        )}
      </button>
    </div>
  );
}
