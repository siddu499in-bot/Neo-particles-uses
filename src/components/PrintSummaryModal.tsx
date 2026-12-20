import { useEffect, useState } from 'react';
import { Check, Copy, Printer, X } from 'lucide-react';
import {
  DECISION_PRIORITIES,
  EVIDENCE_PILLARS,
  ROUTE_OPTIONS,
  RUBRIC_CRITERIA,
} from '../data/caseContent';
import type { CaseStudyState, StudentProfile } from '../types/caseStudy';
import { buildMarkdownSummary, evaluateLnpTradeOffs } from '../utils/tradeoffModel';

interface PrintSummaryModalProps {
  isOpen: boolean;
  state: CaseStudyState;
  onClose: () => void;
  onUpdateProfile: (patch: Partial<StudentProfile>) => void;
}

export function PrintSummaryModal({
  isOpen,
  state,
  onClose,
  onUpdateProfile,
}: PrintSummaryModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const priority = DECISION_PRIORITIES.find((p) => p.id === state.decision.priorityId);
  const route = ROUTE_OPTIONS.find((r) => r.id === state.explorer.route);
  const evaluation = evaluateLnpTradeOffs(state.explorer);
  const totalEvidence = EVIDENCE_PILLARS.reduce((sum, p) => sum + p.items.length, 0);

  const handleCopyMarkdown = async () => {
    const md = buildMarkdownSummary(state);
    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard API fallback
      const textarea = document.createElement('textarea');
      textarea.value = md;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="print-sheet fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="print-summary-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="print-sheet my-4 w-full max-w-4xl rounded-lg border border-slate-200 bg-white shadow-xl">
        {/* Modal Toolbar (hidden when printing) */}
        <div className="no-print sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 rounded-t-lg border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <h2 id="print-summary-title" className="font-serif text-lg font-semibold text-slate-900">
              Printable Case Summary
            </h2>
            <p className="text-xs text-slate-500">
              Add optional student details below, copy Markdown, or print to PDF.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                  <span className="text-emerald-700">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy Markdown</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close summary preview"
              className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Optional Student Header Inputs (hidden when printing) */}
        <div className="no-print grid grid-cols-1 gap-3 border-b border-slate-200 bg-slate-50 px-6 py-4 sm:grid-cols-3">
          <div>
            <label htmlFor="profile-name" className="block text-[11px] font-semibold text-slate-700">
              Student name (optional)
            </label>
            <input
              id="profile-name"
              type="text"
              value={state.profile.name}
              onChange={(e) => onUpdateProfile({ name: e.target.value })}
              placeholder="e.g., Jordan Patel"
              className="mt-1 w-full rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-700 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="profile-course" className="block text-[11px] font-semibold text-slate-700">
              Course / section (optional)
            </label>
            <input
              id="profile-course"
              type="text"
              value={state.profile.course}
              onChange={(e) => onUpdateProfile({ course: e.target.value })}
              placeholder="e.g., BIOE 310 · Seminar B"
              className="mt-1 w-full rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-700 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="profile-date" className="block text-[11px] font-semibold text-slate-700">
              Date
            </label>
            <input
              id="profile-date"
              type="date"
              value={state.profile.date}
              onChange={(e) => onUpdateProfile({ date: e.target.value })}
              className="mt-1 w-full rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-700 focus:outline-none"
            />
          </div>
        </div>

        {/* Formatted Academic Briefing Document */}
        <div className="space-y-7 p-6 sm:p-8">
          <div className="border-b border-slate-300 pb-5">
            <p className="font-mono text-[11px] font-medium text-slate-500">
              Nanoscale Lab Brief · Student Case Submission
            </p>
            <h1 className="mt-1.5 font-serif text-2xl font-semibold text-slate-900">
              Nanoparticles: from lab design to human use
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
              <span>
                <strong className="text-slate-800">Student:</strong>{' '}
                {state.profile.name.trim() || '—'}
              </span>
              <span>
                <strong className="text-slate-800">Course:</strong>{' '}
                {state.profile.course.trim() || '—'}
              </span>
              <span>
                <strong className="text-slate-800">Date:</strong>{' '}
                {state.profile.date || '—'}
              </span>
            </div>
          </div>

          {/* 1. Explorer Snapshot */}
          <div className="print-break-avoid">
            <h3 className="font-serif text-base font-semibold text-slate-900">
              1. LNP Explorer Snapshot
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Illustrative conceptual model parameters tested during the lesson.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3 rounded-md border border-slate-200 bg-slate-50 p-3.5 text-xs sm:grid-cols-5">
              <div>
                <span className="block text-slate-500">Diameter</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {state.explorer.diameterNm} nm
                </span>
              </div>
              <div>
                <span className="block text-slate-500">PEG density</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {state.explorer.pegMolPercent.toFixed(1)} mol%
                </span>
              </div>
              <div>
                <span className="block text-slate-500">Storage temp</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {state.explorer.storageTempC > 0
                    ? `+${state.explorer.storageTempC}`
                    : state.explorer.storageTempC}{' '}
                  °C
                </span>
              </div>
              <div>
                <span className="block text-slate-500">Ionizable ratio</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {state.explorer.ionizableRatio}%
                </span>
              </div>
              <div>
                <span className="block text-slate-500">Route</span>
                <span className="font-semibold text-slate-900">
                  {route?.label ?? state.explorer.route}
                </span>
              </div>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
              {evaluation.primaryTradeOff}
            </p>
          </div>

          {/* 2. Decision Brief */}
          <div className="print-break-avoid border-t border-slate-200 pt-5">
            <h3 className="font-serif text-base font-semibold text-slate-900">
              2. Decision Brief Recommendation
            </h3>
            <p className="mt-1.5 text-xs text-slate-700">
              <strong className="text-slate-900">Selected priority:</strong>{' '}
              {priority ? `${priority.number}. ${priority.title}` : 'Not selected yet'}
            </p>
            {priority && (
              <p className="mt-1 text-xs italic text-slate-600">{priority.guidingQuestion}</p>
            )}
            <div className="mt-3 rounded-md border border-slate-200 p-3.5 text-sm leading-relaxed text-slate-800 whitespace-pre-wrap">
              {state.decision.recommendation.trim() || 'No recommendation entered yet.'}
            </div>
            <div className="mt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
              <div className="rounded-md bg-slate-50 p-3">
                <strong className="block text-slate-900">Likely benefit</strong>
                <p className="mt-1 text-slate-700">
                  {state.decision.benefit.trim() || 'Not specified yet.'}
                </p>
              </div>
              <div className="rounded-md bg-slate-50 p-3">
                <strong className="block text-slate-900">Key trade-off</strong>
                <p className="mt-1 text-slate-700">
                  {state.decision.tradeOff.trim() || 'Not specified yet.'}
                </p>
              </div>
              <div className="rounded-md bg-slate-50 p-3">
                <strong className="block text-slate-900">Evidence 1</strong>
                <p className="mt-1 text-slate-700">
                  {state.decision.evidenceOne.trim() || 'Not specified yet.'}
                </p>
              </div>
              <div className="rounded-md bg-slate-50 p-3">
                <strong className="block text-slate-900">Evidence 2</strong>
                <p className="mt-1 text-slate-700">
                  {state.decision.evidenceTwo.trim() || 'Not specified yet.'}
                </p>
              </div>
            </div>
          </div>

          {/* 3. Self-Check Rubric */}
          <div className="print-break-avoid border-t border-slate-200 pt-5">
            <h3 className="font-serif text-base font-semibold text-slate-900">
              3. Self-Check Rubric Ratings
            </h3>
            <table className="mt-2.5 w-full border-collapse text-xs">
              <tbody>
                {RUBRIC_CRITERIA.map((criterion) => {
                  const rating = state.rubricRatings[criterion.id] ?? 'not-started';
                  const label =
                    rating === 'met'
                      ? 'Met'
                      : rating === 'needs-revision'
                        ? 'Needs revision'
                        : 'Not started';
                  return (
                    <tr key={criterion.id} className="border-b border-slate-100">
                      <td className="py-2 pr-4 font-medium text-slate-900">{criterion.label}</td>
                      <td className="py-2 pr-4 text-slate-600">{criterion.description}</td>
                      <td className="py-2 text-right font-mono text-[11px] font-medium text-slate-800 whitespace-nowrap">
                        {label}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* 4. Pre-Adoption Evidence Checklist */}
          <div className="print-break-avoid border-t border-slate-200 pt-5">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-serif text-base font-semibold text-slate-900">
                4. Pre-Adoption Evidence Checklist
              </h3>
              <span className="font-mono text-xs text-slate-600 tabular-nums">
                {state.checkedEvidenceIds.length} of {totalEvidence} selected
              </span>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {EVIDENCE_PILLARS.map((pillar) => {
                const selected = pillar.items.filter((i) =>
                  state.checkedEvidenceIds.includes(i.id)
                );
                const note = state.pillarNotes[pillar.id]?.trim();
                return (
                  <div key={pillar.id} className="rounded-md border border-slate-200 p-3 text-xs">
                    <div className="flex items-baseline justify-between">
                      <strong className="text-slate-900">{pillar.title}</strong>
                      <span className="font-mono text-[10px] text-slate-500">
                        {selected.length}/{pillar.items.length}
                      </span>
                    </div>
                    {selected.length > 0 ? (
                      <ul className="mt-1.5 space-y-1 text-slate-700">
                        {selected.map((item) => (
                          <li key={item.id}>• {item.label}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-1.5 text-slate-400">No items selected.</p>
                    )}
                    {note && (
                      <p className="mt-2 border-t border-slate-100 pt-1.5 text-slate-600 italic">
                        Note: {note}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 5. Closing Reflection */}
          <div className="print-break-avoid border-t border-slate-200 pt-5">
            <h3 className="font-serif text-base font-semibold text-slate-900">
              5. Closing Reflection
            </h3>
            <p className="mt-1 text-xs italic text-slate-600">
              What evidence would you require before a nanoparticle-enabled product is adopted at scale?
            </p>
            <div className="mt-2.5 rounded-md border border-slate-200 p-3.5 text-sm leading-relaxed text-slate-800 whitespace-pre-wrap">
              {state.closingReflection.trim() || 'No closing reflection entered yet.'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
