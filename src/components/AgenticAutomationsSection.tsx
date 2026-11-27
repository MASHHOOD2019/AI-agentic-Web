import {useEffect, useRef, useState} from 'react';
import {Bot, CalendarCheck, CheckCircle2, Play, RotateCcw, ShieldAlert, Workflow} from 'lucide-react';
import {applyCity} from '../data/samples';
import {SampleConfig} from '../types';

interface AgenticAutomationsSectionProps {
  sample: SampleConfig;
  city: string;
  onOpenChatWithPrompt: (prompt?: string) => void;
}

const PIPELINE_STEPS = [
  'Analyzing Request',
  'Checking Slot & Rules',
  'Triggering Workflow',
  'Ready / Confirmed',
] as const;

export function AgenticAutomationsSection({
  sample,
  city,
  onOpenChatWithPrompt,
}: AgenticAutomationsSectionProps) {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setActiveIndex(0);
    setIsPlaying(false);
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, [sample.id, city]);

  useEffect(() => {
    if (!isPlaying) return;

    if (activeIndex < 3) {
      timerRef.current = window.setTimeout(() => {
        setActiveIndex((prev) => prev + 1);
      }, 750);
    } else {
      timerRef.current = window.setTimeout(() => {
        setIsPlaying(false);
      }, 600);
    }

    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [isPlaying, activeIndex]);

  const handleRunSimulation = () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }
    setActiveIndex(0);
    setIsPlaying(true);
  };

  const modules = [
    {
      index: '01',
      title: 'Autonomous Lead Triage & Intent Agent',
      icon: Bot,
      description:
        'Reads messy free-text requests, detects urgency and service type, scores priority, and prepares a structured summary for the team.',
      output: applyCity(sample.simulation.triageSummary, city),
    },
    {
      index: '02',
      title: 'Smart Slot & Quote-Range Workflow',
      icon: CalendarCheck,
      description:
        'Matches requested service, area, and timing preference to open slots and prepares a preliminary quote-range next step.',
      output: applyCity(sample.simulation.slotMatchSummary, city),
    },
    {
      index: '03',
      title: 'Automated Multi-Step Follow-Up & Reminder Engine',
      icon: Workflow,
      description:
        'Schedules confirmation notices, pre-visit reminders, and polite check-in nudges that stop as soon as a customer books or replies.',
      output: applyCity(sample.simulation.reminderSummary, city),
    },
    {
      index: '04',
      title: 'Human-in-the-Loop Escalation & Handoff',
      icon: ShieldAlert,
      description:
        'Routes edge cases, custom quotes, or urgent requests cleanly to a human with full conversation context attached instead of guessing.',
      output: applyCity(sample.simulation.handoffSummary, city),
    },
  ];

  const currentStageLabel = PIPELINE_STEPS[activeIndex];

  return (
    <section
      id="ai-automations"
      className="bg-white py-14 sm:py-16 border-b border-slate-200 scroll-mt-16"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div
          data-reveal
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-9"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-slate-500 mb-1.5">
              Autonomous workflows
            </p>
            <h2
              style={{color: sample.primaryColor}}
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance mb-3"
            >
              Agentic AI and automations built right into the website
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Instead of dead-end contact forms, multi-step AI workflows read visitor requests,
              check rules and open slots, and hand off clean action briefs automatically.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleRunSimulation}
              style={{backgroundColor: sample.primaryColor}}
              className="h-10 px-4 text-xs sm:text-sm font-semibold text-white rounded-lg inline-flex items-center gap-2 hover:opacity-95 ios-transition ios-press cursor-pointer whitespace-nowrap"
            >
              {isPlaying ? (
                <>
                  <RotateCcw className="w-4 h-4" />
                  <span>Replay AI Simulation</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>Run AI Simulation</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => onOpenChatWithPrompt('Show me how you qualify a request step by step.')}
              className="h-10 px-4 text-xs sm:text-sm font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 ios-transition ios-press cursor-pointer whitespace-nowrap"
            >
              Test Live Agent
            </button>
          </div>
        </div>

        {/* Live Simulation Playback Banner */}
        <div
          data-reveal
          className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5 mb-6"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="min-w-0">
              <span className="text-xs font-semibold text-slate-500 block mb-1">
                Sample incoming visitor message
              </span>
              <p className="text-sm font-medium text-slate-900">
                {applyCity(sample.simulation.sampleInput, city)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              {PIPELINE_STEPS.map((label, idx) => {
                const isDone = idx <= activeIndex;
                const isCurrent = idx === activeIndex;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setActiveIndex(idx);
                    }}
                    style={
                      isCurrent
                        ? {
                            backgroundColor: sample.primaryColor,
                            borderColor: sample.primaryColor,
                            color: '#ffffff',
                          }
                        : undefined
                    }
                    className={`px-2.5 py-1.5 text-xs font-semibold rounded-md border ios-transition ios-press cursor-pointer whitespace-nowrap ${
                      isCurrent
                        ? ''
                        : isDone
                        ? 'bg-white text-slate-900 border-slate-300'
                        : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 4 Agentic Automation Modules */}
        <div
          data-stagger-group
          className="grid grid-cols-1 md:grid-cols-2 gap-5"
        >
          {modules.map((mod, idx) => {
            const Icon = mod.icon;
            const isActive = idx === activeIndex;
            const isCompleted = idx <= activeIndex;

            return (
              <div
                key={mod.index}
                data-stagger-item
                onClick={() => {
                  setIsPlaying(false);
                  setActiveIndex(idx);
                }}
                style={
                  isActive
                    ? {borderColor: sample.primaryColor, backgroundColor: sample.accentLightBg}
                    : undefined
                }
                className={`rounded-xl border p-6 flex flex-col justify-between gap-4 ios-transition ios-press cursor-pointer ${
                  isActive ? '' : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: isActive ? sample.primaryColor : sample.accentLightBg,
                          color: isActive ? '#ffffff' : sample.primaryColor,
                        }}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="font-mono text-xs font-semibold text-slate-500">
                        Step {mod.index}
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700">
                      <CheckCircle2
                        className="w-3.5 h-3.5"
                        style={{color: isCompleted ? sample.primaryColor : '#94A3B8'}}
                      />
                      <span>{isActive ? currentStageLabel : isCompleted ? 'Completed' : 'Standby'}</span>
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-semibold text-slate-900 mb-1.5">
                    {mod.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{mod.description}</p>
                </div>

                <div className="pt-3 border-t border-slate-200/80">
                  <span className="text-[11px] font-semibold text-slate-500 block mb-1">
                    Structured Agent Output
                  </span>
                  <p className="text-xs sm:text-sm font-medium text-slate-900 leading-relaxed">
                    {mod.output}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
