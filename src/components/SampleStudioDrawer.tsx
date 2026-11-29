import {useState} from 'react';
import {Check, Copy, EyeOff, Layers, X} from 'lucide-react';
import {AGENCY_CONFIG} from '../config/siteConfig';
import {CITY_PRESETS, SAMPLES} from '../data/samples';
import {SampleConfig} from '../types';

interface SampleStudioDrawerProps {
  activeSample: SampleConfig;
  city: string;
  customBrandName: string;
  customPrimaryColor: string;
  onSelectSample: (id: string) => void;
  onChangeCity: (city: string) => void;
  onChangeBrandName: (name: string) => void;
  onChangePrimaryColor: (color: string) => void;
  pitchMode: boolean;
  onEnablePitchMode: () => void;
}

export function SampleStudioDrawer({
  activeSample,
  city,
  customBrandName,
  customPrimaryColor,
  onSelectSample,
  onChangeCity,
  onChangeBrandName,
  onChangePrimaryColor,
  pitchMode,
  onEnablePitchMode,
}: SampleStudioDrawerProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState<'link' | 'brief' | null>(null);

  if (pitchMode) {
    return null;
  }

  const buildShareUrl = () => {
    const url = new URL(window.location.origin + '/' + activeSample.id);
    url.searchParams.set('city', city);
    url.searchParams.set('pitch', '1');
    if (customBrandName.trim()) {
      url.searchParams.set('brand', customBrandName.trim());
    }
    if (customPrimaryColor) {
      url.searchParams.set('color', customPrimaryColor);
    }
    return url.toString();
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(buildShareUrl());
      setCopied('link');
      setTimeout(() => setCopied(null), 2000);
    } catch {
      setCopied(null);
    }
  };

  const handleCopyPitchBrief = async () => {
    const brief = [
      `Built by Mashhood Ali | ${AGENCY_CONFIG.positioning}`,
      `Sample Category: ${activeSample.category} (${customBrandName.trim() || activeSample.brandName} in ${city})`,
      `Owner Value: ${activeSample.ownerOneLiner}`,
      `AI Workflow Focus: ${activeSample.agenticAutomations}`,
      `Client Demo Link: ${buildShareUrl()}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(brief);
      setCopied('brief');
      setTimeout(() => setCopied(null), 2000);
    } catch {
      setCopied(null);
    }
  };

  return (
    <>
      {/* Subtle Bottom-Left Trigger */}
      <div className="fixed bottom-16 md:bottom-5 left-3 sm:left-5 z-40">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="h-11 px-3.5 rounded-xl bg-slate-900 text-white border border-slate-700 shadow-lg flex items-center gap-2 text-xs font-semibold hover:bg-slate-800 ios-transition ios-press cursor-pointer"
        >
          <Layers className="w-3.5 h-3.5 text-slate-300" />
          <span className="whitespace-nowrap">
            Customize Demo ({activeSample.number}/15)
          </span>
        </button>
      </div>

      {/* Slide-over Drawer */}
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Client Demo Customizer"
          className="fixed inset-0 z-50 flex justify-start bg-slate-950/40 backdrop-blur-[1px]"
        >
          <div className="w-full max-w-md bg-white h-full border-r border-slate-200 flex flex-col shadow-2xl">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Demo Configurator ({AGENCY_CONFIG.brandName})
                </h2>
                <p className="text-xs text-slate-500">
                  Tailor category, city, brand name, and color before sharing.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close sample switcher"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 space-y-2.5">
                <div>
                  <p className="text-[11px] font-semibold text-slate-500 mb-0.5">
                    Business goal demonstrated
                  </p>
                  <p className="text-xs text-slate-800 leading-relaxed">
                    {activeSample.ownerOneLiner}
                  </p>
                </div>
                <div className="pt-2 border-t border-slate-200">
                  <p className="text-[11px] font-semibold text-slate-500 mb-0.5">
                    Configured workflows
                  </p>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {activeSample.agenticAutomations}
                  </p>
                </div>
              </div>

              {/* City Selector */}
              <div>
                <label
                  htmlFor="studio-city"
                  className="block text-xs font-semibold text-slate-700 mb-2"
                >
                  Target City
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {CITY_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => onChangeCity(preset)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md border cursor-pointer ${
                        city === preset
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <input
                  id="studio-city"
                  type="text"
                  value={city}
                  onChange={(e) => onChangeCity(e.target.value)}
                  maxLength={60}
                  placeholder="Enter any US city"
                  className="w-full h-9 px-3 text-xs text-slate-900 bg-white border border-slate-300 rounded-lg"
                />
              </div>

              {/* Optional Brand Override */}
              <div>
                <label
                  htmlFor="studio-brand"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Business Name Override (for live client preview)
                </label>
                <input
                  id="studio-brand"
                  type="text"
                  value={customBrandName}
                  onChange={(e) => onChangeBrandName(e.target.value)}
                  maxLength={80}
                  placeholder={activeSample.brandName}
                  className="w-full h-9 px-3 text-xs text-slate-900 bg-white border border-slate-300 rounded-lg"
                />
              </div>

              {/* Brand Color Preset */}
              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-2">
                  Brand Color Preset
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onChangePrimaryColor('')}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                      !customPrimaryColor
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    Category Default
                  </button>
                  {AGENCY_CONFIG.colorPresets.map((preset) => {
                    const active = customPrimaryColor === preset.primary;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => onChangePrimaryColor(preset.primary)}
                        className={`px-2.5 py-1.5 text-xs font-medium rounded-md border inline-flex items-center gap-1.5 cursor-pointer ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{backgroundColor: preset.primary}}
                        />
                        <span>{preset.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Category List (1 to 15) */}
              <div>
                <p className="text-xs font-semibold text-slate-700 mb-2">
                  All 15 Category Demos
                </p>
                <div className="space-y-1.5">
                  {[...SAMPLES]
                    .sort((a, b) => a.number - b.number)
                    .map((item) => {
                      const active = item.id === activeSample.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            onSelectSample(item.id);
                            setOpen(false);
                          }}
                          className={`w-full px-3 py-2.5 rounded-lg border text-left flex items-center justify-between gap-3 ios-transition ios-press cursor-pointer ${
                            active
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-white text-slate-800 border-slate-200 hover:border-slate-400'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="w-3 h-3 rounded-sm shrink-0"
                              style={{backgroundColor: item.primaryColor}}
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-semibold truncate">
                                {item.number}. {item.category}
                              </p>
                              <p
                                className={`text-[11px] truncate ${
                                  active ? 'text-slate-300' : 'text-slate-500'
                                }`}
                              >
                                {item.brandName} ·{' '}
                                {item.mode === 'dashboard' ? 'Audit Dashboard' : 'Booking Site'}
                              </p>
                            </div>
                          </div>
                          {active && <Check className="w-4 h-4 shrink-0" />}
                        </button>
                      );
                    })}
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="h-10 px-3 rounded-lg bg-slate-900 text-white text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-slate-800 ios-transition ios-press cursor-pointer"
                >
                  {copied === 'link' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied === 'link' ? 'Link copied' : 'Copy Client Link'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyPitchBrief}
                  className="h-10 px-3 rounded-lg bg-white text-slate-800 border border-slate-300 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-slate-100 ios-transition ios-press cursor-pointer"
                >
                  {copied === 'brief' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied === 'brief' ? 'Brief copied' : 'Copy Pitch Brief'}</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onEnablePitchMode();
                }}
                className="w-full h-9 px-4 rounded-lg bg-white text-slate-700 border border-slate-300 text-xs font-medium flex items-center justify-center gap-1.5 hover:bg-slate-100 ios-transition ios-press cursor-pointer"
              >
                <EyeOff className="w-3.5 h-3.5" />
                <span>Preview isolated client view</span>
              </button>
            </div>
          </div>
          <div className="flex-1" onClick={() => setOpen(false)} />
        </div>
      )}
    </>
  );
}
