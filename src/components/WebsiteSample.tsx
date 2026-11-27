import {useEffect, useState, FormEvent} from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import {applyCity, getCityAreas} from '../data/samples';
import {BookingDraft, SampleConfig} from '../types';
import {HeroVisual} from './HeroVisual';
import {ServiceIcon} from './ServiceIcon';

interface WebsiteSampleProps {
  sample: SampleConfig;
  city: string;
  brandName: string;
  onOpenChatWithPrompt: (prompt?: string) => void;
  onCallDemoClick: () => void;
  bookingTargetRef: React.RefObject<HTMLElement | null>;
}

const TIMING_OPTIONS = [
  'Today',
  'This Week',
  'Flexible',
];

const TIME_WINDOWS = [
  'Morning (8:00 AM - 12:00 PM)',
  'Afternoon (12:00 PM - 4:00 PM)',
  'Late Afternoon (4:00 PM - 6:00 PM)',
];

function getTodayIsoDate(): string {
  const d = new Date();
  return d.toISOString().split('T')[0];
}

export function WebsiteSample({
  sample,
  city,
  brandName,
  onOpenChatWithPrompt,
  onCallDemoClick,
  bookingTargetRef,
}: WebsiteSampleProps) {
  const areas = getCityAreas(city);

  const [selectedSlot, setSelectedSlot] = useState<string>(sample.todaySlots[0] || 'Today, 1:30 PM');

  // Instant Quote Tool state
  const [quoteService, setQuoteService] = useState<string>(sample.services[0]?.title || '');
  const [quoteWhen, setQuoteWhen] = useState<string>(TIMING_OPTIONS[0]);
  const [quoteArea, setQuoteArea] = useState<string>(areas[0] || city);
  const [quoteSubmitted, setQuoteSubmitted] = useState(false);

  // Booking Form state
  const [draft, setDraft] = useState<BookingDraft>({
    service: sample.services[0]?.title || '',
    date: getTodayIsoDate(),
    time: TIME_WINDOWS[0],
    area: areas[0] || city,
    notes: '',
  });
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [formError, setFormError] = useState('');
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  // Service Area interactive check state
  const [checkedArea, setCheckedArea] = useState<string | null>(null);

  // FAQ accordion state
  const [openFaqIndex, setOpenFaqIndex] = useState<number>(0);

  // How It Works image fallback
  const [howImgError, setHowImgError] = useState(false);

  // Reset per-sample state cleanly when switching category or city
  useEffect(() => {
    const firstService = sample.services[0]?.title || '';
    const updatedAreas = getCityAreas(city);
    setSelectedSlot(sample.todaySlots[0] || 'Today, 1:30 PM');
    setQuoteService(firstService);
    setQuoteWhen(TIMING_OPTIONS[0]);
    setQuoteArea(updatedAreas[0] || city);
    setQuoteSubmitted(false);
    setDraft({
      service: firstService,
      date: getTodayIsoDate(),
      time: TIME_WINDOWS[0],
      area: updatedAreas[0] || city,
      notes: '',
    });
    setFormError('');
    setBookingConfirmed(false);
    setCheckedArea(null);
    setOpenFaqIndex(0);
  }, [sample.id, city]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  };

  const handleSelectHeroSlot = (slot: string) => {
    setSelectedSlot(slot);
    const isTomorrow = slot.toLowerCase().includes('tomorrow');
    const targetDate = new Date();
    if (isTomorrow) {
      targetDate.setDate(targetDate.getDate() + 1);
    }
    const mappedWindow = slot.toLowerCase().includes('am')
      ? TIME_WINDOWS[0]
      : slot.toLowerCase().includes('4:') || slot.toLowerCase().includes('5:') || slot.toLowerCase().includes('6:')
      ? TIME_WINDOWS[2]
      : TIME_WINDOWS[1];

    setDraft((prev) => ({
      ...prev,
      date: targetDate.toISOString().split('T')[0],
      time: mappedWindow,
    }));
    setBookingConfirmed(false);
    scrollToSection('book');
  };

  const handleBookService = (serviceTitle: string) => {
    setDraft((prev) => ({...prev, service: serviceTitle}));
    setQuoteService(serviceTitle);
    setBookingConfirmed(false);
    scrollToSection('book');
  };

  const handleQuoteSubmit = (e: FormEvent) => {
    e.preventDefault();
    setQuoteSubmitted(true);
  };

  const handleLockSlotFromQuote = () => {
    const mappedWindow =
      quoteWhen.includes('Morning')
        ? TIME_WINDOWS[0]
        : quoteWhen.includes('Today')
        ? TIME_WINDOWS[1]
        : TIME_WINDOWS[0];

    const targetDate = new Date();
    if (quoteWhen.includes('Tomorrow')) {
      targetDate.setDate(targetDate.getDate() + 1);
    }

    setDraft((prev) => ({
      ...prev,
      service: quoteService,
      date: targetDate.toISOString().split('T')[0],
      time: mappedWindow,
      area: quoteArea,
      notes: prev.notes || `Quote request for ${quoteService} in ${quoteArea} (${quoteWhen}).`,
    }));
    setBookingConfirmed(false);
    scrollToSection('book');
  };

  const handleBookingSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setFormError('Please enter your name so we know who to ask for.');
      return;
    }
    const digits = customerPhone.replace(/\D/g, '');
    if (digits.length < 7) {
      setFormError('Please enter a valid phone number for your text reminder.');
      return;
    }
    setFormError('');
    setBookingConfirmed(true);
  };

  const selectedServiceObj = sample.services.find((s) => s.title === draft.service);

  return (
    <main id="top" className="pb-20 md:pb-0">
      {/* 2. HERO */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left Copy & Instant Slots */}
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-slate-500 mb-3">
                  {sample.category} · {city}
                </p>
                <h1
                  style={{color: sample.primaryColor}}
                  className="font-display text-3xl sm:text-4xl lg:text-[46px] font-bold leading-[1.1] tracking-tight text-balance mb-4"
                >
                  {applyCity(sample.heroHeadline, city)}
                </h1>
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-[54ch] mb-6">
                  {applyCity(sample.heroSubheadline, city)}
                </p>

                <div className="flex flex-wrap items-center gap-3 mb-4">
                  <button
                    type="button"
                    onClick={() => scrollToSection('quote')}
                    style={{backgroundColor: sample.primaryColor}}
                    className="px-5 py-3 text-sm font-semibold text-white rounded-lg hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
                  >
                    Get Instant Quote
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('book')}
                    className="px-5 py-3 text-sm font-semibold text-slate-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Book a Visit
                  </button>
                </div>

                <p className="text-xs sm:text-sm text-slate-500 mb-8">
                  Licensed &amp; insured · Fast response · No waiting on hold
                </p>
              </div>

              {/* Next Available Slot Card */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                    <Clock className="w-4 h-4" style={{color: sample.secondaryColor}} />
                    Next available slot: Today
                  </span>
                  <span className="text-xs text-slate-500">Tap a time to book</span>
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
                        className={`px-3 py-2.5 text-xs font-semibold rounded-lg border text-center transition-colors cursor-pointer whitespace-nowrap ${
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
            <div className="lg:col-span-6 flex">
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

      {/* 3. TRUST BAR */}
      <section className="bg-slate-50 border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {[
              'Licensed & Insured',
              'Fast Turnaround',
              'Clear Next Steps',
              `Serving ${city}`,
            ].map((item) => (
              <div key={item} className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-slate-800">
                <CheckCircle2
                  className="w-4 h-4 shrink-0"
                  style={{color: sample.primaryColor}}
                  aria-hidden="true"
                />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. THE LEAK SECTION (Problem) */}
      <section className="bg-white py-14 sm:py-16 border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-9">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
              Most customers move on in 60 seconds when nobody answers.
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                title: 'Missed Call = Lost Inquiry',
                detail:
                  'When you are busy with a customer, callers rarely leave a voicemail. They call the next listing right away.',
              },
              {
                title: 'Slow Form Reply = Lost Deal',
                detail:
                  'Waiting hours for a callback leaves customers guessing. Instant answers keep them from looking elsewhere.',
              },
              {
                title: 'No Instant Booking = Competitor Wins',
                detail:
                  'People want to pick a time on their phone at night or during lunch without waiting for office hours.',
              },
            ].map((item, idx) => (
              <div
                key={item.title}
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

      {/* 5. SERVICES */}
      <section id="services" className="bg-slate-50 py-14 sm:py-16 border-b border-slate-200 scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-1.5">What we handle</p>
              <h2
                style={{color: sample.primaryColor}}
                className="font-display text-2xl sm:text-3xl font-bold tracking-tight"
              >
                Services in {city}
              </h2>
            </div>
            <p className="text-sm text-slate-600 max-w-md">
              Pick any service below to lock an appointment slot or check availability.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {sample.services.map((service) => (
              <article
                key={service.id}
                className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between hover:border-slate-300 transition-colors"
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
                  <p className="text-sm text-slate-600 leading-relaxed mb-5">
                    {applyCity(service.benefit, city)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleBookService(service.title)}
                  style={{color: sample.primaryColor}}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline cursor-pointer self-start"
                >
                  <span>Book this service</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. HOW IT WORKS - 3 STEPS */}
      <section id="how-it-works" className="bg-white py-14 sm:py-16 border-b border-slate-200 scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold text-slate-500 mb-1.5">Simple process</p>
              <h2
                style={{color: sample.primaryColor}}
                className="font-display text-2xl sm:text-3xl font-bold tracking-tight mb-8"
              >
                How booking works
              </h2>

              <div className="space-y-6">
                {[
                  {
                    step: '01',
                    title: 'Share what you need in 30 seconds',
                    desc: 'Select your service and share a short note on your phone or in the chat.',
                  },
                  {
                    step: '02',
                    title: 'Pick a time or request option that fits',
                    desc: 'Choose an open same-day or upcoming slot without waiting on hold.',
                  },
                  {
                    step: '03',
                    title: 'Get fast confirmation and clear next steps',
                    desc: 'Receive quick confirmation details plus a reminder ahead of your scheduled time.',
                  },
                ].map((item) => (
                  <div key={item.step} className="flex items-start gap-4 pb-6 border-b border-slate-100 last:border-b-0 last:pb-0">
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

            <div className="lg:col-span-6 flex">
              <div className="w-full min-h-[280px] lg:min-h-[380px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                {!howImgError ? (
                  <img
                    src="/src/assets/images/how_it_works_mobile_1795797275496.jpg"
                    alt={`Customer booking ${brandName} on a smartphone`}
                    referrerPolicy="no-referrer"
                    onError={() => setHowImgError(true)}
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-slate-50">
                    <Calendar className="w-10 h-10 text-slate-400 mb-3" />
                    <p className="text-sm font-semibold text-slate-700">3-Tap Mobile Booking</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. INSTANT QUOTE TOOL + 8. BOOKING FORM */}
      <section className="bg-slate-50 py-14 sm:py-16 border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* 7. INSTANT QUOTE TOOL */}
          <div
            id="quote"
            className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 sm:p-7 scroll-mt-20"
          >
            <p className="text-xs font-semibold text-slate-500 mb-1.5">3 quick questions</p>
            <h2
              style={{color: sample.primaryColor}}
              className="font-display text-2xl font-bold tracking-tight mb-2"
            >
              Get Instant Quote
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              Answer three short questions to check availability and lock a quote check.
            </p>

            <form onSubmit={handleQuoteSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="quote-service"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  1. What service do you need?
                </label>
                <select
                  id="quote-service"
                  value={quoteService}
                  onChange={(e) => {
                    setQuoteService(e.target.value);
                    setQuoteSubmitted(false);
                  }}
                  className="w-full h-11 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-2 focus:outline-offset-0"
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
                  htmlFor="quote-when"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  2. When do you need it?
                </label>
                <select
                  id="quote-when"
                  value={quoteWhen}
                  onChange={(e) => {
                    setQuoteWhen(e.target.value);
                    setQuoteSubmitted(false);
                  }}
                  className="w-full h-11 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-2 focus:outline-offset-0"
                >
                  {TIMING_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="quote-area"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  3. Where in {city}?
                </label>
                <select
                  id="quote-area"
                  value={quoteArea}
                  onChange={(e) => {
                    setQuoteArea(e.target.value);
                    setQuoteSubmitted(false);
                  }}
                  className="w-full h-11 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-2 focus:outline-offset-0"
                >
                  {areas.map((area) => (
                    <option key={area} value={area}>
                      {area}
                    </option>
                  ))}
                  <option value={`Other ${city} area`}>Other {city} area</option>
                </select>
              </div>

              <button
                type="submit"
                style={{backgroundColor: sample.secondaryColor}}
                className="w-full h-11 text-sm font-semibold text-white rounded-lg hover:opacity-95 transition-opacity cursor-pointer"
              >
                Check Quote Range
              </button>
            </form>

            {quoteSubmitted && (
              <div
                style={{backgroundColor: sample.accentLightBg}}
                className="mt-5 p-4 rounded-lg border border-slate-200"
              >
                <p className="text-sm font-medium text-slate-900 mb-3">
                  Your personalized quote range will be confirmed after a quick check. Lock in your
                  preferred slot below.
                </p>
                <p className="text-xs text-slate-600 mb-4">
                  Selected: {quoteService} · {quoteWhen} · {quoteArea}
                </p>
                <button
                  type="button"
                  onClick={handleLockSlotFromQuote}
                  style={{backgroundColor: sample.primaryColor}}
                  className="w-full h-10 text-sm font-semibold text-white rounded-lg hover:opacity-95 transition-opacity cursor-pointer"
                >
                  Book My Slot
                </button>
              </div>
            )}
          </div>

          {/* 8. BOOKING FORM */}
          <div
            id="book"
            ref={bookingTargetRef as React.RefObject<HTMLDivElement>}
            className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 sm:p-7 scroll-mt-20"
          >
            <p className="text-xs font-semibold text-slate-500 mb-1.5">Instant scheduling</p>
            <h2
              style={{color: sample.primaryColor}}
              className="font-display text-2xl font-bold tracking-tight mb-2"
            >
              Book a Visit
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              Reserve your slot online. No payment is taken in this demo.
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
                      Booked in demo mode. We will confirm within 15 minutes and send a reminder.
                    </h3>
                    <p className="text-sm text-slate-600">
                      Summary for {customerName} ({customerPhone})
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white rounded-lg border border-slate-200 p-4 text-xs sm:text-sm text-slate-700 mb-5">
                  <div>
                    <span className="text-slate-500 block">Service</span>
                    <span className="font-semibold text-slate-900">{draft.service}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Area</span>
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
                </div>

                <button
                  type="button"
                  onClick={() => setBookingConfirmed(false)}
                  className="px-4 py-2.5 text-sm font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  Book another slot
                </button>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="book-name"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="book-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full h-11 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="book-phone"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Phone Number
                    </label>
                    <input
                      id="book-phone"
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="555-000-0000"
                      className="w-full h-11 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg tabular-nums"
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
                      Neighborhood in {city}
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
                      {TIME_WINDOWS.map((win) => (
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
                    placeholder={
                      selectedServiceObj
                        ? applyCity(selectedServiceObj.jobHint, city)
                        : 'Tell us briefly what you need help with.'
                    }
                    className="w-full p-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg resize-none"
                  />
                </div>

                {formError && (
                  <p role="alert" className="text-xs font-medium text-red-600">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  style={{backgroundColor: sample.primaryColor}}
                  className="w-full h-12 text-sm font-semibold text-white rounded-lg hover:opacity-95 transition-opacity cursor-pointer"
                >
                  Confirm Booking
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 10. BEFORE / AFTER SECTION */}
      <section className="bg-white py-14 sm:py-16 border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-9">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
              What changes with instant booking and an AI workflow
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                topic: 'Missed Calls & Intake',
                before: 'Missed calls go to voicemail and unanswered forms leave buyers waiting.',
                after: 'Instant responses and structured intake capture inquiries 24/7.',
              },
              {
                topic: 'Manual Back-and-Forth',
                before: 'Hours spent playing phone tag over service scope, hours, and coverage.',
                after: 'AI answers routine questions in seconds and routes visitors straight to booking.',
              },
              {
                topic: 'Forgotten Follow-Ups',
                before: 'Forgotten reminders and unconfirmed slots cause avoidable no-shows.',
                after: 'Automated reminders and clear next steps create smoother conversions.',
              },
            ].map((col) => (
              <div
                key={col.topic}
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
                    After
                  </span>
                  <p className="text-sm font-medium text-slate-900 leading-relaxed">{col.after}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. REVIEWS (Generic, no fake names) */}
      <section id="reviews" className="bg-slate-50 py-14 sm:py-16 border-b border-slate-200 scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="mb-9">
            <p className="text-xs font-semibold text-slate-500 mb-1.5">Verified feedback</p>
            <h2
              style={{color: sample.primaryColor}}
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight"
            >
              What local customers say
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {sample.reviews.map((review, index) => (
              <article
                key={index}
                className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between gap-4"
              >
                <p className="text-sm text-slate-700 leading-relaxed">
                  &ldquo;{applyCity(review, city)}&rdquo;
                </p>
                <p className="text-xs font-semibold text-slate-500 pt-3 border-t border-slate-100">
                  Verified customer, {city}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 12. SERVICE AREA */}
      <section className="bg-white py-14 sm:py-16 border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-xl">
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-4 h-4" style={{color: sample.primaryColor}} />
                <span className="text-xs font-semibold text-slate-600">Service Coverage</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-900 mb-2">
                Serving neighborhoods across {city}
              </h2>
              <p className="text-sm text-slate-600">
                Checking a nearby spot around {city}? Ask the AI assistant to check coverage in
                seconds.
              </p>
              {checkedArea && (
                <p className="mt-3 text-xs sm:text-sm font-medium text-slate-900 flex items-center gap-1.5">
                  <Check className="w-4 h-4" style={{color: sample.primaryColor}} />
                  <span>
                    Yes, {checkedArea} in {city} is covered for same-day and next-day visits.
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
                      className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-white'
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
                className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Ask the chat about your area</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 13. FAQ */}
      <section id="faq" className="bg-slate-50 py-14 sm:py-16 border-b border-slate-200 scroll-mt-16">
        <div className="max-w-[900px] mx-auto px-4 sm:px-6">
          <div className="mb-8">
            <p className="text-xs font-semibold text-slate-500 mb-1.5">Common questions</p>
            <h2
              style={{color: sample.primaryColor}}
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight"
            >
              Frequently asked questions
            </h2>
          </div>

          <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white overflow-hidden">
            {sample.faqs.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div key={faq.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : index)}
                    className="w-full px-5 sm:px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <span className="font-display text-sm sm:text-base font-semibold text-slate-900">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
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

      {/* 14. CONTACT / FOOTER */}
      <footer id="contact" className="bg-slate-900 text-white py-12 sm:py-14 scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-800">
            <div className="md:col-span-5">
              <p className="font-display text-xl font-bold text-white mb-2">{brandName}</p>
              <p className="text-sm text-slate-300 leading-relaxed mb-5 max-w-sm">
                {applyCity(sample.contactSummary, city)}
              </p>
              <div className="text-xs text-slate-300 space-y-1">
                <p className="font-semibold text-white">Hours</p>
                <p>Mon to Sat, 8am to 6pm</p>
                <p>AI booking &amp; intake active 24/7</p>
              </div>
            </div>

            <div className="md:col-span-4">
              <p className="text-xs font-semibold text-slate-400 mb-3">Services</p>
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
              <p className="text-xs font-semibold text-slate-400 mb-1">Get Started</p>
              <button
                type="button"
                onClick={() => scrollToSection('book')}
                style={{backgroundColor: sample.primaryColor}}
                className="h-10 px-4 text-sm font-semibold text-white rounded-lg hover:opacity-95 cursor-pointer"
              >
                Book Now
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('quote')}
                className="h-10 px-4 text-sm font-semibold text-white bg-slate-800 border border-slate-700 rounded-lg hover:bg-slate-700 cursor-pointer"
              >
                Get Instant Quote
              </button>
              <button
                type="button"
                onClick={onCallDemoClick}
                className="h-10 px-4 text-sm font-semibold text-slate-200 border border-slate-700 rounded-lg hover:bg-slate-800 inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Demo Call: 555-000-0000</span>
              </button>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-400">
            <p>
              Universal demo sample. Built to show website, booking, and AI agent capability for{' '}
              {sample.category}.
            </p>
            <p className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Demo mode active</span>
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
