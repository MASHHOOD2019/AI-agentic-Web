/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useEffect, useMemo, useRef, useState} from 'react';
import {Phone, X} from 'lucide-react';
import {AgencyContactSection} from './components/AgencyContactSection';
import {AiAgentWidget} from './components/AiAgentWidget';
import {AuditDashboardSample} from './components/AuditDashboardSample';
import {Header} from './components/Header';
import {MashhoodShowcase} from './components/MashhoodShowcase';
import {SampleStudioDrawer} from './components/SampleStudioDrawer';
import {WebsiteSample} from './components/WebsiteSample';
import {AGENCY_CONFIG} from './config/siteConfig';
import {getSampleByPathOrParam} from './data/samples';
import {useNikeLenisMotion} from './hooks/useNikeLenisMotion';
import {AuditFinding, SampleConfig} from './types';

function readInitialParam(key: string): string | null {
  if (typeof window === 'undefined') return null;
  return new URLSearchParams(window.location.search).get(key);
}

export default function App() {
  const [sampleId, setSampleId] = useState<string>(() => {
    if (typeof window === 'undefined') return 'home-services';
    return getSampleByPathOrParam(window.location.pathname, readInitialParam('cat')).id;
  });
  const [city, setCity] = useState<string>(() => readInitialParam('city') || 'Austin');
  const [customBrandName, setCustomBrandName] = useState<string>(
    () => readInitialParam('brand') || ''
  );
  const [customPrimaryColor, setCustomPrimaryColor] = useState<string>(
    () => readInitialParam('color') || ''
  );
  const [pitchMode, setPitchMode] = useState<boolean>(
    () => readInitialParam('pitch') === '1'
  );

  const [chatOpen, setChatOpen] = useState(false);
  const [externalPrompt, setExternalPrompt] = useState<{
    id: number;
    text: string;
    finding?: AuditFinding;
  } | null>(null);
  const [callBannerOpen, setCallBannerOpen] = useState(false);

  const bookingTargetRef = useRef<HTMLElement | null>(null);

  const baseSample = getSampleByPathOrParam('', sampleId);
  const effectiveCity = city.trim() || 'Austin';
  const effectiveBrand = customBrandName.trim() || baseSample.brandName;

  const sample: SampleConfig = useMemo(() => {
    if (!customPrimaryColor) return baseSample;
    const preset = AGENCY_CONFIG.colorPresets.find((p) => p.primary === customPrimaryColor);
    return {
      ...baseSample,
      primaryColor: customPrimaryColor,
      secondaryColor: preset ? preset.secondary : baseSample.secondaryColor,
      accentLightBg: preset ? preset.bg : baseSample.accentLightBg,
    };
  }, [baseSample, customPrimaryColor]);

  const {scrollToId} = useNikeLenisMotion(`${sample.id}-${effectiveCity}-${pitchMode}`);

  useEffect(() => {
    document.title = pitchMode
      ? `${effectiveBrand} | ${sample.category} Demo (${AGENCY_CONFIG.brandName})`
      : `${AGENCY_CONFIG.brandName} | ${AGENCY_CONFIG.positioning}`;
  }, [effectiveBrand, sample.category, pitchMode]);

  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const next = getSampleByPathOrParam(window.location.pathname, params.get('cat'));
      setSampleId(next.id);
      setPitchMode(params.get('pitch') === '1');
      if (params.get('city')) setCity(params.get('city') || 'Austin');
      setCustomBrandName(params.get('brand') || '');
      setCustomPrimaryColor(params.get('color') || '');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const url = new URL(window.location.href);
    url.pathname = `/${sample.id}`;
    url.searchParams.delete('cat');
    url.searchParams.set('city', effectiveCity);
    if (customBrandName.trim()) {
      url.searchParams.set('brand', customBrandName.trim());
    } else {
      url.searchParams.delete('brand');
    }
    if (customPrimaryColor) {
      url.searchParams.set('color', customPrimaryColor);
    } else {
      url.searchParams.delete('color');
    }
    if (pitchMode) {
      url.searchParams.set('pitch', '1');
    } else {
      url.searchParams.delete('pitch');
    }
    window.history.replaceState({}, '', url.toString());
  }, [sample.id, effectiveCity, customBrandName, customPrimaryColor, pitchMode]);

  const handleBookClick = () => {
    if (sample.mode === 'dashboard') {
      setExternalPrompt({
        id: Date.now(),
        text: 'Which high severity item should we fix first?',
      });
      setChatOpen(true);
      return;
    }

    scrollToId('#book');
  };

  const handleOpenChatWithPrompt = (text?: string) => {
    if (text) {
      setExternalPrompt({id: Date.now(), text});
    }
    setChatOpen(true);
  };

  const handleExplainFinding = (finding: AuditFinding) => {
    setExternalPrompt({
      id: Date.now(),
      text: `Explain ${finding.id}`,
      finding,
    });
    setChatOpen(true);
  };

  const handleSelectSample = (id: string) => {
    setSampleId(id);
    setCustomBrandName('');
    setCustomPrimaryColor('');
    setCallBannerOpen(false);
    if (pitchMode) {
      scrollToId('#top');
    } else {
      scrollToId('#demo-workspace');
    }
  };

  return (
    <div id="top" className="min-h-screen bg-white text-slate-900">
      <Header
        brandName={effectiveBrand}
        primaryColor={sample.primaryColor}
        mode={sample.mode}
        pitchMode={pitchMode}
        onBookClick={handleBookClick}
        onCallDemoClick={() => setCallBannerOpen(true)}
        onOpenChat={() => setChatOpen(true)}
        onNavigate={scrollToId}
      />

      {!pitchMode && (
        <MashhoodShowcase
          activeSample={sample}
          city={effectiveCity}
          onSelectSample={handleSelectSample}
          onChangeCity={setCity}
          onNavigate={scrollToId}
          onOpenChat={() => setChatOpen(true)}
        />
      )}

      {/* Non-blocking Demo Call Notification */}
      {callBannerOpen && (
        <div
          role="status"
          className="fixed top-20 right-4 z-50 max-w-sm rounded-xl border border-slate-200 bg-white p-4 shadow-lg ios-transition"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <div
                style={{backgroundColor: sample.accentLightBg, color: sample.primaryColor}}
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
              >
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">
                  Illustrative Demo Number: {sample.contactConfig.demoPhone}
                </p>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                  Placeholder demo line only. Test the booking form, quotation workflow, or AI
                  support assistant below.
                </p>
                <div className="mt-2.5 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setCallBannerOpen(false);
                      handleOpenChatWithPrompt();
                    }}
                    style={{color: sample.primaryColor}}
                    className="text-xs font-semibold hover:underline cursor-pointer ios-transition ios-press"
                  >
                    Open Support Assistant
                  </button>
                  {sample.mode === 'website' && (
                    <button
                      type="button"
                      onClick={() => {
                        setCallBannerOpen(false);
                        handleBookClick();
                      }}
                      className="text-xs font-semibold text-slate-700 hover:underline cursor-pointer ios-transition ios-press"
                    >
                      Go to Booking Form
                    </button>
                  )}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCallBannerOpen(false)}
              aria-label="Dismiss call notice"
              className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer ios-transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <div id="demo-workspace" className="scroll-mt-16">
        {sample.mode === 'website' ? (
          <WebsiteSample
            sample={sample}
            city={effectiveCity}
            brandName={effectiveBrand}
            onOpenChatWithPrompt={handleOpenChatWithPrompt}
            onCallDemoClick={() => setCallBannerOpen(true)}
            onNavigate={scrollToId}
            bookingTargetRef={bookingTargetRef}
          />
        ) : (
          <AuditDashboardSample
            sample={sample}
            city={effectiveCity}
            brandName={effectiveBrand}
            onExplainFinding={handleExplainFinding}
            onOpenChatWithPrompt={handleOpenChatWithPrompt}
            onCallDemoClick={() => setCallBannerOpen(true)}
          />
        )}
      </div>

      {!pitchMode && <AgencyContactSection />}

      <AiAgentWidget
        sample={sample}
        city={effectiveCity}
        brandName={effectiveBrand}
        isOpen={chatOpen}
        onOpenChange={setChatOpen}
        externalPrompt={externalPrompt}
        onNavigate={scrollToId}
      />

      <SampleStudioDrawer
        activeSample={sample}
        city={effectiveCity}
        customBrandName={customBrandName}
        customPrimaryColor={customPrimaryColor}
        onSelectSample={handleSelectSample}
        onChangeCity={setCity}
        onChangeBrandName={setCustomBrandName}
        onChangePrimaryColor={setCustomPrimaryColor}
        pitchMode={pitchMode}
        onEnablePitchMode={() => setPitchMode(true)}
      />
    </div>
  );
}
