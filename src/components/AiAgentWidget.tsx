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
  const [booking, setBooking] = useState<ChatBookingState>({
    service: '',
    slotAndArea: '',
    contact: '',
  });

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const lastHandledPromptId = useRef<number>(0);

  const buildInitialMessages = (): ChatMessage[] => {
    if (sample.mode === 'dashboard') {
      return [
        {
          id: 'welcome',
          sender: 'agent',
          text: `Hi, I can explain any finding in ${brandName}, show how to fix it, and prioritize what to handle first. What would you like to inspect?`,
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
        text: 'Hi. I can help match what you need, answer common questions, and set up a booking. Where would you like to start?',
        quickReplies: [...topServices, 'Pricing / Quotes', 'Hours & Timing', 'Service Area'],
        timestamp: nowTime(),
      },
    ];
  };

  // Reset conversation when sample or city changes
  useEffect(() => {
    setMessages(buildInitialMessages());
    setStage('idle');
    setBooking({service: '', slotAndArea: '', contact: ''});
    setInputValue('');
  }, [sample.id, city, brandName]);

  // Handle external prompts (e.g. "Ask the chat about your area" or "Ask AI to explain")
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
        text: `${applyCity(f.aiSummary, city)} Recommended fix: ${applyCity(f.howToFix, city)} How automation prevents it: ${applyCity(f.preventionNote, city)}`,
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
  }, [messages, isOpen]);

  const appendPair = (userText: string, agentText: string, quickReplies?: string[]) => {
    const u: ChatMessage = {
      id: `u-${Date.now()}-${Math.random()}`,
      sender: 'user',
      text: userText,
      timestamp: nowTime(),
    };
    const a: ChatMessage = {
      id: `a-${Date.now() + 1}-${Math.random()}`,
      sender: 'agent',
      text: agentText,
      quickReplies,
      timestamp: nowTime(),
    };
    setMessages((prev) => [...prev, u, a]);
  };

  const handleDashboardReply = (text: string) => {
    const lower = text.toLowerCase();
    const findings = sample.findings || [];
    const highItems = findings.filter((f) => f.severity === 'High');

    if (lower.includes('first') || lower.includes('priorit')) {
      const top = highItems[0] || findings[0];
      appendPair(
        text,
        top
          ? `Start with ${top.id} (${top.category}): ${applyCity(top.whatIsWrong, city)} Fix: ${applyCity(top.howToFix, city)}`
          : 'Start with High severity items first.',
        ['Summarize all High issues', 'Show next steps']
      );
      return;
    }

    if (lower.includes('high') || lower.includes('summar')) {
      const list = highItems.map((h) => `${h.id}: ${applyCity(h.whatIsWrong, city)}`).join(' ');
      appendPair(
        text,
        highItems.length
          ? `There are ${highItems.length} High severity findings. ${list}`
          : 'No High severity findings are currently open.',
        ['Which high severity item should we fix first?', 'Show next steps']
      );
      return;
    }

    if (lower.includes('next') || lower.includes('fix')) {
      appendPair(
        text,
        'Click Ask AI to explain on any finding row to see root cause and exact steps, or filter by High severity to focus on urgent fixes first.',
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
      appendPair(
        text,
        `${matched.id} (${matched.severity}): ${applyCity(matched.aiSummary, city)}`,
        ['Which high severity item should we fix first?']
      );
      return;
    }

    appendPair(
      text,
      `I checked ${brandName} in ${city}. Ask about any finding ID, High severity items, or click Ask AI to explain next to a row.`,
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

    // Handle reminder reply if in ask_reminder stage
    if (stage === 'ask_reminder') {
      if (lower.includes('yes') || lower.includes('sure') || lower.includes('remind')) {
        setStage('completed');
        appendPair(
          text,
          'Noted. In a live setup, your reminder is scheduled ahead of your slot. Anything else I can help with?',
          ['Book another visit', 'Pricing / Quotes', 'Hours & Timing']
        );
      } else {
        setStage('completed');
        appendPair(
          text,
          'No problem, no extra reminder will be added. Let me know anytime if you want to adjust your slot.',
          ['Book another visit', 'Service Area']
        );
      }
      return;
    }

    // Check 3 required FAQs (price, timing, service area) at idle or completed or anytime asked explicitly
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
        appendPair(
          text,
          `${applyCity(sample.faqQuickAnswers.price, city)} Would you like to book a visit now?`,
          [...sample.services.slice(0, 2).map((s) => s.title), 'Book a Visit']
        );
        return;
      }

      if (isTimingFaq) {
        appendPair(
          text,
          `${applyCity(sample.faqQuickAnswers.timing, city)} Want me to lock a time slot for you?`,
          [...sample.services.slice(0, 2).map((s) => s.title), 'Book a Visit']
        );
        return;
      }

      if (isAreaFaq) {
        appendPair(
          text,
          `${applyCity(sample.faqQuickAnswers.area, city)} Ready to book a visit there?`,
          [...sample.services.slice(0, 2).map((s) => s.title), 'Book a Visit']
        );
        return;
      }
    }

    // Step 1: User picks a service or types a problem
    if (stage === 'idle' || stage === 'completed') {
      const matchedService = sample.services.find(
        (s) =>
          lower.includes(s.title.toLowerCase()) ||
          s.title.toLowerCase().includes(lower)
      );
      const chosenService = matchedService ? matchedService.title : text;

      setBooking({
        service: chosenService,
        slotAndArea: '',
        contact: '',
      });
      setStage('ask_slot');

      appendPair(
        text,
        `Got it, I can help with ${chosenService}. Which neighborhood in ${city}, and what date and time work best for you?`,
        [
          `${areas[0]}, Today Afternoon`,
          `${areas[1] || areas[0]}, Tomorrow Morning`,
          `${areas[2] || areas[0]}, Tomorrow Afternoon`,
        ]
      );
      return;
    }

    // Step 2: Agent asked location / area, date, time -> now ask name and phone
    if (stage === 'ask_slot') {
      setBooking((prev) => ({...prev, slotAndArea: text}));
      setStage('ask_contact');
      appendPair(
        text,
        'Great, that window is open. What is your name and best phone number so we can confirm?',
        ['Alex Demo, 555-000-0000']
      );
      return;
    }

    // Step 3: Agent asked name and phone -> confirm service, date, time + ask reminder
    if (stage === 'ask_contact') {
      const updated = {...booking, contact: text};
      setBooking(updated);
      setStage('ask_reminder');
      appendPair(
        text,
        `Summary: ${updated.service} (${updated.slotAndArea}). Request noted. In a live setup, this confirms right away. Would you like a reminder before your scheduled time?`,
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
    setBooking({service: '', slotAndArea: '', contact: ''});
  };

  return (
    <div className="fixed bottom-16 md:bottom-5 right-3 sm:right-5 z-40 flex flex-col items-end">
      {isOpen && (
        <section
          aria-label={`${brandName} Assistant`}
          className="w-[calc(100vw-24px)] sm:w-[376px] max-h-[72vh] flex flex-col rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden mb-3"
        >
          {/* Chat Header */}
          <div
            style={{backgroundColor: sample.primaryColor}}
            className="px-4 py-3 text-white flex items-center justify-between gap-2 shrink-0"
          >
            <div className="min-w-0 flex items-center gap-2">
              <h2 className="font-display text-sm font-bold truncate">
                {brandName} AI Assistant
              </h2>
              <span className="text-[11px] font-medium text-white/90 bg-white/15 px-2 py-0.5 rounded whitespace-nowrap shrink-0">
                Instant reply
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset chat"
                title="Reset chat"
                className="p-1.5 rounded-md text-white/85 hover:text-white hover:bg-white/15 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Close chat"
                className="p-1.5 rounded-md text-white/85 hover:text-white hover:bg-white/15 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
            {messages.map((msg, idx) => {
              const isLast = idx === messages.length - 1;
              return (
                <div key={msg.id} className="space-y-2">
                  <div
                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      style={
                        msg.sender === 'user'
                          ? {backgroundColor: sample.primaryColor}
                          : undefined
                      }
                      className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                        msg.sender === 'user'
                          ? 'text-white'
                          : 'bg-white text-slate-800 border border-slate-200'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>

                  {msg.sender === 'agent' && isLast && msg.quickReplies && msg.quickReplies.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {msg.quickReplies.map((reply) => (
                        <button
                          key={reply}
                          type="button"
                          onClick={() => processUserMessage(reply)}
                          style={{borderColor: sample.primaryColor, color: sample.primaryColor}}
                          className="px-2.5 py-1.5 text-xs font-semibold bg-white border rounded-lg hover:bg-slate-50 transition-colors cursor-pointer text-left"
                        >
                          {reply}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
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
                    ? 'Area, date, and time...'
                    : stage === 'ask_contact'
                    ? 'Your name and phone...'
                    : 'Type a question or service...'
                }
                aria-label="Chat message"
                className="flex-1 h-10 px-3 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-2 focus:outline-offset-0"
              />
              <button
                type="submit"
                aria-label="Send message"
                style={{backgroundColor: sample.primaryColor}}
                className="w-10 h-10 rounded-lg text-white flex items-center justify-center shrink-0 hover:opacity-95 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
            <p className="text-[11px] text-slate-500 text-center mt-2">
              Interactive demo assistant. Built to show how an AI agent captures leads 24/7.
            </p>
          </div>
        </section>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => onOpenChange(!isOpen)}
        style={{backgroundColor: sample.primaryColor}}
        className="h-12 px-4 rounded-xl text-white shadow-lg flex items-center gap-2 text-sm font-semibold hover:opacity-95 transition-opacity cursor-pointer"
      >
        {isOpen ? (
          <>
            <X className="w-4 h-4" />
            <span>Close Chat</span>
          </>
        ) : (
          <>
            <MessageSquare className="w-4 h-4" />
            <span>Chat &amp; Book</span>
          </>
        )}
      </button>
    </div>
  );
}
