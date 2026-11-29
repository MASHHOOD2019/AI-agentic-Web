import {useEffect, useState, FormEvent} from 'react';
import {
  ArrowRight,
  Bot,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  Info,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import {AGENCY_CONFIG} from '../config/siteConfig';
import {applyCity, getCityAreas} from '../data/samples';
import {BookingDraft, SampleConfig} from '../types';
import {AgenticAutomationsSection} from './AgenticAutomationsSection';
import {HeroVisual} from './HeroVisual';
import {ServiceIcon} from './ServiceIcon';

interface WebsiteSampleProps {
  sample: SampleConfig;
  city: string;
  brandName: string;
  onOpenChatWithPrompt: (prompt?: string) => void;
  onCallDemoClick: () => void;
  onNavigate: (targetId: string) => void;
  bookingTargetRef: React.RefObject<HTMLElement | null>;
}

const TIMING_OPTIONS = ['Today', 'This Week', 'Flexible'];

function getTodayIsoDate(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function WebsiteSample({
  sample,
  city,
  brandName,
  onOpenChatWithPrompt,
  onCallDemoClick,
  onNavigate,
  bookingTargetRef,
}: WebsiteSampleProps) {
  const areas = getCityAreas(city);
  const timeWindows = sample.bookingSettings.timeWindows;

  const [selectedSlot, setSelectedSlot] = useState<string>(sample.todaySlots[0] || 'Today, 1:30 PM');

  // Quotation Request Tool state
  const [quoteService, setQuoteService] = useState<string>(sample.services[0]?.title || '');
  const [quoteDetail, setQuoteDetail] = useState<string>(
    sample.quoteFormConfig.detailOptions[0] || ''
  );
  const [quoteWhen, setQuoteWhen] = useState<string>(TIMING_OPTIONS[0]);
  const [quoteArea, setQuoteArea] = useState<string>(areas[0] || city);
  const [quoteNotes, setQuoteNotes] = useState<string>('');
  const [quoteName, setQuoteName] = useState<string>('');
  const [quoteContact, setQuoteContact] = useState<string>('');
  const [quoteError, setQuoteError] = useState<string>('');
  const [quoteSubmitting, setQuoteSubmitting] = useState(false);
  const [quoteSubmitted, setQuoteSubmitted] = useState(false);
  const [quoteRefId, setQuoteRefId] = useState('');
  const [quoteStatus, setQuoteStatus] = useState('pending_business_review');
  const [copiedQuote, setCopiedQuote] = useState(false);

  // Booking Form state
  const [draft, setDraft] = useState<BookingDraft>({
    service: sample.services[0]?.title || '',
    date: getTodayIsoDate(),
    time: timeWindows[0] || 'Morning (9:00 AM - 12:00 PM)',
    area: areas[0] || city,
    notes: '',
  });
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [formError, setFormError] = useState('');
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [bookingRefId, setBookingRefId] = useState('');
  const [bookingStatus, setBookingStatus] = useState('requested');
  const [copiedBooking, setCopiedBooking] = useState(false);

  // Service Area interactive check state
  const [checkedArea, setCheckedArea] = useState<string | null>(null);

  // FAQ accordion state
  const [openFaqIndex, setOpenFaqIndex] = useState<number>(0);

  // How It Works image fallback
  const [howImgError, setHowImgError] = useState(false);

  useEffect(() => {
    const firstService = sample.services[0]?.title || '';
    const updatedAreas = getCityAreas(city);
    const firstTimeWindow = sample.bookingSettings.timeWindows[0] || 'Morning (9:00 AM - 12:00 PM)';
    setSelectedSlot(sample.todaySlots[0] || 'Today, 1:30 PM');
    setQuoteService(firstService);
    setQuoteDetail(sample.quoteFormConfig.detailOptions[0] || '');
    setQuoteWhen(TIMING_OPTIONS[0]);
    setQuoteArea(updatedAreas[0] || city);
    setQuoteNotes('');
    setQuoteError('');
    setQuoteSubmitting(false);
    setQuoteSubmitted(false);
    setQuoteRefId('');
    setQuoteStatus('pending_business_review');
    setDraft({
      service: firstService,
      date: getTodayIsoDate(),
      time: firstTimeWindow,
      area: updatedAreas[0] || city,
      notes: '',
    });
    setFormError('');
    setBookingSubmitting(false);
    setBookingConfirmed(false);
    setBookingRefId('');
    setBookingStatus('requested');
    setCheckedArea(null);
    setOpenFaqIndex(0);
    setHowImgError(false);
  }, [sample.id, city]);

  const handleSelectHeroSlot = (slot: string) => {
    setSelectedSlot(slot);
    const isTomorrow = slot.toLowerCase().includes('tomorrow');
    const targetDate = new Date();
    if (isTomorrow) {
      targetDate.setDate(targetDate.getDate() + 1);
    }
    const lowerSlot = slot.toLowerCase();
    const mappedWindow =
      lowerSlot.includes('am') || lowerSlot.includes('morning')
        ? timeWindows[0]
        : lowerSlot.includes('4:') ||
          lowerSlot.includes('5:') ||
          lowerSlot.includes('6:') ||
          lowerSlot.includes('7:') ||
          lowerSlot.includes('evening')
        ? timeWindows[timeWindows.length - 1]
        : timeWindows[Math.min(1, timeWindows.length - 1)];

    const year = targetDate.getFullYear();
    const month = String(targetDate.getMonth() + 1).padStart(2, '0');
    const day = String(targetDate.getDate()).padStart(2, '0');

    setDraft((prev) => ({
      ...prev,
      date: `${year}-${month}-${day}`,
      time: mappedWindow || prev.time,
    }));
    setBookingConfirmed(false);
    onNavigate('#book');
  };

  const handleBookService = (serviceTitle: string) => {
    setDraft((prev) => ({...prev, service: serviceTitle}));
    setQuoteService(serviceTitle);
    setBookingConfirmed(false);
    onNavigate('#book');
  };

  const handleQuoteSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanNotes = quoteNotes.trim();
    const cleanName = quoteName.trim();
    const cleanContact = quoteContact.trim();
    const digits = cleanContact.replace(/\D/g, '');
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanContact);

    if (cleanNotes.length < 8) {
      setQuoteError('Please describe your requirement in at least 8 characters.');
      return;
    }
    if (cleanName.length < 2) {
      setQuoteError('Please enter your name for the quotation request.');
      return;
    }
    if (!isEmail && digits.length < 7) {
      setQuoteError('Please enter a valid phone number (7+ digits) or email address.');
      return;
    }

    setQuoteError('');
    setQuoteSubmitting(true);

    try {
      const response = await fetch('/api/submissions', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          type: 'quote',
          sampleId: sample.id,
          brandName,
          city,
          service: quoteService,
          detailOption: quoteDetail,
          requirements: cleanNotes,
          timeframe: quoteWhen,
          area: sample.bookingSettings.requiresLocation ? quoteArea : undefined,
          customerName: cleanName,
          customerContact: cleanContact,
          source: 'website-form',
        }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        referenceId?: string;
        status?: string;
        message?: string;
      };

      if (!response.ok || !data.ok) {
        setQuoteError(data.message || 'Unable to log quote request. Please check your details.');
        return;
      }

      setQuoteRefId(data.referenceId || '');
      setQuoteStatus(data.status || 'pending_business_review');
      setQuoteSubmitted(true);
    } catch {
      setQuoteError('Network error while submitting quote request. Please try again.');
    } finally {
      setQuoteSubmitting(false);
    }
  };

  const handleLockSlotFromQuote = () => {
    const mappedWindow = quoteWhen.includes('Today')
      ? timeWindows[Math.min(1, timeWindows.length - 1)]
      : timeWindows[0];
    const targetDate = new Date();
    if (quoteWhen === 'This Week') {
      targetDate.setDate(targetDate.getDate() + 1);
    }
    const year = targetDate.getFullYear();
    const month = String(targetDate.getMonth() + 1).padStart(2, '0');
    const day = String(targetDate.getDate()).padStart(2, '0');

    setDraft((prev) => ({
      ...prev,
      service: quoteService,
      date: `${year}-${month}-${day}`,
      time: mappedWindow || prev.time,
      area: quoteArea,
      notes: quoteNotes.trim() || `${quoteDetail} - ${quoteService}`,
    }));
    if (quoteName.trim() && !customerName.trim()) {
      setCustomerName(quoteName.trim());
    }
    if (quoteContact.trim()) {
      if (quoteContact.includes('@') && !customerEmail.trim()) {
        setCustomerEmail(quoteContact.trim());
      } else if (!customerPhone.trim()) {
        setCustomerPhone(quoteContact.trim());
      }
    }
    setBookingConfirmed(false);
    onNavigate('#book');
  };

  const handleBookingSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanName = customerName.trim();
    const digits = customerPhone.replace(/\D/g, '');
    const cleanEmail = customerEmail.trim();
    const todayStr = getTodayIsoDate();

    if (cleanName.length < 2) {
      setFormError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (digits.length < 7) {
      setFormError('Please enter a valid phone number (at least 7 digits).');
      return;
    }
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFormError('Please enter a valid email address or leave email blank.');
      return;
    }
    if (!draft.date || draft.date < todayStr) {
      setFormError('Please choose today or a future preferred date.');
      return;
    }

    setFormError('');
    setBookingSubmitting(true);

    try {
      const response = await fetch('/api/submissions', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          type: 'booking',
          sampleId: sample.id,
          brandName,
          city,
          service: draft.service,
          preferredDate: draft.date,
          preferredTime: draft.time,
          area: draft.area,
          customerName: cleanName,
          customerPhone: customerPhone.trim(),
          customerEmail: cleanEmail || undefined,
          notes: draft.notes.trim() || undefined,
          source: 'website-form',
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        referenceId?: string;
        status?: string;
        message?: string;
      };

      if (!response.ok || !data.ok) {
        setFormError(data.message || 'Unable to submit booking request. Please verify your details.');
        return;
      }

      setBookingRefId(data.referenceId || '');
      setBookingStatus(data.status || 'requested');
      setBookingConfirmed(true);
    } catch {
      setFormError('Network error while logging booking request. Please try again.');
    } finally {
      setBookingSubmitting(false);
    }
  };

  const quoteSummaryText = [
    `Quote Request Summary (${brandName} - ${city})`,
    ...(quoteRefId ? [`Reference ID: ${quoteRefId}`] : []),
    `Status: ${quoteStatus}`,
    `Service: ${quoteService}`,
    `${applyCity(sample.quoteFormConfig.detailLabel, city)}: ${quoteDetail}`,
    `Requirement: ${quoteNotes.trim()}`,
    `Timeframe: ${quoteWhen}`,
    ...(sample.bookingSettings.requiresLocation ? [`Area: ${quoteArea}, ${city}`] : []),
    `Pricing Policy: ${sample.pricingRule.summary}`,
    `Contact: ${quoteName.trim()} (${quoteContact.trim()})`,
    `Note: ${AGENCY_CONFIG.demoNotice}`,
  ].join('\n');

  const bookingSummaryText = [
    `Booking Request Summary (${brandName} - ${city})`,
    ...(bookingRefId ? [`Reference ID: ${bookingRefId}`] : []),
    `Status: ${bookingStatus} (pending business confirmation)`,
    `Customer: ${customerName.trim()} (${customerPhone.trim()}${
      customerEmail.trim() ? `, ${customerEmail.trim()}` : ''
    })`,
    `Service: ${draft.service}`,
    `Preferred Date & Time: ${draft.date} · ${draft.time}`,
    `Location: ${draft.area}, ${city}`,
    ...(draft.notes.trim() ? [`Notes: ${draft.notes.trim()}`] : []),
    `Note: Interactive sample request logged for demo validation. No real calendar appointment was confirmed.`,
  ].join('\n');

  const selectedServiceObj = sample.services.find((s) => s.title === draft.service);

  return (
    <main className="pb-20 md:pb-0">
      {/* 1. ILLUSTRATIVE SAMPLE NOTICE BANNER */}
      <div className="bg-amber-50 border-b border-amber-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-950">
          <p className="font-medium flex items-center gap-2">
            <Info className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
            <span>{AGENCY_CONFIG.demoNotice}</span>
          </p>
          <span className="text-amber-800 font-medium whitespace-nowrap">
            Category {sample.number}/15 · {AGENCY_CONFIG.builtByLine}
          </span>
        </div>
      </div>

      {/* 2. HERO SECTION */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left Copy & Instant Slots */}
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div>
                <p data-hero-enter className="text-xs sm:text-sm font-medium text-slate-500 mb-3">
                  {sample.category} · {city} · Illustrative Sample
                </p>
                <h1
                  data-hero-enter
                  style={{color: sample.primaryColor}}
                  className="font-display text-3xl sm:text-4xl lg:text-[46px] font-bold leading-[1.08] tracking-tight text-balance mb-4"
                >
                  {applyCity(sample.heroHeadline, city)}
                </h1>
                <p
                  data-hero-enter
                  className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-[54ch] mb-6"
                >
                  {applyCity(sample.heroSubheadline, city)}
                </p>

                <div data-hero-enter className="flex flex-wrap items-center gap-3 mb-4">
                  <button
                    type="button"
                    onClick={() => onNavigate('#quote')}
                    style={{backgroundColor: sample.primaryColor}}
                    className="px-5 py-3 text-sm font-semibold text-white rounded-lg hover:opacity-95 ios-transition ios-press cursor-pointer whitespace-nowrap"
                  >
                    Request Demo Quote
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('#book')}
                    className="px-5 py-3 text-sm font-semibold text-slate-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 ios-transition ios-press cursor-pointer whitespace-nowrap"
                  >
                    Try Booking Flow
                  </button>
                </div>

                <p data-hero-enter className="text-xs sm:text-sm text-slate-500 mb-8">
                  {applyCity(sample.hours, city)}
                </p>
              </div>

              {/* Next Available Slot Card */}
              <div
                data-hero-enter
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                    <Clock className="w-4 h-4" style={{color: sample.secondaryColor}} />
                    Example available times
                  </span>
                  <span className="text-xs text-slate-500">Tap to prefill booking form</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {sample.todaySlots.map((slot) => {
                    const isSelected = selectedSlot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => handleSelectHeroSlot(slot)}
                        style={
                          isSelected
                            ? {
                                borderColor: sample.primaryColor,
                                backgroundColor: '#ffffff',
                                color: sample.primaryColor,
                              }
                            : undefined
                        }
                        className={`px-3 py-2.5 text-xs font-semibold rounded-lg border text-center ios-transition ios-press cursor-pointer whitespace-nowrap ${
                          isSelected
                            ? 'ring-1 ring-inset'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Visual */}
            <div data-hero-enter className="lg:col-span-6 flex">
              <HeroVisual
                sample={sample}
                city={city}
                brandName={brandName}
                selectedSlot={selectedSlot}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. OPERATIONAL HIGHLIGHTS BAR (HONEST DEMO CAPABILITIES) */}
      <section className="bg-slate-50 border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {sample.trustHighlights.map((item) => (
              <div
                key={item}
                className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-slate-800"
              >
                <CheckCircle2
                  className="w-4 h-4 shrink-0"
                  style={{color: sample.primaryColor}}
                  aria-hidden="true"
                />
                <span>{applyCity(item, city)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. WHY VISITORS LEAVE */}
      <section className="bg-white py-14 sm:py-16 border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div data-reveal className="max-w-2xl mb-9">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
              Why structured intake and instant answers help {sample.businessType.toLowerCase()}
            </h2>
          </div>
          <div data-stagger-group className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                title: 'Unanswered Questions',
                detail:
                  'Visitors checking hours, service area, or basic policies leave quickly when answers are buried or slow.',
              },
              {
                title: 'Unclear Next Steps',
                detail:
                  'Generic contact forms without service selection or preferred timing create unnecessary back-and-forth.',
              },
              {
                title: 'Missed Follow-Up',
                detail:
                  'Capturing structured contact info and handing off edge cases to a person keeps warm inquiries from slipping.',
              },
            ].map((item, idx) => (
              <div
                key={item.title}
                data-stagger-item
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-6 flex flex-col justify-between"
              >
                <div>
                  <span
                    className="font-mono text-xs font-semibold block mb-2"
                    style={{color: sample.secondaryColor}}
                  >
                    0{idx + 1}
                  </span>
                  <h3 className="font-display text-lg font-semibold text-slate-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. SERVICES GRID (6 CATEGORY SERVICES) */}
      <section
        id="services"
        className="bg-slate-50 py-14 sm:py-16 border-b border-slate-200 scroll-mt-16"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div
            data-reveal
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9"
          >
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-1.5">Example service catalog</p>
              <h2
                style={{color: sample.primaryColor}}
                className="font-display text-2xl sm:text-3xl font-bold tracking-tight"
              >
                Services in {city}
              </h2>
            </div>
            <p className="text-sm text-slate-600 max-w-md">
              Select any service below to prefill the interactive booking and quotation forms.
            </p>
          </div>

          <div data-stagger-group className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {sample.services.map((service) => (
              <article
                key={service.id}
                data-stagger-item
                className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between hover:border-slate-300 ios-transition"
              >
                <div>
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center mb-4"
                    style={{backgroundColor: sample.accentLightBg, color: sample.primaryColor}}
                  >
                    <ServiceIcon name={service.icon} className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-slate-900 mb-1.5">
                    {service.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-3">
                    {applyCity(service.benefit, city)}
                  </p>
                  <p className="text-xs text-slate-500 mb-5 flex items-center gap-1.5">
                    <Bot className="w-3.5 h-3.5 shrink-0" style={{color: sample.secondaryColor}} />
                    <span>{applyCity(service.automationTag, city)}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleBookService(service.title)}
                  style={{color: sample.primaryColor}}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline ios-transition ios-press cursor-pointer self-start"
                >
                  <span>Select for demo booking</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. WEBSITE AI AUTOMATIONS & AGENTIC WORKFLOWS SHOWCASE */}
      <AgenticAutomationsSection
        sample={sample}
        city={city}
        onOpenChatWithPrompt={onOpenChatWithPrompt}
      />

      {/* 7. HOW IT WORKS */}
      <section
        id="how-it-works"
        className="bg-slate-50 py-14 sm:py-16 border-b border-slate-200 scroll-mt-16"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div data-reveal className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold text-slate-500 mb-1.5">Customer journey</p>
              <h2
                style={{color: sample.primaryColor}}
                className="font-display text-2xl sm:text-3xl font-bold tracking-tight mb-8"
              >
                How the intake workflow runs
              </h2>

              <div className="space-y-6">
                {[
                  {
                    step: '01',
                    title: 'Visitor selects a service or asks a question',
                    desc: 'Customers can use the structured quote/booking forms or open the AI assistant on phone or desktop.',
                  },
                  {
                    step: '02',
                    title: 'Workflow gathers required context & contact details',
                    desc: `Checks service fit, ${city} area details, and preferred timing while keeping pricing expectations transparent.`,
                  },
                  {
                    step: '03',
                    title: 'Clean request summary ready for human confirmation',
                    desc: 'Generates a structured booking or quote summary that the business team reviews and confirms.',
                  },
                ].map((item) => (
                  <div
                    key={item.step}
                    className="flex items-start gap-4 pb-6 border-b border-slate-200/80 last:border-b-0 last:pb-0"
                  >
                    <span
                      style={{backgroundColor: sample.accentLightBg, color: sample.primaryColor}}
                      className="font-mono text-sm font-bold w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                    >
                      {item.step}
                    </span>
                    <div>
                      <h3 className="font-display text-base sm:text-lg font-semibold text-slate-900 mb-1">
                        {item.title}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div data-reveal className="lg:col-span-6 flex">
              <div className="w-full min-h-[280px] lg:min-h-[380px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                {!howImgError ? (
                  <img
                    data-hero-media
                    src="/src/assets/images/how_it_works_mobile_1795797275496.jpg"
                    alt={`Mobile booking experience demo for ${brandName}`}
                    referrerPolicy="no-referrer"
                    onError={() => setHowImgError(true)}
                    className="w-full h-full object-cover object-center will-change-transform"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-slate-50">
                    <Calendar className="w-10 h-10 text-slate-400 mb-3" />
                    <p className="text-sm font-semibold text-slate-700">Mobile Booking Demo</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. QUOTATION WORKFLOW + 9. BOOKING WORKFLOW */}
      <section className="bg-white py-14 sm:py-16 border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* 8. QUOTATION REQUEST WORKFLOW */}
          <div
            id="quote"
            data-reveal
            className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50/70 p-6 sm:p-7 scroll-mt-20"
          >
            <p className="text-xs font-semibold text-slate-500 mb-1.5">Interactive quote intake</p>
            <h2
              style={{color: sample.primaryColor}}
              className="font-display text-2xl font-bold tracking-tight mb-2"
            >
              {sample.quoteFormConfig.heading}
            </h2>
            <p className="text-sm text-slate-600 mb-3">{sample.quoteFormConfig.description}</p>

            <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 mb-5 text-xs text-slate-700 space-y-1">
              <p className="font-semibold text-slate-900">Pricing &amp; Estimate Policy</p>
              <p>{sample.pricingRule.summary}</p>
            </div>

            {quoteSubmitted ? (
              <div className="p-5 rounded-xl border border-slate-200 bg-white space-y-4">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="w-5 h-5 shrink-0 mt-0.5"
                    style={{color: sample.primaryColor}}
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      Quote Request Logged ({quoteRefId || 'Pending Review'})
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Status: <span className="font-semibold text-slate-900">{quoteStatus}</span>.{' '}
                      Final pricing is reviewed by a team member; no automatic binding quote was issued.
                    </p>
                  </div>
                </div>

                <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 text-xs space-y-1.5 text-slate-700">
                  {quoteRefId && (
                    <p>
                      <span className="font-semibold text-slate-900">Reference ID:</span>{' '}
                      <span className="font-mono">{quoteRefId}</span>
                    </p>
                  )}
                  <p>
                    <span className="font-semibold text-slate-900">Service:</span> {quoteService}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-900">
                      {applyCity(sample.quoteFormConfig.detailLabel, city)}:
                    </span>{' '}
                    {quoteDetail}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-900">Requirement:</span>{' '}
                    {quoteNotes.trim()}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-900">Timeframe:</span> {quoteWhen}
                    {sample.bookingSettings.requiresLocation ? ` · ${quoteArea}, ${city}` : ''}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-900">Contact:</span>{' '}
                    {quoteName.trim()} ({quoteContact.trim()})
                  </p>
                </div>

                <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-[11px] text-slate-600 space-y-1">
                  <p className="font-semibold text-slate-800">How pricing is evaluated</p>
                  <p>{sample.pricingRule.summary}</p>
                  <ul className="list-disc pl-4 space-y-0.5">
                    {sample.pricingRule.assumptions.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    onClick={handleLockSlotFromQuote}
                    style={{backgroundColor: sample.primaryColor}}
                    className="flex-1 h-10 px-3 text-xs font-semibold text-white rounded-lg hover:opacity-95 ios-transition ios-press cursor-pointer"
                  >
                    Copy Into Booking Form
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(quoteSummaryText);
                        setCopiedQuote(true);
                        setTimeout(() => setCopiedQuote(false), 2000);
                      } catch {
                        setCopiedQuote(false);
                      }
                    }}
                    className="h-10 px-3 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 inline-flex items-center justify-center gap-1.5 ios-transition ios-press cursor-pointer"
                  >
                    {copiedQuote ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedQuote ? 'Copied' : 'Copy Summary'}</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setQuoteSubmitted(false)}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900 underline cursor-pointer"
                >
                  Edit quotation request
                </button>
              </div>
            ) : (
              <form onSubmit={handleQuoteSubmit} noValidate className="space-y-4">
                <div>
                  <label
                    htmlFor="quote-service"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    1. Service needed
                  </label>
                  <select
                    id="quote-service"
                    value={quoteService}
                    onChange={(e) => setQuoteService(e.target.value)}
                    className="w-full h-11 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                  >
                    {sample.services.map((s) => (
                      <option key={s.id} value={s.title}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="quote-detail"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    2. {applyCity(sample.quoteFormConfig.detailLabel, city)}
                  </label>
                  <select
                    id="quote-detail"
                    value={quoteDetail}
                    onChange={(e) => setQuoteDetail(e.target.value)}
                    className="w-full h-11 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                  >
                    {sample.quoteFormConfig.detailOptions.map((opt) => (
                      <option key={opt} value={applyCity(opt, city)}>
                        {applyCity(opt, city)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="quote-notes"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    3. {sample.quoteFormConfig.notesLabel}
                  </label>
                  <textarea
                    id="quote-notes"
                    rows={3}
                    value={quoteNotes}
                    onChange={(e) => setQuoteNotes(e.target.value)}
                    maxLength={600}
                    placeholder={applyCity(sample.quoteFormConfig.notesPlaceholder, city)}
                    className="w-full p-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg resize-none"
                  />
                </div>

                <div
                  className={`grid grid-cols-1 ${
                    sample.bookingSettings.requiresLocation ? 'sm:grid-cols-2' : ''
                  } gap-3`}
                >
                  <div>
                    <label
                      htmlFor="quote-when"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      4. Preferred timeframe
                    </label>
                    <select
                      id="quote-when"
                      value={quoteWhen}
                      onChange={(e) => setQuoteWhen(e.target.value)}
                      className="w-full h-11 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                    >
                      {TIMING_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  {sample.bookingSettings.requiresLocation && (
                    <div>
                      <label
                        htmlFor="quote-area"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Area in {city}
                      </label>
                      <select
                        id="quote-area"
                        value={quoteArea}
                        onChange={(e) => setQuoteArea(e.target.value)}
                        className="w-full h-11 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                      >
                        {areas.map((area) => (
                          <option key={area} value={area}>
                            {area}
                          </option>
                        ))}
                        <option value={`Other ${city} area`}>Other {city} area</option>
                      </select>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="quote-name"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      5. Your Name
                    </label>
                    <input
                      id="quote-name"
                      type="text"
                      value={quoteName}
                      onChange={(e) => setQuoteName(e.target.value)}
                      maxLength={80}
                      placeholder="Full name"
                      className="w-full h-11 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="quote-contact"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Phone or Email
                    </label>
                    <input
                      id="quote-contact"
                      type="text"
                      value={quoteContact}
                      onChange={(e) => setQuoteContact(e.target.value)}
                      maxLength={100}
                      placeholder="555-000-0000 or email"
                      className="w-full h-11 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                {quoteError && (
                  <p role="alert" className="text-xs font-medium text-red-700">
                    {quoteError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={quoteSubmitting}
                  style={{backgroundColor: sample.secondaryColor}}
                  className="w-full h-11 text-sm font-semibold text-white rounded-lg hover:opacity-95 disabled:opacity-60 ios-transition ios-press cursor-pointer"
                >
                  {quoteSubmitting ? 'Submitting Quote Request...' : 'Submit Quote Request'}
                </button>
              </form>
            )}
          </div>

          {/* 9. BOOKING WORKFLOW */}
          <div
            id="book"
            data-reveal
            ref={bookingTargetRef as React.RefObject<HTMLDivElement>}
            className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 sm:p-7 scroll-mt-20"
          >
            <p className="text-xs font-semibold text-slate-500 mb-1.5">Interactive scheduling</p>
            <h2
              style={{color: sample.primaryColor}}
              className="font-display text-2xl font-bold tracking-tight mb-2"
            >
              Book a Demo Slot
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              Test the complete booking validation and confirmation flow. No real appointment is
              scheduled and no payment is collected.
            </p>

            {bookingConfirmed ? (
              <div
                style={{backgroundColor: sample.accentLightBg}}
                className="rounded-xl border border-slate-200 p-6 sm:p-8"
              >
                <div className="flex items-start gap-3 mb-4">
                  <CheckCircle2
                    className="w-6 h-6 shrink-0 mt-0.5"
                    style={{color: sample.primaryColor}}
                  />
                  <div>
                    <h3 className="font-display text-xl font-bold text-slate-900 mb-1">
                      Booking Request Logged {bookingRefId ? `(${bookingRefId})` : ''}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-700">
                      Status: <span className="font-semibold text-slate-900">{bookingStatus}</span>{' '}
                      (pending business confirmation) for {customerName} ({customerPhone}
                      {customerEmail ? `, ${customerEmail}` : ''}). No real calendar appointment was finalized.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white rounded-lg border border-slate-200 p-4 text-xs sm:text-sm text-slate-700 mb-4">
                  <div>
                    <span className="text-slate-500 block">Service</span>
                    <span className="font-semibold text-slate-900">{draft.service}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Location / Preference</span>
                    <span className="font-semibold text-slate-900">
                      {draft.area}, {city}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Preferred Date</span>
                    <span className="font-semibold text-slate-900 tabular-nums">{draft.date}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Preferred Time</span>
                    <span className="font-semibold text-slate-900">{draft.time}</span>
                  </div>
                  {draft.notes.trim() && (
                    <div className="sm:col-span-2 pt-2 border-t border-slate-100">
                      <span className="text-slate-500 block">Submitted Notes</span>
                      <span className="text-slate-800">{draft.notes}</span>
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-lg border border-slate-200 p-4 mb-5 space-y-2">
                  <p className="text-xs font-semibold text-slate-900">
                    What happens in a live client integration
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-700">
                    <div className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 shrink-0" style={{color: sample.primaryColor}} />
                      <span>1. Request logged to CRM/calendar</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 shrink-0" style={{color: sample.primaryColor}} />
                      <span>2. Confirmation notice queued</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 shrink-0" style={{color: sample.primaryColor}} />
                      <span>3. Staff brief prepared</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(bookingSummaryText);
                        setCopiedBooking(true);
                        setTimeout(() => setCopiedBooking(false), 2000);
                      } catch {
                        setCopiedBooking(false);
                      }
                    }}
                    className="px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 inline-flex items-center gap-1.5 ios-transition ios-press cursor-pointer"
                  >
                    {copiedBooking ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedBooking ? 'Summary Copied' : 'Copy Demo Summary'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBookingConfirmed(false)}
                    className="px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 ios-transition ios-press cursor-pointer"
                  >
                    Test another booking
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="book-name"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Full Name *
                    </label>
                    <input
                      id="book-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      maxLength={80}
                      placeholder="Your full name"
                      className="w-full h-11 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="book-phone"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Phone Number *
                    </label>
                    <input
                      id="book-phone"
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      maxLength={30}
                      placeholder="555-000-0000"
                      className="w-full h-11 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg tabular-nums"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="book-email"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Email (optional)
                    </label>
                    <input
                      id="book-email"
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      maxLength={100}
                      placeholder="you@example.com"
                      className="w-full h-11 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="book-service"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Service
                    </label>
                    <select
                      id="book-service"
                      value={draft.service}
                      onChange={(e) => setDraft({...draft, service: e.target.value})}
                      className="w-full h-11 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                    >
                      {sample.services.map((s) => (
                        <option key={s.id} value={s.title}>
                          {s.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="book-area"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      {applyCity(sample.bookingSettings.locationLabel, city)}
                    </label>
                    <select
                      id="book-area"
                      value={draft.area}
                      onChange={(e) => setDraft({...draft, area: e.target.value})}
                      className="w-full h-11 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                    >
                      {areas.map((area) => (
                        <option key={area} value={area}>
                          {area}
                        </option>
                      ))}
                      <option value={`Other ${city} area`}>Other {city} area</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="book-date"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Preferred Date
                    </label>
                    <input
                      id="book-date"
                      type="date"
                      value={draft.date}
                      min={getTodayIsoDate()}
                      onChange={(e) => setDraft({...draft, date: e.target.value})}
                      className="w-full h-11 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg tabular-nums"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="book-time"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Preferred Time
                    </label>
                    <select
                      id="book-time"
                      value={draft.time}
                      onChange={(e) => setDraft({...draft, time: e.target.value})}
                      className="w-full h-11 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                    >
                      {timeWindows.map((win) => (
                        <option key={win} value={win}>
                          {win}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="book-notes"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Short Notes on What You Need
                  </label>
                  <textarea
                    id="book-notes"
                    rows={3}
                    value={draft.notes}
                    onChange={(e) => setDraft({...draft, notes: e.target.value})}
                    maxLength={600}
                    placeholder={
                      selectedServiceObj
                        ? applyCity(selectedServiceObj.jobHint, city)
                        : 'Tell us briefly what you need help with.'
                    }
                    className="w-full p-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg resize-none"
                  />
                </div>

                {formError && (
                  <p role="alert" className="text-xs font-medium text-red-700">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={bookingSubmitting}
                  style={{backgroundColor: sample.primaryColor}}
                  className="w-full h-12 text-sm font-semibold text-white rounded-lg hover:opacity-95 disabled:opacity-60 ios-transition ios-press cursor-pointer"
                >
                  {bookingSubmitting ? 'Logging Booking Request...' : 'Submit Booking Request'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 11. BEFORE / AFTER COMPARISON */}
      <section className="bg-slate-50 py-14 sm:py-16 border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div data-reveal className="max-w-2xl mb-9">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
              Manual process vs. structured website &amp; AI intake
            </h2>
          </div>

          <div data-stagger-group className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                topic: 'After-Hours Inquiries',
                before: 'Visitors hit voicemail or a bare contact form with no timeline clarity.',
                after: 'Interactive intake captures service, timing, and contact info cleanly 24/7.',
              },
              {
                topic: 'Qualification & Routing',
                before: 'Staff spend extra calls asking basic neighborhood, size, or urgency details.',
                after: 'Structured forms and AI triage prepare a clear summary before the callback.',
              },
              {
                topic: 'Policy & FAQ Clarity',
                before: 'Customers leave when hours, service areas, or next steps are hard to find.',
                after: 'Grounded FAQs answer policy questions and escalate edge cases to a person.',
              },
            ].map((col) => (
              <div
                key={col.topic}
                data-stagger-item
                className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col gap-4"
              >
                <h3 className="font-display text-base font-bold text-slate-900">{col.topic}</h3>
                <div className="pt-3 border-t border-slate-100">
                  <span className="text-xs font-semibold text-slate-500 block mb-1">Before</span>
                  <p className="text-sm text-slate-600 leading-relaxed">{col.before}</p>
                </div>
                <div className="pt-3 border-t border-slate-100">
                  <span
                    className="text-xs font-semibold block mb-1"
                    style={{color: sample.primaryColor}}
                  >
                    With Structured Automation
                  </span>
                  <p className="text-sm font-medium text-slate-900 leading-relaxed">{col.after}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12. ILLUSTRATIVE CUSTOMER SCENARIOS (CLEARLY LABELED) */}
      <section
        id="reviews"
        className="bg-white py-14 sm:py-16 border-b border-slate-200 scroll-mt-16"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div data-reveal className="mb-9 max-w-2xl">
            <p className="text-xs font-semibold text-slate-500 mb-1.5">
              Illustrative demo examples (not real customer reviews)
            </p>
            <h2
              style={{color: sample.primaryColor}}
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight"
            >
              Example customer journeys in {city}
            </h2>
          </div>

          <div data-stagger-group className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {sample.illustrativeScenarios.map((scenario, index) => (
              <article
                key={index}
                data-stagger-item
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-6 flex flex-col justify-between gap-4"
              >
                <p className="text-sm text-slate-700 leading-relaxed">
                  &ldquo;{applyCity(scenario, city)}&rdquo;
                </p>
                <p className="text-xs font-semibold text-slate-500 pt-3 border-t border-slate-200/80">
                  Illustrative scenario {index + 1} · {city}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 13. SERVICE AREA SECTION */}
      <section className="bg-slate-50 py-14 sm:py-16 border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div
            data-reveal
            className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
          >
            <div className="max-w-xl">
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-4 h-4" style={{color: sample.primaryColor}} />
                <span className="text-xs font-semibold text-slate-600">
                  {applyCity(sample.serviceAreaSummary, city)}
                </span>
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-900 mb-2">
                Serving neighborhoods across {city}
              </h2>
              <p className="text-sm text-slate-600">
                Select an example zone below to prefill your location across the quote and booking
                forms.
              </p>
              {checkedArea && (
                <p className="mt-3 text-xs sm:text-sm font-medium text-slate-900 flex items-center gap-1.5">
                  <Check className="w-4 h-4" style={{color: sample.primaryColor}} />
                  <span>
                    Example coverage selected: {checkedArea} in {city}.
                  </span>
                </p>
              )}
            </div>

            <div className="flex flex-col items-start lg:items-end gap-4">
              <div className="flex flex-wrap gap-2">
                {areas.map((area) => {
                  const active = checkedArea === area;
                  return (
                    <button
                      key={area}
                      type="button"
                      onClick={() => {
                        setCheckedArea(area);
                        setDraft((prev) => ({...prev, area}));
                        setQuoteArea(area);
                      }}
                      style={
                        active
                          ? {borderColor: sample.primaryColor, color: sample.primaryColor}
                          : undefined
                      }
                      className={`px-3.5 py-2 text-xs font-semibold rounded-lg border ios-transition ios-press cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-slate-50'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      {area}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => onOpenChatWithPrompt(`Do you cover ${areas[0]} in ${city}?`)}
                style={{color: sample.primaryColor}}
                className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline ios-transition ios-press cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Ask the AI assistant about service area</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 14. FAQ */}
      <section
        id="faq"
        className="bg-white py-14 sm:py-16 border-b border-slate-200 scroll-mt-16"
      >
        <div className="max-w-[900px] mx-auto px-4 sm:px-6">
          <div data-reveal className="mb-8">
            <p className="text-xs font-semibold text-slate-500 mb-1.5">Common questions</p>
            <h2
              style={{color: sample.primaryColor}}
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight"
            >
              Frequently asked questions
            </h2>
          </div>

          <div
            data-reveal
            className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white overflow-hidden"
          >
            {sample.faqs.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div key={faq.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : index)}
                    className="w-full px-5 sm:px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 ios-transition cursor-pointer"
                  >
                    <span className="font-display text-sm sm:text-base font-semibold text-slate-900">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 ios-transition ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 text-sm text-slate-600 leading-relaxed">
                      {applyCity(faq.answer, city)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 15. DEMO FOOTER & CONTACT BLOCK */}
      <footer id="contact" className="bg-slate-900 text-white py-12 sm:py-14 scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-800">
            <div className="md:col-span-5">
              <p className="font-display text-xl font-bold text-white mb-2">{brandName}</p>
              <p className="text-sm text-slate-300 leading-relaxed mb-4 max-w-sm">
                {applyCity(sample.contactSummary, city)}
              </p>
              <div className="text-xs text-slate-300 space-y-1">
                <p className="font-semibold text-white">Example Hours &amp; Area</p>
                <p>{applyCity(sample.hours, city)}</p>
                <p>{applyCity(sample.contactConfig.addressNote, city)}</p>
              </div>
            </div>

            <div className="md:col-span-4">
              <p className="text-xs font-semibold text-slate-400 mb-3">Example Services</p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-slate-200">
                {sample.services.map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => handleBookService(s.title)}
                      className="hover:text-white text-left cursor-pointer"
                    >
                      {s.title}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3 flex flex-col gap-2.5">
              <p className="text-xs font-semibold text-slate-400 mb-1">Test Demo Flows</p>
              <button
                type="button"
                onClick={() => onNavigate('#book')}
                style={{backgroundColor: sample.primaryColor}}
                className="h-10 px-4 text-sm font-semibold text-white rounded-lg hover:opacity-95 ios-transition ios-press cursor-pointer"
              >
                Try Booking Form
              </button>
              <button
                type="button"
                onClick={() => onNavigate('#quote')}
                className="h-10 px-4 text-sm font-semibold text-white bg-slate-800 border border-slate-700 rounded-lg hover:bg-slate-700 ios-transition ios-press cursor-pointer"
              >
                Try Quote Form
              </button>
              <button
                type="button"
                onClick={onCallDemoClick}
                className="h-10 px-4 text-sm font-semibold text-slate-200 border border-slate-700 rounded-lg hover:bg-slate-800 inline-flex items-center justify-center gap-1.5 ios-transition ios-press cursor-pointer"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Demo Phone: {sample.contactConfig.demoPhone}</span>
              </button>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-400">
            <p>{AGENCY_CONFIG.demoNotice}</p>
            <p className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{AGENCY_CONFIG.builtByLine}</span>
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
