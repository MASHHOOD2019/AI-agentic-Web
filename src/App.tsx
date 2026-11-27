/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useEffect, useRef, useState} from 'react';
import {Phone, X} from 'lucide-react';
import {AiAgentWidget} from './components/AiAgentWidget';
import {AuditDashboardSample} from './components/AuditDashboardSample';
import {Header} from './components/Header';
import {SampleStudioDrawer} from './components/SampleStudioDrawer';
import {WebsiteSample} from './components/WebsiteSample';
import {applyCity, getSampleById} from './data/samples';
import {useNikeLenisMotion} from './hooks/useNikeLenisMotion';
import {AuditFinding} from './types';

function readInitialParam(key: string): string | null {
  if (typeof window === 'undefined') return null;
  return new URLSearchParams(window.location.search).get(key);
}

export default function App() {
  const [sampleId, setSampleId] = useState<string>(() => readInitialParam('cat') || 'home-services');
  const [city, setCity] = useState<string>(() => readInitialParam('city') || 'Austin');
  const [customBrandName, setCustomBrandName] = useState<string>(
    () => readInitialParam('brand') || ''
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

  const sample = getSampleById(sampleId);
  const effectiveCity = city.trim() || 'Austin';
  const effectiveBrand = customBrandName.trim() || sample.brandName;

  const {scrollToId} = useNikeLenisMotion(`${sample.id}-${effectiveCity}`);

  useEffect(() => {
    document.title = `${effectiveBrand} | ${sample.category} Demo`;
  }, [effectiveBrand, sample.category]);

  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('cat', sample.id);
    url.searchParams.set('city', effectiveCity);
    if (customBrandName.trim()) {
      url.searchParams.set('brand', customBrandName.trim());
    } else {
      url.searchParams.delete('brand');
    }
    if (pitchMode) {
      url.searchParams.set('pitch', '1');
    } else {
      url.searchParams.delete('pitch');
    }
    window.history.replaceState({}, '', url.toString());
  }, [sample.id, effectiveCity, customBrandName, pitchMode]);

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
    setCallBannerOpen(false);
    scrollToId('#top');
  };

  return (
    <div id="top" className="min-h-screen bg-white text-slate-900">
      <Header
        brandName={effectiveBrand}
        tagline={applyCity(sample.tagline, effectiveCity)}
        primaryColor={sample.primaryColor}
        mode={sample.mode}
        onBookClick={handleBookClick}
        onCallDemoClick={() => setCallBannerOpen(true)}
        onOpenChat={() => setChatOpen(true)}
        onNavigate={scrollToId}
      />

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
                <p className="text-xs font-bold text-slate-900">Demo Phone Line: 555-000-0000</p>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                  This is a placeholder number for demo mode. Use online booking or the Agentic AI
                  assistant to test an instant multi-step booking.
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
                    Open AI Assistant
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

      <AiAgentWidget
        sample={sample}
        city={effectiveCity}
        brandName={effectiveBrand}
        isOpen={chatOpen}
        onOpenChange={setChatOpen}
        externalPrompt={externalPrompt}
      />

      <SampleStudioDrawer
        activeSample={sample}
        city={effectiveCity}
        customBrandName={customBrandName}
        onSelectSample={handleSelectSample}
        onChangeCity={setCity}
        onChangeBrandName={setCustomBrandName}
        pitchMode={pitchMode}
        onEnablePitchMode={() => setPitchMode(true)}
      />
    </div>
  );
}
