import { useState } from 'react';
import { Atom, ChevronRight, Layers } from 'lucide-react';
import { COMPARISON_CASES, COMPARISON_MATRIX_ROWS } from '../data/caseContent';
import type { MatrixFilter } from '../types/caseStudy';

const FILTER_TABS: Array<{ id: MatrixFilter; label: string }> = [
  { id: 'all', label: 'All Dimensions' },
  { id: 'performance', label: 'Performance' },
  { id: 'safety', label: 'Safety & Exposure' },
  { id: 'lifecycle', label: 'Environment & Lifecycle' },
];

export function ComparisonMatrixSection() {
  const [filter, setFilter] = useState<MatrixFilter>('all');
  const [selectedRowId, setSelectedRowId] = useState<string>(COMPARISON_MATRIX_ROWS[0].id);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const visibleRows =
    filter === 'all'
      ? COMPARISON_MATRIX_ROWS
      : COMPARISON_MATRIX_ROWS.filter((row) => row.category === filter);

  const industrialCases = COMPARISON_CASES.filter((c) => c.id !== 'lnp');
  const activeRow =
    visibleRows.find((r) => r.id === selectedRowId) ?? visibleRows[0] ?? null;

  return (
    <section id="compare" className="scroll-mt-20 border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-[1380px] px-6 py-14 lg:px-10 lg:py-16">
        <div className="max-w-3xl">
          <p className="font-mono text-xs font-medium text-blue-700">04. Comparison Cases</p>
          <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-900">
            Weighing medicine against industrial applications
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Nanoscale design introduces similar evaluation questions across sectors—even when exposure routes, operating lifetimes, and disposal pathways differ sharply.
          </p>
        </div>

        {/* Two Comparison Case Feature Cards */}
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {industrialCases.map((item) => {
            const hasError = imgErrors[item.id];
            return (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
              >
                <div className="aspect-[16/9] w-full overflow-hidden border-b border-slate-200 bg-slate-100">
                  {item.imageSrc && !hasError ? (
                    <img
                      src={item.imageSrc}
                      alt={item.imageAlt ?? item.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setImgErrors((prev) => ({ ...prev, [item.id]: true }))
                      }
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-50 to-slate-200/70 p-6 text-center">
                      {item.id === 'catalysis' ? (
                        <Atom className="h-8 w-8 text-blue-700" aria-hidden="true" />
                      ) : (
                        <Layers className="h-8 w-8 text-blue-700" aria-hidden="true" />
                      )}
                      <span className="font-serif text-base font-semibold text-slate-800">
                        {item.title}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col bg-white p-6">
                  <p className="text-xs font-medium text-slate-500">
                    Comparison Case · {item.sector}
                  </p>
                  <h3 className="mt-1.5 font-serif text-xl font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">
                    {item.summary}
                  </p>
                  <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-4 text-xs text-slate-600">
                    {item.keyCheckpoints.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-400" aria-hidden="true" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>

        {/* Side-by-Side Comparison Matrix */}
        <div className="mt-12">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h3 className="font-serif text-2xl font-semibold text-slate-900">
                Side-by-side evaluation matrix
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Filter by evaluation lens or select any row to reveal the seminar discussion question.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter matrix dimensions"
              className="flex flex-wrap items-center gap-1 rounded-md bg-slate-100 p-1"
            >
              {FILTER_TABS.map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(tab.id)}
                    className={`whitespace-nowrap shrink-0 rounded px-3 py-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full min-w-[780px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800">
                  <th className="w-[18%] px-4 py-3.5">Evaluation dimension</th>
                  <th className="w-[27%] px-4 py-3.5">Lipid nanoparticles (Medicine)</th>
                  <th className="w-[27%] px-4 py-3.5">Industrial catalysis</th>
                  <th className="w-[28%] px-4 py-3.5">Advanced coatings &amp; electronics</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white text-sm">
                {visibleRows.map((row) => {
                  const isActive = activeRow?.id === row.id;
                  return (
                    <tr
                      key={row.id}
                      onClick={() => setSelectedRowId(row.id)}
                      className={`cursor-pointer transition-colors duration-150 ${
                        isActive ? 'bg-blue-50/50' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="align-top px-4 py-4">
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-semibold text-slate-900">{row.dimension}</span>
                          <ChevronRight
                            className={`mt-0.5 h-4 w-4 shrink-0 transition-transform duration-150 ${
                              isActive ? 'translate-x-0.5 text-blue-700' : 'text-slate-300'
                            }`}
                            aria-hidden="true"
                          />
                        </div>
                      </td>
                      <td className="align-top px-4 py-4 text-xs leading-relaxed text-slate-700">
                        {row.lnp}
                      </td>
                      <td className="align-top px-4 py-4 text-xs leading-relaxed text-slate-700">
                        {row.catalysis}
                      </td>
                      <td className="align-top px-4 py-4 text-xs leading-relaxed text-slate-700">
                        {row.coatings}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {activeRow && (
            <div className="mt-4 flex flex-col justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center">
              <div>
                <p className="font-mono text-[11px] font-medium text-blue-700">
                  Discussion prompt · {activeRow.dimension}
                </p>
                <p className="mt-1 font-serif text-base font-medium text-slate-900">
                  {activeRow.guidingQuestion}
                </p>
              </div>
              <span className="text-xs text-slate-500 whitespace-nowrap shrink-0">
                {visibleRows.length} of {COMPARISON_MATRIX_ROWS.length} rows shown
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
