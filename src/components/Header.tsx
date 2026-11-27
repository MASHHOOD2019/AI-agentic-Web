import {MessageSquare, Phone} from 'lucide-react';
import {SampleMode} from '../types';

interface HeaderProps {
  brandName: string;
  tagline: string;
  primaryColor: string;
  mode: SampleMode;
  onBookClick: () => void;
  onCallDemoClick: () => void;
  onOpenChat: () => void;
  onNavigate: (targetId: string) => void;
}

export function Header({
  brandName,
  tagline,
  primaryColor,
  mode,
  onBookClick,
  onCallDemoClick,
  onOpenChat,
  onNavigate,
}: HeaderProps) {
  const navLinks =
    mode === 'website'
      ? [
          {label: 'Services', href: '#services'},
          {label: 'AI Automations', href: '#ai-automations'},
          {label: 'How It Works', href: '#how-it-works'},
          {label: 'Book', href: '#book'},
          {label: 'Reviews', href: '#reviews'},
          {label: 'FAQ', href: '#faq'},
          {label: 'Contact', href: '#contact'},
        ]
      : [
          {label: 'Overview', href: '#overview'},
          {label: 'Findings', href: '#findings'},
          {label: 'AI Workflows', href: '#ai-automations'},
          {label: 'Priorities', href: '#priorities'},
          {label: 'Contact', href: '#contact'},
        ];

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 lg:gap-6">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('#top');
            }}
            className="flex flex-col min-w-0 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 rounded"
          >
            <div className="flex items-center gap-2">
              <span className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
                {brandName}
              </span>
              <span className="hidden sm:inline-block text-[11px] font-semibold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded whitespace-nowrap shrink-0">
                AI-Enabled
              </span>
            </div>
            <span className="hidden sm:inline-block text-[11px] font-bold tracking-wide text-slate-900">MASHHOOD ALI</span>
            <span className="hidden lg:block text-[11px] text-slate-500 whitespace-nowrap truncate max-w-[230px]">
              {tagline}
            </span>
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-4 lg:gap-5 text-xs lg:text-sm font-medium text-slate-600"
          >
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.href);
                }}
                className="hover:text-slate-900 ios-transition whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-slate-300"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onCallDemoClick}
              className="hidden xl:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 ios-transition ios-press whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Call 555-000-0000 (Demo)</span>
            </button>
            <button
              type="button"
              onClick={onBookClick}
              style={{backgroundColor: primaryColor}}
              className="inline-flex items-center justify-center px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white rounded-lg hover:opacity-95 ios-transition ios-press whitespace-nowrap shrink-0 cursor-pointer"
            >
              {mode === 'website' ? 'Book Now' : 'Ask AI'}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile sticky bottom bar with AI Chat, Call (Demo), and Book Now */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 px-2.5 py-2 flex items-center gap-2 shadow-[0_-2px_10px_rgba(15,23,42,0.06)]">
        <button
          type="button"
          onClick={onOpenChat}
          className="flex-1 h-10 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-800 border border-slate-300 rounded-lg bg-white active:bg-slate-50 ios-transition ios-press whitespace-nowrap"
        >
          <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
          <span>AI Chat</span>
        </button>
        <button
          type="button"
          onClick={onCallDemoClick}
          className="flex-1 h-10 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-800 border border-slate-300 rounded-lg bg-white active:bg-slate-50 ios-transition ios-press whitespace-nowrap"
        >
          <Phone className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Call (Demo)</span>
        </button>
        <button
          type="button"
          onClick={onBookClick}
          style={{backgroundColor: primaryColor}}
          className="flex-1 h-10 inline-flex items-center justify-center text-xs font-semibold text-white rounded-lg active:opacity-90 ios-transition ios-press whitespace-nowrap"
        >
          {mode === 'website' ? 'Book Now' : 'Ask AI'}
        </button>
      </div>
    </>
  );
}
