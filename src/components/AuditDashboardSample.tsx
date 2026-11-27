import {useMemo, useState} from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Code2,
  Info,
  MessageSquare,
  Phone,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {applyCity} from '../data/samples';
import {AuditFinding, FindingSeverity, SampleConfig} from '../types';
import {AgenticAutomationsSection} from './AgenticAutomationsSection';

interface AuditDashboardSampleProps {
  sample: SampleConfig;
  city: string;
  brandName: string;
  onExplainFinding: (finding: AuditFinding) => void;
  onOpenChatWithPrompt: (prompt?: string) => void;
  onCallDemoClick: () => void;
}

type FilterOption = 'All' | FindingSeverity;

export function AuditDashboardSample({
  sample,
  city,
  brandName,
  onExplainFinding,
  onOpenChatWithPrompt,
  onCallDemoClick,
}: AuditDashboardSampleProps) {
  const [severityFilter, setSeverityFilter] = useState<FilterOption>('All');
  const [checkFilter, setCheckFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const allFindings = sample.findings || [];

  const counts = useMemo(() => {
    return {
      All: allFindings.length,
      High: allFindings.filter((f) => f.severity === 'High').length,
      Medium: allFindings.filter((f) => f.severity === 'Medium').length,
      Low: allFindings.filter((f) => f.severity === 'Low').length,
    };
  }, [allFindings]);

  const filteredFindings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allFindings.filter((item) => {
      const matchesSeverity = severityFilter === 'All' || item.severity === severityFilter;
      if (!matchesSeverity) return false;
      const matchesCheck = checkFilter === 'All' || item.category === checkFilter;
      if (!matchesCheck) return false;
      if (!q) return true;
      const haystack = [
        item.id,
        item.category,
        item.whatIsWrong,
        applyCity(item.whereItIs, city),
        item.whyItMatters,
        item.howToFix,
        item.preventionNote,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [allFindings, severityFilter, checkFilter, searchQuery, city]);

  const renderSeverityLabel = (severity: FindingSeverity) => {
    if (severity === 'High') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 px-2.5 py-1 rounded-md whitespace-nowrap">
          <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
          <span>High</span>
        </span>
      );
    }
    if (severity === 'Medium') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-md whitespace-nowrap">
          <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Medium</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-md whitespace-nowrap">
        <Info className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Low</span>
      </span>
    );
  };

  return (
    <main id="top" className="bg-slate-50 min-h-screen pb-20 md:pb-0">
      {/* OVERVIEW HEADER */}
      <section id="overview" className="bg-white border-b border-slate-200 scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 sm:py-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div className="max-w-2xl">
              <p data-hero-enter className="text-xs font-semibold text-slate-500 mb-2">
                {sample.category} · {city} · Agentic AI Audit
              </p>
              <h1
                data-hero-enter
                style={{color: sample.primaryColor}}
                className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance mb-3"
              >
                {applyCity(sample.heroHeadline, city)}
              </h1>
              <p data-hero-enter className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {applyCity(sample.heroSubheadline, city)}
              </p>
            </div>
            <div data-hero-enter className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onOpenChatWithPrompt('Which high severity item should we fix first?')}
                style={{backgroundColor: sample.primaryColor}}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white rounded-lg hover:opacity-95 ios-transition ios-press cursor-pointer whitespace-nowrap"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Ask AI Priority Summary</span>
              </button>
            </div>
          </div>

          {/* Summary Strip (real counts from visible items only) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
              <span className="text-xs font-medium text-slate-500 block mb-1">Audited Items</span>
              <span className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
                {counts.All}
              </span>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
              <span className="text-xs font-medium text-red-700 block mb-1">High Severity</span>
              <span className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
                {counts.High}
              </span>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
              <span className="text-xs font-medium text-amber-800 block mb-1">Medium Severity</span>
              <span className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
                {counts.Medium}
              </span>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
              <span className="text-xs font-medium text-slate-600 block mb-1">Low Severity</span>
              <span className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
                {counts.Low}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* FINDINGS WORKSPACE */}
      <section id="findings" className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 scroll-mt-16">
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          {/* Toolbar: Filter + Search */}
          <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white">
            <div
              role="group"
              aria-label="Filter findings by severity"
              className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start"
            >
              {(['All', 'High', 'Medium', 'Low'] as FilterOption[]).map((level) => {
                const active = severityFilter === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setSeverityFilter(level)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {level} ({counts[level]})
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-80">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search findings, SKU, or location..."
                aria-label="Search audit findings"
                className="w-full h-10 pl-9 pr-3 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-2 focus:outline-offset-0"
              />
            </div>
          </div>

          {/* 6 Category Audit Checks Filter Bar */}
          {sample.auditChecks && sample.auditChecks.length > 0 && (
            <div className="px-4 sm:px-5 py-3 border-b border-slate-200 bg-slate-50/80 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setCheckFilter('All')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md border cursor-pointer transition-colors whitespace-nowrap ${
                  checkFilter === 'All'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                }`}
              >
                All Checks
              </button>
              {sample.auditChecks.map((checkName) => {
                const active = checkFilter === checkName;
                return (
                  <button
                    key={checkName}
                    type="button"
                    onClick={() => setCheckFilter(active ? 'All' : checkName)}
                    style={
                      active
                        ? {backgroundColor: sample.primaryColor, borderColor: sample.primaryColor}
                        : undefined
                    }
                    className={`px-2.5 py-1 text-xs font-medium rounded-md border cursor-pointer transition-colors whitespace-nowrap ${
                      active
                        ? 'text-white'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {checkName}
                  </button>
                );
              })}
            </div>
          )}

          {/* Findings List */}
          {filteredFindings.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-display text-base font-semibold text-slate-900 mb-1">
                No findings match your current filter
              </p>
              <p className="text-sm text-slate-500 mb-4">
                Clear the search keyword or switch back to All severities.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSeverityFilter('All');
                  setCheckFilter('All');
                  setSearchQuery('');
                }}
                className="px-4 py-2 text-xs font-semibold text-slate-800 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {filteredFindings.map((finding) => (
                <article key={finding.id} className="p-5 sm:p-6 hover:bg-slate-50/60 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {renderSeverityLabel(finding.severity)}
                      <span className="font-mono text-xs text-slate-500">{finding.id}</span>
                      <span className="text-xs text-slate-400" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-xs font-semibold text-slate-700">{finding.category}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onExplainFinding(finding)}
                      style={{color: sample.primaryColor}}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-slate-400 transition-colors cursor-pointer self-start whitespace-nowrap shrink-0"
                    >
                      <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Ask AI to explain</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-xs font-semibold text-slate-500 block mb-1">
                        What is wrong
                      </span>
                      <p className="font-medium text-slate-900 leading-relaxed">
                        {applyCity(finding.whatIsWrong, city)}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-slate-500 block mb-1">
                        Where it is
                      </span>
                      <p className="text-slate-700 leading-relaxed font-mono text-xs sm:text-sm">
                        {applyCity(finding.whereItIs, city)}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-slate-500 block mb-1">
                        Why it matters
                      </span>
                      <p className="text-slate-600 leading-relaxed">
                        {applyCity(finding.whyItMatters, city)}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-slate-500 block mb-1">
                        How to fix it
                      </span>
                      <p className="text-slate-800 leading-relaxed">
                        {applyCity(finding.howToFix, city)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-600">
                    <div>
                      <span className="font-semibold text-slate-900 block mb-0.5">
                        Automated Agent Action
                      </span>
                      <span>{applyCity(finding.agentAction, city)}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-900 block mb-0.5">
                        How AI workflow prevents it
                      </span>
                      <span>{applyCity(finding.preventionNote, city)}</span>
                    </div>
                  </div>

                  {finding.codeSnippet && (
                    <div className="mt-4 rounded-lg bg-slate-900 text-slate-100 p-4 overflow-x-auto">
                      <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-2">
                        <Code2 className="w-3.5 h-3.5" />
                        <span>Suggested fix snippet</span>
                      </div>
                      <pre className="font-mono text-xs leading-relaxed whitespace-pre">
                        {finding.codeSnippet}
                      </pre>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* AGENTIC AI AUTOMATIONS WORKFLOW */}
      <AgenticAutomationsSection
        sample={sample}
        city={city}
        onOpenChatWithPrompt={onOpenChatWithPrompt}
      />

      {/* SECONDARY OPERATIONAL PRIORITY PANEL */}
      {sample.secondaryRows && (
        <section id="priorities" className="max-w-[1200px] mx-auto px-4 sm:px-6 pb-14 scroll-mt-16">
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {sample.secondaryRows.title}
              </h2>
              <span className="text-xs text-slate-500">{sample.auditSections?.join(' · ')}</span>
            </div>
            <div className="divide-y divide-slate-200">
              {sample.secondaryRows.rows.map((row) => (
                <div
                  key={row.label}
                  className="px-5 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {applyCity(row.label, city)}
                    </p>
                    <p className="text-xs text-slate-600">{applyCity(row.detail, city)}</p>
                  </div>
                  <div className="shrink-0">
                    {row.status === 'On Track' ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>On Track</span>
                      </span>
                    ) : row.status === 'Delayed' ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 px-2.5 py-1 rounded-md">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Delayed</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-md">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Needs Attention</span>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CONTACT / FOOTER */}
      <footer id="contact" className="bg-slate-900 text-white py-12 scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-slate-800">
            <div>
              <p className="font-display text-xl font-bold mb-1">{brandName}</p>
              <p className="text-sm text-slate-300 max-w-md">
                {applyCity(sample.contactSummary, city)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onOpenChatWithPrompt('Walk me through the top fix for this week.')}
                style={{backgroundColor: sample.primaryColor}}
                className="h-10 px-4 text-sm font-semibold text-white rounded-lg hover:opacity-95 cursor-pointer"
              >
                Ask AI Assistant
              </button>
              <button
                type="button"
                onClick={onCallDemoClick}
                className="h-10 px-4 text-sm font-semibold text-slate-200 border border-slate-700 rounded-lg hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Demo Call: 555-000-0000</span>
              </button>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-400">
            <p>
              Universal demo sample. Built to show website design, AI automations, and agentic
              workflows for {sample.category}.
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
