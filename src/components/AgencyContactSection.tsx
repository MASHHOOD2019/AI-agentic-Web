import {useState, FormEvent} from 'react';
import {Check, CheckCircle2, Copy, Send} from 'lucide-react';
import {AGENCY_CONFIG} from '../config/siteConfig';

const CAPABILITY_OPTIONS = [
  'Custom business website',
  'AI customer support chatbot',
  'Booking & quotation workflow',
  'Lead capture system',
  'Operations / audit dashboard',
  'Website QA & improvement',
] as const;

export function AgencyContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [businessType, setBusinessType] = useState('');
  const [selectedCapabilities, setSelectedCapabilities] = useState<string[]>([
    'Custom business website',
    'Booking & quotation workflow',
  ]);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [referenceId, setReferenceId] = useState('');
  const [storageInfo, setStorageInfo] = useState('');
  const [copiedBrief, setCopiedBrief] = useState(false);

  const toggleCapability = (cap: string) => {
    setSubmitted(false);
    setSelectedCapabilities((prev) =>
      prev.includes(cap) ? prev.filter((item) => item !== cap) : [...prev, cap]
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanBiz = businessType.trim();
    const cleanNotes = notes.trim();

    if (cleanName.length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address so we can follow up.');
      return;
    }
    if (cleanBiz.length < 2) {
      setError('Please share your business name or industry.');
      return;
    }
    if (selectedCapabilities.length === 0) {
      setError('Select at least one capability you are interested in.');
      return;
    }
    if (cleanNotes.length < 10) {
      setError('Please write a short note (at least 10 characters) about your goals.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      const response = await fetch('/api/submissions', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          type: 'inquiry',
          name: cleanName,
          email: cleanEmail,
          businessType: cleanBiz,
          capabilities: selectedCapabilities,
          notes: cleanNotes,
        }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        referenceId?: string;
        storageBackend?: string;
        webhookSent?: boolean;
        message?: string;
      };

      if (!response.ok || !data.ok) {
        setError(data.message || 'Unable to log project inquiry right now.');
        return;
      }

      setReferenceId(data.referenceId || '');
      setStorageInfo(
        data.webhookSent
          ? 'Logged on server and forwarded via configured webhook.'
          : `Logged on server (${data.storageBackend || 'backend store'}). You can also copy the brief below.`
      );
      setSubmitted(true);
    } catch {
      setError('Network error while submitting your inquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const inquiryBrief = [
    `Project Inquiry for ${AGENCY_CONFIG.brandName}`,
    ...(referenceId ? [`Reference ID: ${referenceId}`] : []),
    `Name: ${name.trim()}`,
    `Email: ${email.trim()}`,
    `Business / Industry: ${businessType.trim()}`,
    `Requested Capabilities: ${selectedCapabilities.join(', ')}`,
    `Project Notes: ${notes.trim()}`,
  ].join('\n');

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(inquiryBrief);
      setCopiedBrief(true);
      setTimeout(() => setCopiedBrief(false), 2000);
    } catch {
      setCopiedBrief(false);
    }
  };

  return (
    <>
      <section
        id="agency-contact"
        className="bg-slate-50 py-14 sm:py-16 border-t border-slate-200 scroll-mt-16"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-semibold text-slate-500">Custom Client Builds</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
                Want a custom website, AI support agent, or workflow built for your business?
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Every demo above can be customized around your real services, brand colors, hours,
                booking rules, and customer FAQs.
              </p>

              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-2.5 text-sm text-slate-700">
                <p className="font-semibold text-slate-900">What a custom build includes</p>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Structured configuration for your services and policies, validated booking and
                  quotation flows, server-secured AI chat integration, and clean mobile-first deployment.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
              {submitted ? (
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-display text-xl font-bold text-slate-900">
                        Project Inquiry Logged {referenceId ? `(${referenceId})` : ''}
                      </h3>
                      <p className="text-sm text-slate-600 mt-1">
                        {storageInfo ||
                          'Your inquiry has been validated and logged. Copy the brief below if you would like a local copy for your records.'}
                      </p>
                    </div>
                  </div>

                  <pre className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-xs font-mono text-slate-800 whitespace-pre-wrap leading-relaxed">
                    {inquiryBrief}
                  </pre>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleCopyBrief}
                      className="h-10 px-4 rounded-lg bg-slate-900 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 hover:bg-slate-800 ios-transition ios-press cursor-pointer"
                    >
                      {copiedBrief ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      <span>{copiedBrief ? 'Brief Copied' : 'Copy Project Brief'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="h-10 px-4 rounded-lg bg-white border border-slate-300 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50 ios-transition ios-press cursor-pointer"
                    >
                      Edit Inquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Start a Custom Build Request
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="agency-name"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Your Name
                      </label>
                      <input
                        id="agency-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Full name"
                        maxLength={80}
                        className="w-full h-11 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="agency-email"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Work Email
                      </label>
                      <input
                        id="agency-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                        maxLength={120}
                        className="w-full h-11 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="agency-business"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Business Name or Category
                    </label>
                    <input
                      id="agency-business"
                      type="text"
                      value={businessType}
                      onChange={(e) => setBusinessType(e.target.value)}
                      placeholder="Example: Neighborhood dental clinic, HVAC team, or e-commerce store"
                      maxLength={100}
                      className="w-full h-11 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg"
                    />
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-slate-700 mb-2">
                      What do you need built?
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {CAPABILITY_OPTIONS.map((cap) => {
                        const checked = selectedCapabilities.includes(cap);
                        return (
                          <label
                            key={cap}
                            className={`px-3 py-2.5 rounded-lg border text-xs font-medium flex items-center gap-2 cursor-pointer ios-transition ${
                              checked
                                ? 'bg-slate-900 text-white border-slate-900'
                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleCapability(cap)}
                              className="sr-only"
                            />
                            <Check
                              className={`w-3.5 h-3.5 shrink-0 ${
                                checked ? 'opacity-100' : 'opacity-25'
                              }`}
                            />
                            <span>{cap}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="agency-notes"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Project Goals &amp; Timeline
                    </label>
                    <textarea
                      id="agency-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      maxLength={800}
                      placeholder="Describe the website, booking flow, or AI support problems you want solved."
                      className="w-full p-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg resize-none"
                    />
                  </div>

                  {error && (
                    <p role="alert" className="text-xs font-medium text-red-700">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full h-11 rounded-lg bg-slate-900 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-slate-800 disabled:opacity-60 ios-transition ios-press cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? 'Submitting Inquiry...' : 'Submit Custom Build Request'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-slate-950 text-slate-300 py-8 border-t border-slate-800 pb-24 md:pb-8">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
          <div>
            <p className="font-display text-sm font-bold text-white tracking-tight">
              {AGENCY_CONFIG.brandName}
            </p>
            <p className="text-slate-400 mt-0.5">{AGENCY_CONFIG.positioning}</p>
          </div>
          <p className="text-slate-400">{AGENCY_CONFIG.builtByLine}</p>
        </div>
      </footer>
    </>
  );
}
