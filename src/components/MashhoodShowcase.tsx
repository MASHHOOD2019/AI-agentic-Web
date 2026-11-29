import {useMemo, useState} from 'react';
import {ArrowDown, Check, Copy, ExternalLink} from 'lucide-react';
import {AGENCY_CONFIG} from '../config/siteConfig';
import {CITY_PRESETS, SAMPLES} from '../data/samples';
import {SampleConfig} from '../types';

interface MashhoodShowcaseProps {
  activeSample: SampleConfig;
  city: string;
  onSelectSample: (id: string) => void;
  onChangeCity: (city: string) => void;
  onNavigate: (targetId: string) => void;
  onOpenChat: () => void;
}

type DemoFilter = 'all' | 'website' | 'dashboard';

export function MashhoodShowcase({
  activeSample,
  city,
  onSelectSample,
  onChangeCity,
  onNavigate,
  onOpenChat,
}: MashhoodShowcaseProps) {
  const [filter, setFilter] = useState<DemoFilter>('all');
  const [copiedLink, setCopiedLink] = useState(false);

  const sortedSamples = useMemo(
    () =>
      [...SAMPLES]
        .sort((a, b) => a.number - b.number)
        .filter((s) => (filter === 'all' ? true : s.mode === filter)),
    [filter]
  );

  const handleCopyIsolatedLink = async () => {
    const url = new URL(window.location.origin + '/' + activeSample.id);
    url.searchParams.set('city', city);
    url.searchParams.set('pitch', '1');
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  return (
    <>
      {/* Commercial Hero Section */}
      <section className="bg-slate-950 text-white border-b border-slate-800">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-8">
              <p className="text-xs sm:text-sm font-medium text-slate-300 mb-3 tracking-wide">
                {AGENCY_CONFIG.brandName} · Product Studio &amp; Automation Engineering
              </p>
              <h1
                style={{fontSize: 'clamp(2.125rem, 4vw, 3.5rem)'}}
                className="font-display font-bold leading-[1.08] tracking-tight text-balance text-white mb-5"
              >
                {AGENCY_CONFIG.positioning}
              </h1>
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-[60ch] mb-7">
                {AGENCY_CONFIG.heroSubheadline}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('#live-demos')}
                  className="h-11 px-5 rounded-lg bg-white text-slate-950 text-sm font-semibold inline-flex items-center gap-2 hover:bg-slate-100 ios-transition ios-press cursor-pointer whitespace-nowrap"
                >
                  <span>Explore 15 Interactive Demos</span>
                  <ArrowDown className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('#agency-contact')}
                  className="h-11 px-5 rounded-lg bg-slate-800 text-white border border-slate-700 text-sm font-semibold hover:bg-slate-700 ios-transition ios-press cursor-pointer whitespace-nowrap"
                >
                  Request Custom Build
                </button>
                <button
                  type="button"
                  onClick={onOpenChat}
                  className="h-11 px-4 rounded-lg text-slate-200 border border-slate-700 text-sm font-medium hover:text-white hover:border-slate-500 ios-transition ios-press cursor-pointer whitespace-nowrap"
                >
                  Test AI Support Agent
                </button>
              </div>
            </div>

            <div className="lg:col-span-4 rounded-xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
              <p className="text-xs font-semibold text-slate-300 mb-2">
                What you can test on this page
              </p>
              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-200">
                <li className="pb-2.5 border-b border-slate-800">
                  15 live industry prototypes across local service businesses, shops, and operational dashboards.
                </li>
                <li className="pb-2.5 border-b border-slate-800">
                  Interactive booking and quotation forms with validation and structured intake summaries.
                </li>
                <li>
                  Grounded AI customer support widget with transparent Live AI or Demo Scripted state and human handoff.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Core Capabilities Section */}
      <section
        id="solutions"
        className="bg-white py-12 sm:py-16 border-b border-slate-200 scroll-mt-16"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-slate-500 mb-1.5">Core Services</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
                Practical systems built to capture inquiries and reduce manual follow-up
              </h2>
            </div>
            <p className="text-sm text-slate-600 max-w-md">
              Every project is customized around your actual services, business hours, pricing policies, and workflow tools.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {AGENCY_CONFIG.solutions.map((sol) => (
              <article
                key={sol.index}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-6 flex flex-col justify-between"
              >
                <div>
                  <span className="font-mono text-xs font-semibold text-slate-500 block mb-2">
                    {sol.index}.
                  </span>
                  <h3 className="font-display text-lg font-semibold text-slate-900 mb-2">
                    {sol.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{sol.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive 15-Category Demo Selector */}
      <section
        id="live-demos"
        className="bg-slate-100 py-8 sm:py-10 border-b border-slate-300 scroll-mt-16"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-slate-600 mb-1">
                Interactive Prototype Gallery (15 Categories)
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                Currently viewing: {activeSample.number}. {activeSample.category}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                {activeSample.ownerOneLiner}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div
                role="group"
                aria-label="Filter demo categories"
                className="inline-flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg"
              >
                {(
                  [
                    {id: 'all', label: 'All (15)'},
                    {id: 'website', label: 'Websites (12)'},
                    {id: 'dashboard', label: 'Dashboards (3)'},
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md ios-transition cursor-pointer whitespace-nowrap ${
                      filter === tab.id
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <label className="sr-only" htmlFor="showcase-city-select">
                Demo City
              </label>
              <select
                id="showcase-city-select"
                value={CITY_PRESETS.includes(city as (typeof CITY_PRESETS)[number]) ? city : 'Austin'}
                onChange={(e) => onChangeCity(e.target.value)}
                className="h-9 px-3 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg cursor-pointer"
              >
                {CITY_PRESETS.map((preset) => (
                  <option key={preset} value={preset}>
                    City: {preset}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleCopyIsolatedLink}
                className="h-9 px-3 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5 hover:bg-slate-50 ios-transition ios-press cursor-pointer whitespace-nowrap"
              >
                {copiedLink ? (
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedLink ? 'Client Link Copied' : 'Copy Client Demo Link'}</span>
              </button>
            </div>
          </div>

          {/* Clean Category Selector Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2">
            {sortedSamples.map((item) => {
              const active = item.id === activeSample.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSample(item.id)}
                  className={`px-3 py-2.5 rounded-lg border text-left flex items-center justify-between gap-2 ios-transition ios-press cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-800 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">
                      {item.number}. {item.category}
                    </p>
                    <p
                      className={`text-[11px] truncate ${
                        active ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {item.mode === 'dashboard' ? 'Audit Dashboard' : 'Booking & Quote Site'}
                    </p>
                  </div>
                  <ExternalLink
                    className={`w-3.5 h-3.5 shrink-0 ${
                      active ? 'text-white' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
