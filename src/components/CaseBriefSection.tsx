import { useState } from 'react';
import { ArrowDownRight, Layers } from 'lucide-react';
import {
  HERO_IMAGE_SRC,
  LNP_BENEFITS,
  LNP_QUESTIONS,
  MECHANISM_STAGES,
} from '../data/caseContent';

interface CaseBriefSectionProps {
  mechanismStage: 1 | 2 | 3;
  onSelectStage: (stage: 1 | 2 | 3) => void;
  lastSavedAt: string | null;
}

function MechanismDiagram({ stage }: { stage: 1 | 2 | 3 }) {
  return (
    <svg
      viewBox="0 0 640 210"
      className="h-auto w-full"
      role="img"
      aria-label={`Lipid nanoparticle delivery stage ${stage}: ${MECHANISM_STAGES[stage - 1].title}`}
    >
      <rect x="0" y="0" width="640" height="210" fill="#f8fafc" rx="8" />

      {/* Subtle guide grid */}
      <line x1="20" y1="168" x2="620" y2="168" stroke="#e2e8f0" strokeWidth="1" />

      {/* Stage 1: Encapsulation */}
      <g opacity={stage === 1 ? 1 : 0.42} style={{ transition: 'opacity 180ms ease' }}>
        <rect
          x="24"
          y="24"
          width="176"
          height="132"
          rx="8"
          fill={stage === 1 ? '#ffffff' : 'transparent'}
          stroke={stage === 1 ? '#1d4ed8' : '#cbd5e1'}
          strokeWidth={stage === 1 ? 1.5 : 1}
        />
        <text x="112" y="46" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
          Stage 01 · Assembly
        </text>
        {/* Outer lipid ring */}
        <circle cx="112" cy="96" r="34" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="3" />
        <circle cx="112" cy="96" r="27" fill="none" stroke="#64748b" strokeWidth="1" strokeDasharray="3 3" />
        {/* PEG rays */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => {
          const rad = (angle * Math.PI) / 180;
          const x1 = 112 + Math.cos(rad) * 34;
          const y1 = 96 + Math.sin(rad) * 34;
          const x2 = 112 + Math.cos(rad) * 42;
          const y2 = 96 + Math.sin(rad) * 42;
          return <line key={angle} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#475569" strokeWidth="1.5" />;
        })}
        {/* mRNA coil inside */}
        <path
          d="M95 96 C100 82, 108 110, 114 94 C119 80, 126 106, 130 92"
          fill="none"
          stroke="#b45309"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <text x="112" y="146" textAnchor="middle" className="fill-slate-800 text-[11px] font-semibold">
          Protected mRNA
        </text>
      </g>

      {/* Connector 1 -> 2 */}
      <g>
        <line x1="204" y1="90" x2="226" y2="90" stroke="#64748b" strokeWidth="1.5" />
        <polygon points="224,85 232,90 224,95" fill="#64748b" />
      </g>

      {/* Stage 2: Cellular Uptake */}
      <g opacity={stage === 2 ? 1 : 0.42} style={{ transition: 'opacity 180ms ease' }}>
        <rect
          x="234"
          y="24"
          width="176"
          height="132"
          rx="8"
          fill={stage === 2 ? '#ffffff' : 'transparent'}
          stroke={stage === 2 ? '#1d4ed8' : '#cbd5e1'}
          strokeWidth={stage === 2 ? 1.5 : 1}
        />
        <text x="322" y="46" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
          Stage 02 · Entry
        </text>
        {/* Cell membrane curve */}
        <path
          d="M250 100 Q288 100 296 118 Q322 146 348 118 Q356 100 394 100"
          fill="#f1f5f9"
          stroke="#334155"
          strokeWidth="2.2"
        />
        {/* Entering particle */}
        <circle cx="322" cy="96" r="19" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="2.5" />
        <path
          d="M312 96 C316 88, 321 104, 326 94 C329 88, 332 98, 334 95"
          fill="none"
          stroke="#b45309"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Entry direction arrow */}
        <line x1="322" y1="60" x2="322" y2="73" stroke="#1d4ed8" strokeWidth="1.5" />
        <polygon points="318,70 322,76 326,70" fill="#1d4ed8" />
        <text x="322" y="146" textAnchor="middle" className="fill-slate-800 text-[11px] font-semibold">
          Endosomal uptake
        </text>
      </g>

      {/* Connector 2 -> 3 */}
      <g>
        <line x1="414" y1="90" x2="436" y2="90" stroke="#64748b" strokeWidth="1.5" />
        <polygon points="434,85 442,90 434,95" fill="#64748b" />
      </g>

      {/* Stage 3: Release & Protein Production */}
      <g opacity={stage === 3 ? 1 : 0.42} style={{ transition: 'opacity 180ms ease' }}>
        <rect
          x="444"
          y="24"
          width="172"
          height="132"
          rx="8"
          fill={stage === 3 ? '#ffffff' : 'transparent'}
          stroke={stage === 3 ? '#1d4ed8' : '#cbd5e1'}
          strokeWidth={stage === 3 ? 1.5 : 1}
        />
        <text x="530" y="46" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
          Stage 03 · Translation
        </text>
        {/* Disrupted endosome arc */}
        <path
          d="M476 74 A24 24 0 1 0 510 108"
          fill="none"
          stroke="#475569"
          strokeWidth="2"
          strokeDasharray="5 3"
        />
        {/* Released mRNA strand */}
        <path
          d="M492 88 C504 72, 514 106, 526 90 C538 74, 548 100, 560 88"
          fill="none"
          stroke="#b45309"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Ribosome node */}
        <ellipse cx="534" cy="96" rx="11" ry="7" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="1.5" />
        {/* Target proteins produced */}
        <circle cx="576" cy="78" r="5" fill="#047857" />
        <circle cx="589" cy="89" r="5" fill="#047857" />
        <circle cx="579" cy="102" r="4.5" fill="#047857" />
        <circle cx="566" cy="112" r="4" fill="#047857" />
        <text x="530" y="146" textAnchor="middle" className="fill-slate-800 text-[11px] font-semibold">
          Target protein synthesized
        </text>
      </g>

      {/* Bottom caption line */}
      <text x="24" y="191" className="fill-slate-500 text-[11px] font-sans">
        Illustrative conceptual pathway — delivery behavior depends on formulation chemistry, dose, and route of administration.
      </text>
    </svg>
  );
}

export function CaseBriefSection({
  mechanismStage,
  onSelectStage,
  lastSavedAt,
}: CaseBriefSectionProps) {
  const [heroError, setHeroError] = useState(false);
  const currentStage = MECHANISM_STAGES[mechanismStage - 1];

  return (
    <div id="top">
      {/* Editorial Hero */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-[1380px] px-6 py-12 lg:px-10 lg:py-16">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Hero Prose */}
            <div className="flex flex-col justify-center lg:col-span-6">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500">
                <span>University Case Study</span>
                <span aria-hidden="true">·</span>
                <span>One-Lesson Seminar</span>
                <span aria-hidden="true">·</span>
                <span>Medicine &amp; Industry</span>
                {lastSavedAt && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-slate-600">Saved locally {lastSavedAt}</span>
                  </>
                )}
              </div>

              <h1 className="mt-4 font-serif text-4xl font-semibold leading-[1.12] tracking-tight text-slate-900 sm:text-5xl">
                Nanoparticles: from lab design to human use
              </h1>

              <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-slate-700 sm:text-[17px]">
                <span className="font-semibold text-slate-900">Lesson objective:</span>{' '}
                Assess how nanoscale materials enable technology—and what must be checked before deployment.
              </p>

              <p className="mt-4 max-w-[62ch] text-sm leading-relaxed text-slate-600">
                Examine a lipid nanoparticle mRNA delivery case, test formulation trade-offs in the interactive model, defend one design priority with concrete evidence, and compare medicine against industrial catalysis and nanoscale coatings.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#explorer"
                  className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-slate-800 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                >
                  <span>Open LNP Explorer</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="#decision"
                  className="inline-flex items-center border-b border-slate-300 pb-0.5 text-sm font-medium text-slate-700 transition-colors duration-150 hover:border-blue-700 hover:text-blue-700 whitespace-nowrap shrink-0"
                >
                  Jump to Decision Brief
                </a>
              </div>
            </div>

            {/* Hero Visual Figure */}
            <div className="flex flex-col justify-between overflow-hidden rounded-lg border border-slate-200 bg-slate-50 lg:col-span-6">
              <div className="relative flex-1 min-h-[260px] bg-[#f8fafc]">
                {!heroError ? (
                  <img
                    src={HERO_IMAGE_SRC}
                    alt="Scientific cross-section illustration of a spherical lipid nanoparticle encapsulating coiled messenger RNA strands"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-50 via-blue-50/40 to-slate-100 p-8 text-center">
                    <Layers className="h-10 w-10 text-blue-700" aria-hidden="true" />
                    <p className="font-serif text-lg font-semibold text-slate-800">
                      Lipid Nanoparticle Cross-Section
                    </p>
                    <p className="max-w-xs text-xs text-slate-600">
                      Outer PEG-stabilized lipid bilayer enclosing fragile messenger RNA strands.
                    </p>
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-500">
                <span>
                  <strong className="font-medium text-slate-800">Figure 1.</strong>{' '}
                  Conceptual cross-section of a lipid nanoparticle encapsulating mRNA.
                </span>
                <span className="hidden shrink-0 font-mono text-[11px] text-slate-400 sm:inline">
                  ~50–150 nm scale
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 01: Core Case Study */}
      <section id="case-brief" className="scroll-mt-20 border-b border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-[1380px] px-6 py-14 lg:px-10 lg:py-16">
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-medium text-blue-700">01. Primary Case Study</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-900">
              Lipid nanoparticles for medicine
            </h2>
          </div>

          {/* Scenario & Why Nanoscale Matters */}
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Scenario</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-slate-700">
                  A biotechnology company is developing a medicine that uses messenger RNA (mRNA). The mRNA is fragile and does not readily enter cells on its own. The team proposes packaging it in lipid nanoparticles.
                </p>
              </div>
              <div className="border-t border-slate-200 pt-5">
                <h3 className="text-sm font-semibold text-slate-900">Why nanoscale matters</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-slate-700">
                  Small size and surface chemistry can influence particle stability, distribution, cell uptake, and release. These properties are <strong className="font-semibold text-slate-900">design variables</strong>—not automatic guarantees of effectiveness or safety.
                </p>
              </div>
            </div>

            {/* Interactive 3-Stage How It Works */}
            <div className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-slate-900">How it works</h3>
                <div
                  role="tablist"
                  aria-label="Delivery mechanism stages"
                  className="flex items-center gap-1 rounded-md bg-slate-100 p-1"
                >
                  {MECHANISM_STAGES.map((stage) => {
                    const active = mechanismStage === stage.id;
                    return (
                      <button
                        key={stage.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => onSelectStage(stage.id)}
                        className={`whitespace-nowrap shrink-0 rounded px-3 py-1 text-xs font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-700 ${
                          active
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Stage {stage.id}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4">
                <MechanismDiagram stage={mechanismStage} />
              </div>

              <div className="mt-4 border-t border-slate-100 pt-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h4 className="font-serif text-lg font-semibold text-slate-900">
                    {currentStage.id}. {currentStage.title}
                  </h4>
                  <span className="text-xs text-slate-500">{currentStage.subtitle}</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {currentStage.description}
                </p>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-md bg-slate-50 p-3">
                    <p className="text-xs font-semibold text-slate-900">Key design variables</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {currentStage.designVariable}
                    </p>
                  </div>
                  <div className="rounded-md bg-slate-50 p-3">
                    <p className="text-xs font-semibold text-slate-900">Verification question</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {currentStage.checkQuestion}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Potential benefits vs Questions & trade-offs */}
          <div className="mt-12 grid grid-cols-1 gap-8 border-t border-slate-200 pt-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <h3 className="font-serif text-xl font-semibold text-slate-900">
                Potential benefits
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Reasons the biotechnology team proposes lipid nanoparticle packaging.
              </p>
              <ul className="mt-5 divide-y divide-slate-200 border-y border-slate-200">
                {LNP_BENEFITS.map((item, idx) => (
                  <li key={item} className="flex items-baseline gap-4 py-3.5 text-sm leading-relaxed text-slate-700">
                    <span className="font-mono text-xs font-medium text-emerald-700 tabular-nums shrink-0">
                      B{idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-7">
              <h3 className="font-serif text-xl font-semibold text-slate-900">
                Questions and trade-offs
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Empirical checks required before broad clinical deployment.
              </p>
              <ul className="mt-5 divide-y divide-slate-200 border-y border-slate-200">
                {LNP_QUESTIONS.map((item, idx) => (
                  <li key={item} className="flex items-baseline gap-4 py-3.5 text-sm leading-relaxed text-slate-700">
                    <span className="font-mono text-xs font-medium text-slate-500 tabular-nums shrink-0">
                      Q{idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
