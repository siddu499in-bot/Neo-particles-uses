import { CheckCircle2, Circle, Plus } from 'lucide-react';
import { DECISION_PRIORITIES, RUBRIC_CRITERIA } from '../data/caseContent';
import type {
  CaseStudyState,
  DecisionDraft,
  DesignPriorityId,
  RubricRating,
} from '../types/caseStudy';
import { checkDecisionReadiness } from '../utils/tradeoffModel';

interface DecisionBriefSectionProps {
  state: CaseStudyState;
  onUpdateDecision: (patch: Partial<DecisionDraft>) => void;
  onSetRubricRating: (criterionId: string, rating: RubricRating) => void;
}

const RATING_OPTIONS: Array<{ value: RubricRating; label: string }> = [
  { value: 'not-started', label: 'Not started' },
  { value: 'needs-revision', label: 'Revise' },
  { value: 'met', label: 'Met' },
];

export function DecisionBriefSection({
  state,
  onUpdateDecision,
  onSetRubricRating,
}: DecisionBriefSectionProps) {
  const { decision, rubricRatings } = state;
  const selectedPriority = DECISION_PRIORITIES.find((p) => p.id === decision.priorityId) ?? null;
  const readiness = checkDecisionReadiness(state);
  const autoMetCount = Object.values(readiness).filter(Boolean).length;
  const selfMetCount = RUBRIC_CRITERIA.filter((c) => rubricRatings[c.id] === 'met').length;

  const insertEvidenceSuggestion = (text: string) => {
    if (!decision.evidenceOne.trim()) {
      onUpdateDecision({ evidenceOne: text });
    } else if (!decision.evidenceTwo.trim() && decision.evidenceOne.trim() !== text) {
      onUpdateDecision({ evidenceTwo: text });
    }
  };

  return (
    <section id="decision" className="scroll-mt-20 border-b border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-[1380px] px-6 py-14 lg:px-10 lg:py-16">
        <div className="max-w-3xl">
          <p className="font-mono text-xs font-medium text-blue-700">03. Decision Brief</p>
          <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-900">
            Choose the company&apos;s first design priority
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            <strong className="font-semibold text-slate-900">Student task:</strong> Select a priority and write a short recommendation. Name one likely benefit, one trade-off, and two kinds of evidence the company should collect before wider use.
          </p>
        </div>

        {/* 4 Priority Selector Cards */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DECISION_PRIORITIES.map((priority) => {
            const isSelected = decision.priorityId === priority.id;
            return (
              <button
                key={priority.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onUpdateDecision({ priorityId: priority.id as DesignPriorityId })}
                className={`flex h-full flex-col rounded-lg border p-4 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                  isSelected
                    ? 'border-blue-700 bg-white ring-1 ring-blue-700/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-slate-500 tabular-nums">
                    Priority {priority.number}
                  </span>
                  {isSelected ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Selected
                    </span>
                  ) : (
                    <Circle className="h-3.5 w-3.5 text-slate-300" aria-hidden="true" />
                  )}
                </div>
                <h3 className="mt-2.5 font-serif text-lg font-semibold leading-snug text-slate-900">
                  {priority.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {priority.guidingQuestion}
                </p>
              </button>
            );
          })}
        </div>

        {/* Workspace + Adjacent Self-Check Rubric */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Student Recommendation Form */}
          <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-7">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-serif text-xl font-semibold text-slate-900">
                  Written recommendation
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {selectedPriority
                    ? `Addressing Priority ${selectedPriority.number}: ${selectedPriority.title}`
                    : 'Select one of the four priorities above to frame your recommendation.'}
                </p>
              </div>
              {selectedPriority && (
                <span className="font-mono text-[11px] text-blue-700">Active brief</span>
              )}
            </div>

            {selectedPriority && (
              <div className="mt-4 rounded-md bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
                <p>
                  <strong className="font-semibold text-slate-900">Guiding prompt:</strong>{' '}
                  {selectedPriority.guidingQuestion}
                </p>
                <p className="mt-1 text-slate-600">{selectedPriority.rationaleHint}</p>
              </div>
            )}

            <div className="mt-5 space-y-5">
              <div>
                <label
                  htmlFor="decision-recommendation"
                  className="block text-xs font-semibold text-slate-800"
                >
                  Short recommendation
                </label>
                <textarea
                  id="decision-recommendation"
                  rows={4}
                  value={decision.recommendation}
                  onChange={(e) => onUpdateDecision({ recommendation: e.target.value })}
                  placeholder="Recommend which priority the company should pursue first and justify why it outweighs the other options right now..."
                  className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="decision-benefit"
                    className="block text-xs font-semibold text-slate-800"
                  >
                    One likely benefit
                  </label>
                  <textarea
                    id="decision-benefit"
                    rows={3}
                    value={decision.benefit}
                    onChange={(e) => onUpdateDecision({ benefit: e.target.value })}
                    placeholder="e.g., Lower dose required if more target cells translate mRNA reliably..."
                    className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
                  />
                </div>
                <div>
                  <label
                    htmlFor="decision-tradeoff"
                    className="block text-xs font-semibold text-slate-800"
                  >
                    One key trade-off
                  </label>
                  <textarea
                    id="decision-tradeoff"
                    rows={3}
                    value={decision.tradeOff}
                    onChange={(e) => onUpdateDecision({ tradeOff: e.target.value })}
                    placeholder="e.g., Delays broader thermal stability testing or raises lipid toxicity scrutiny..."
                    className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
                  />
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-800">
                    Two kinds of evidence to collect before wider use
                  </p>
                  {selectedPriority && (
                    <div className="flex flex-wrap items-center gap-2">
                      {selectedPriority.suggestedEvidence.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => insertEvidenceSuggestion(suggestion)}
                          className="inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800 cursor-pointer"
                        >
                          <Plus className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>Use hint</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {selectedPriority && (
                  <p className="mt-1 text-[11px] text-slate-500">
                    Example evidence for this priority: {selectedPriority.suggestedEvidence.join(' · ')}
                  </p>
                )}

                <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="evidence-one"
                      className="block font-mono text-[11px] font-medium text-slate-600"
                    >
                      Evidence 01
                    </label>
                    <input
                      id="evidence-one"
                      type="text"
                      value={decision.evidenceOne}
                      onChange={(e) => onUpdateDecision({ evidenceOne: e.target.value })}
                      placeholder="Specific assay, study, or measurement"
                      className="mt-1 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="evidence-two"
                      className="block font-mono text-[11px] font-medium text-slate-600"
                    >
                      Evidence 02
                    </label>
                    <input
                      id="evidence-two"
                      type="text"
                      value={decision.evidenceTwo}
                      onChange={(e) => onUpdateDecision({ evidenceTwo: e.target.value })}
                      placeholder="Distinct second measurement or test"
                      className="mt-1 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Self-Check Rubric */}
          <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-5">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="font-serif text-xl font-semibold text-slate-900">
                Self-check rubric
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Automatic draft checks paired with your own self-assessment.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-slate-700 tabular-nums">
                <span>
                  Draft checks: <strong className="text-slate-900">{autoMetCount}/5</strong>
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span>
                  Self-rated met: <strong className="text-slate-900">{selfMetCount}/5</strong>
                </span>
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {RUBRIC_CRITERIA.map((criterion) => {
                const isReady = readiness[criterion.id] ?? false;
                const currentRating = rubricRatings[criterion.id] ?? 'not-started';
                return (
                  <div key={criterion.id} className="py-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{criterion.label}</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                          {criterion.description}
                        </p>
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-mono text-[11px] font-medium ${
                          isReady ? 'text-emerald-700' : 'text-slate-500'
                        }`}
                      >
                        {isReady ? (
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Circle className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {isReady ? 'Detected' : 'Pending'}
                      </span>
                    </div>

                    <p className="mt-1.5 text-[11px] text-slate-500">
                      Target: {criterion.metHint}
                    </p>

                    <div
                      role="radiogroup"
                      aria-label={`Self-rating for ${criterion.label}`}
                      className="mt-2.5 grid grid-cols-3 gap-1 rounded-md bg-slate-100 p-1"
                    >
                      {RATING_OPTIONS.map((opt) => {
                        const selected = currentRating === opt.value;
                        const activeStyle =
                          opt.value === 'met'
                            ? 'bg-emerald-700 text-white'
                            : opt.value === 'needs-revision'
                              ? 'bg-amber-600 text-white'
                              : 'bg-white text-slate-900 shadow-xs';
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() => onSetRubricRating(criterion.id, opt.value)}
                            className={`whitespace-nowrap shrink-0 rounded px-2 py-1 text-[11px] font-medium transition-colors duration-150 cursor-pointer ${
                              selected
                                ? activeStyle
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
