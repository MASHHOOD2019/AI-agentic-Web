import {Layers, MessageSquare, Phone} from 'lucide-react';
import {AGENCY_CONFIG} from '../config/siteConfig';
import {SampleMode} from '../types';

interface HeaderProps {
  brandName: string;
  primaryColor: string;
  mode: SampleMode;
  pitchMode: boolean;
  onBookClick: () => void;
  onCallDemoClick: () => void;
  onOpenChat: () => void;
  onNavigate: (targetId: string) => void;
}

export function Header({
  brandName,
  primaryColor,
  mode,
  pitchMode,
  onBookClick,
  onCallDemoClick,
  onOpenChat,
  onNavigate,
}: HeaderProps) {
  const navLinks = !pitchMode
    ? [
        {label: 'Solutions', href: '#solutions'},
        {label: 'Live Demos', href: '#live-demos'},
        {label: 'Automations', href: '#ai-automations'},
        {label: 'Contact', href: '#agency-contact'},
      ]
    : mode === 'website'
    ? [
        {label: 'Services', href: '#services'},
        {label: 'Automations', href: '#ai-automations'},
        {label: 'Book', href: '#book'},
        {label: 'FAQ', href: '#faq'},
        {label: 'Contact', href: '#contact'},
      ]
    : [
        {label: 'Overview', href: '#overview'},
        {label: 'Findings', href: '#findings'},
        {label: 'Automations', href: '#ai-automations'},
        {label: 'Priorities', href: '#priorities'},
        {label: 'Contact', href: '#contact'},
      ];

  const primaryCtaLabel = !pitchMode
    ? 'Request Build'
    : mode === 'website'
    ? 'Book Demo'
    : 'Ask AI';

  const handlePrimaryAction = () => {
    if (!pitchMode) {
      onNavigate('#agency-contact');
      return;
    }
    onBookClick();
  };

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('#top');
            }}
            className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 rounded"
          >
            {!pitchMode ? AGENCY_CONFIG.brandName : brandName}
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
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

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handlePrimaryAction}
              style={{backgroundColor: !pitchMode ? '#0F172A' : primaryColor}}
              className="inline-flex items-center justify-center px-4 py-2 text-xs sm:text-sm font-semibold text-white rounded-lg hover:opacity-95 ios-transition ios-press whitespace-nowrap shrink-0 cursor-pointer"
            >
              {primaryCtaLabel}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile sticky bottom bar (compact <= 15% viewport height) */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 px-2.5 py-2 flex items-center gap-2 shadow-[0_-2px_10px_rgba(15,23,42,0.06)]">
        <button
          type="button"
          onClick={onOpenChat}
          className="flex-1 h-10 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-800 border border-slate-300 rounded-lg bg-white active:bg-slate-50 ios-transition ios-press whitespace-nowrap"
        >
          <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
          <span>AI Chat</span>
        </button>
        {!pitchMode ? (
          <button
            type="button"
            onClick={() => onNavigate('#live-demos')}
            className="flex-1 h-10 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-800 border border-slate-300 rounded-lg bg-white active:bg-slate-50 ios-transition ios-press whitespace-nowrap"
          >
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            <span>15 Demos</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onCallDemoClick}
            className="flex-1 h-10 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-800 border border-slate-300 rounded-lg bg-white active:bg-slate-50 ios-transition ios-press whitespace-nowrap"
          >
            <Phone className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Call (Demo)</span>
          </button>
        )}
        <button
          type="button"
          onClick={handlePrimaryAction}
          style={{backgroundColor: !pitchMode ? '#0F172A' : primaryColor}}
          className="flex-1 h-10 inline-flex items-center justify-center text-xs font-semibold text-white rounded-lg active:opacity-90 ios-transition ios-press whitespace-nowrap"
        >
          {primaryCtaLabel}
        </button>
      </div>
    </>
  );
}
