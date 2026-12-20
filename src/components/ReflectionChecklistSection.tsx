import { useState } from 'react';
import { Check, Printer, RotateCcw } from 'lucide-react';
import { EVIDENCE_PILLARS } from '../data/caseContent';
import type { CaseStudyState, PillarId } from '../types/caseStudy';

interface ReflectionChecklistSectionProps {
  state: CaseStudyState;
  onToggleEvidence: (evidenceId: string) => void;
  onUpdatePillarNote: (pillarId: PillarId, note: string) => void;
  onUpdateReflection: (text: string) => void;
  onPrintOpen: () => void;
  onResetWorkspace: () => void;
}

export function ReflectionChecklistSection({
  state,
  onToggleEvidence,
  onUpdatePillarNote,
  onUpdateReflection,
  onPrintOpen,
  onResetWorkspace,
}: ReflectionChecklistSectionProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const totalItems = EVIDENCE_PILLARS.reduce((sum, p) => sum + p.items.length, 0);
  const checkedCount = state.checkedEvidenceIds.length;

  return (
    <section id="reflection" className="scroll-mt-20 bg-slate-50">
      <div className="mx-auto max-w-[1380px] px-6 py-14 lg:px-10 lg:py-16">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-medium text-blue-700">
              05. Adoption Checklist &amp; Closing Reflection
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-900">
              Evidence required before deployment at scale
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Check the evidence standards you would require across all five pillars, then synthesize your final position in the closing reflection.
            </p>
          </div>
          <div className="font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap shrink-0">
            Selected: <strong className="text-slate-900">{checkedCount}</strong> of {totalItems} checks
          </div>
        </div>

        {/* 5-Pillar Evidence Checklist */}
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {EVIDENCE_PILLARS.map((pillar) => {
            const pillarChecked = pillar.items.filter((i) =>
              state.checkedEvidenceIds.includes(i.id)
            ).length;
            return (
              <div
                key={pillar.id}
                className="flex flex-col rounded-lg border border-slate-200 bg-white p-5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-serif text-lg font-semibold text-slate-900">
                    {pillar.title}
                  </h3>
                  <span className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0">
                    {pillarChecked}/{pillar.items.length}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  {pillar.question}
                </p>

                <ul className="mt-4 flex-1 space-y-2.5 border-t border-slate-100 pt-3.5">
                  {pillar.items.map((item) => {
                    const checked = state.checkedEvidenceIds.includes(item.id);
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={checked}
                          onClick={() => onToggleEvidence(item.id)}
                          className="group flex w-full items-start gap-2.5 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                        >
                          <span
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors duration-150 ${
                              checked
                                ? 'border-blue-700 bg-blue-700 text-white'
                                : 'border-slate-300 bg-white group-hover:border-blue-600'
                            }`}
                          >
                            {checked && <Check className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />}
                          </span>
                          <span
                            className={`text-xs leading-relaxed transition-colors ${
                              checked ? 'text-slate-900 font-medium' : 'text-slate-700'
                            }`}
                          >
                            {item.label}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-4 border-t border-slate-100 pt-3">
                  <label
                    htmlFor={`note-${pillar.id}`}
                    className="sr-only"
                  >
                    Optional note for {pillar.title}
                  </label>
                  <input
                    id={`note-${pillar.id}`}
                    type="text"
                    value={state.pillarNotes[pillar.id]}
                    onChange={(e) => onUpdatePillarNote(pillar.id, e.target.value)}
                    placeholder="Optional note or example threshold..."
                    className="w-full rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-700/15"
                  />
                </div>
              </div>
            );
          })}

          {/* Closing Reflection Card (fills 6th slot cleanly on lg grid) */}
          <div className="flex flex-col rounded-lg border border-slate-200 bg-white p-5 md:col-span-2 lg:col-span-1">
            <h3 className="font-serif text-lg font-semibold text-slate-900">
              Closing reflection
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              What evidence would you require before a nanoparticle-enabled product is adopted at scale? Consider performance, human exposure, environmental fate, manufacturing consistency, and the full product lifecycle.
            </p>
            <label htmlFor="closing-reflection-textarea" className="sr-only">
              Closing reflection response
            </label>
            <textarea
              id="closing-reflection-textarea"
              rows={7}
              value={state.closingReflection}
              onChange={(e) => onUpdateReflection(e.target.value)}
              placeholder="Write a concise closing stance explaining your minimum evidence threshold before adoption at scale..."
              className="mt-4 flex-1 w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
            />
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
              <span>Auto-saved to browser storage</span>
              <span className="font-mono tabular-nums">
                {state.closingReflection.trim()
                  ? state.closingReflection.trim().split(/\s+/).length
                  : 0}{' '}
                words
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Actions Strip */}
        <div className="mt-10 flex flex-col justify-between gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-center">
          <div className="text-xs text-slate-600">
            Ready to share or submit? Preview your complete academic case brief, copy it as Markdown, or print to PDF.
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Workspace</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 rounded-md border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs">
                <span className="font-medium text-rose-800">Clear saved answers?</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetWorkspace();
                    setConfirmReset(false);
                  }}
                  className="rounded bg-rose-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-800 cursor-pointer whitespace-nowrap"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded px-2 py-1 text-xs font-medium text-slate-700 hover:bg-white cursor-pointer whitespace-nowrap"
                >
                  Cancel
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onPrintOpen}
              className="inline-flex items-center gap-2 rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>Preview &amp; Print Summary</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
