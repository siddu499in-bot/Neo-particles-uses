import { AlertTriangle, CheckCircle2, Info, RotateCcw, XCircle } from 'lucide-react';
import {
  DEFAULT_EXPLORER_PARAMS,
  EXPLORER_PRESETS,
  ROUTE_OPTIONS,
} from '../data/caseContent';
import type {
  ExplorerParams,
  RouteOfAdministration,
  TensionLevel,
  TradeOffMetric,
} from '../types/caseStudy';
import { evaluateLnpTradeOffs } from '../utils/tradeoffModel';

interface LnpExplorerSectionProps {
  params: ExplorerParams;
  onChangeParams: (next: ExplorerParams) => void;
}

function StatusIcon({ level }: { level: TensionLevel }) {
  if (level === 'balanced') {
    return <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700 shrink-0" aria-hidden="true" />;
  }
  if (level === 'watch') {
    return <AlertTriangle className="h-3.5 w-3.5 text-amber-700 shrink-0" aria-hidden="true" />;
  }
  return <XCircle className="h-3.5 w-3.5 text-rose-700 shrink-0" aria-hidden="true" />;
}

function statusTextColor(level: TensionLevel): string {
  if (level === 'balanced') return 'text-emerald-700';
  if (level === 'watch') return 'text-amber-700';
  return 'text-rose-700';
}

function barColor(level: TensionLevel): string {
  if (level === 'balanced') return 'bg-emerald-700';
  if (level === 'watch') return 'bg-amber-600';
  return 'bg-rose-600';
}

function LiveLnpSchematic({ params }: { params: ExplorerParams }) {
  // Map diameter (40..200 nm) to SVG radius (28..66 px)
  const radius = 28 + ((params.diameterNm - 40) / 160) * 38;
  // PEG brush count & length scale with mol% (0.5..5.0)
  const brushCount = Math.round(10 + params.pegMolPercent * 6.5);
  const brushLength = 6 + params.pegMolPercent * 2.6;
  // Inner ionizable core shade & density
  const coreOpacity = 0.08 + ((params.ionizableRatio - 30) / 35) * 0.24;
  // Thermal stress visual cue
  const isWarmStress = params.storageTempC > 2;
  const cx = 130;
  const cy = 112;

  return (
    <svg
      viewBox="0 0 260 230"
      className="h-auto w-full"
      role="img"
      aria-label={`Conceptual LNP schematic: ${params.diameterNm} nanometers diameter, ${params.pegMolPercent.toFixed(1)} mol percent PEG lipid, stored at ${params.storageTempC} degrees Celsius`}
    >
      <rect x="0" y="0" width="260" height="230" rx="8" fill="#f8fafc" />

      {/* Subtle calibration ring */}
      <circle
        cx={cx}
        cy={cy}
        r="76"
        fill="none"
        stroke="#e2e8f0"
        strokeWidth="1"
        strokeDasharray="3 3"
      />

      {/* Scale reference text */}
      <text x="14" y="22" className="fill-slate-500 font-mono text-[10px]">
        Live schematic
      </text>
      <text x="246" y="22" textAnchor="end" className="fill-slate-600 font-mono text-[10px]">
        {params.diameterNm} nm
      </text>

      {/* PEG polymer brushes */}
      <g>
        {Array.from({ length: brushCount }).map((_, idx) => {
          const angle = (idx / brushCount) * Math.PI * 2;
          const x1 = cx + Math.cos(angle) * radius;
          const y1 = cy + Math.sin(angle) * radius;
          const x2 = cx + Math.cos(angle) * (radius + brushLength);
          const y2 = cy + Math.sin(angle) * (radius + brushLength);
          return (
            <line
              key={idx}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#475569"
              strokeWidth={1.3}
              strokeLinecap="round"
            />
          );
        })}
      </g>

      {/* Lipid shell */}
      <circle
        cx={cx}
        cy={cy}
        r={radius}
        fill={`rgba(29, 78, 216, ${coreOpacity.toFixed(2)})`}
        stroke={isWarmStress ? '#be123c' : '#1d4ed8'}
        strokeWidth={isWarmStress ? 2.5 : 3}
        strokeDasharray={isWarmStress ? '5 3' : undefined}
        style={{ transition: 'r 160ms ease, fill 160ms ease, stroke 160ms ease' }}
      />

      {/* Inner structural lipid ring */}
      <circle
        cx={cx}
        cy={cy}
        r={Math.max(18, radius - 8)}
        fill="#ffffff"
        fillOpacity={0.72}
        stroke="#64748b"
        strokeWidth={1}
        strokeDasharray="2 3"
      />

      {/* mRNA cargo strand (breaks into dashed fragments when thermally stressed) */}
      <path
        d={`M${cx - radius * 0.45} ${cy} C${cx - radius * 0.25} ${cy - radius * 0.36}, ${cx - radius * 0.08} ${cy + radius * 0.34}, ${cx + radius * 0.08} ${cy - radius * 0.14} C${cx + radius * 0.24} ${cy - radius * 0.36}, ${cx + radius * 0.35} ${cy + radius * 0.24}, ${cx + radius * 0.45} ${cy - radius * 0.06}`}
        fill="none"
        stroke="#b45309"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeDasharray={isWarmStress ? '6 4' : undefined}
      />

      {/* Diameter dimension ruler */}
      <line
        x1={cx - radius}
        y1={202}
        x2={cx + radius}
        y2={202}
        stroke="#334155"
        strokeWidth={1.2}
      />
      <line x1={cx - radius} y1={197} x2={cx - radius} y2={207} stroke="#334155" strokeWidth={1.2} />
      <line x1={cx + radius} y1={197} x2={cx + radius} y2={207} stroke="#334155" strokeWidth={1.2} />
      <text x={cx} y={219} textAnchor="middle" className="fill-slate-600 font-mono text-[10px]">
        {isWarmStress ? 'Thermal stress · integrity risk' : `PEG ${params.pegMolPercent.toFixed(1)} mol% · Ionizable ${params.ionizableRatio}%`}
      </text>
    </svg>
  );
}

function TradeOffRadarChart({ metrics }: { metrics: TradeOffMetric[] }) {
  const cx = 140;
  const cy = 118;
  const maxR = 72;
  const levels = [0.25, 0.5, 0.75, 1];

  const getPoint = (index: number, valueRatio: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / metrics.length;
    return {
      x: cx + Math.cos(angle) * maxR * valueRatio,
      y: cy + Math.sin(angle) * maxR * valueRatio,
    };
  };

  const dataPolygon = metrics
    .map((m, i) => {
      const p = getPoint(i, m.value / 100);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg
      viewBox="0 0 280 230"
      className="h-auto w-full"
      role="img"
      aria-label="Five-axis conceptual trade-off radar chart comparing Delivery, Stability, Safety, Consistency, and Distribution"
    >
      <rect x="0" y="0" width="280" height="230" rx="8" fill="#f8fafc" />
      <text x="14" y="22" className="fill-slate-500 font-mono text-[10px]">
        Relative trade-off profile
      </text>

      {/* Grid polygons */}
      {levels.map((lvl) => {
        const pts = metrics
          .map((_, i) => {
            const p = getPoint(i, lvl);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          })
          .join(' ');
        return (
          <polygon
            key={lvl}
            points={pts}
            fill="none"
            stroke="#cbd5e1"
            strokeWidth={lvl === 1 ? 1.1 : 0.7}
            strokeDasharray={lvl === 1 ? undefined : '2 2'}
          />
        );
      })}

      {/* Axes and labels */}
      {metrics.map((m, i) => {
        const outer = getPoint(i, 1);
        const labelPt = getPoint(i, 1.24);
        const textAnchor =
          Math.abs(labelPt.x - cx) < 10
            ? 'middle'
            : labelPt.x > cx
              ? 'start'
              : 'end';
        return (
          <g key={m.key}>
            <line x1={cx} y1={cy} x2={outer.x} y2={outer.y} stroke="#cbd5e1" strokeWidth="0.9" />
            <text
              x={labelPt.x}
              y={labelPt.y + 3}
              textAnchor={textAnchor}
              className="fill-slate-700 font-sans text-[10px] font-medium"
            >
              {m.shortLabel}
            </text>
          </g>
        );
      })}

      {/* Data polygon */}
      <polygon
        points={dataPolygon}
        fill="rgba(29, 78, 216, 0.16)"
        stroke="#1d4ed8"
        strokeWidth="2"
        strokeLinejoin="round"
        style={{ transition: 'all 180ms ease' }}
      />

      {/* Data vertices */}
      {metrics.map((m, i) => {
        const pt = getPoint(i, m.value / 100);
        const dotFill =
          m.level === 'balanced' ? '#047857' : m.level === 'watch' ? '#b45309' : '#be123c';
        return (
          <circle
            key={m.key}
            cx={pt.x}
            cy={pt.y}
            r="3.5"
            fill={dotFill}
            stroke="#ffffff"
            strokeWidth="1.2"
          />
        );
      })}

      <text x="140" y="219" textAnchor="middle" className="fill-slate-500 font-mono text-[10px]">
        0 = high strain · 100 = stronger conceptual margin
      </text>
    </svg>
  );
}

export function LnpExplorerSection({ params, onChangeParams }: LnpExplorerSectionProps) {
  const evaluation = evaluateLnpTradeOffs(params);
  const activeRoute = ROUTE_OPTIONS.find((r) => r.id === params.route);

  const updateField = <K extends keyof ExplorerParams>(key: K, value: ExplorerParams[K]) => {
    onChangeParams({
      ...params,
      [key]: value,
      activePreset: null,
    });
  };

  const handlePreset = (presetId: string) => {
    const preset = EXPLORER_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    onChangeParams({
      ...preset.params,
      activePreset: preset.id,
    });
  };

  return (
    <section id="explorer" className="scroll-mt-20 border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-[1380px] px-6 py-14 lg:px-10 lg:py-16">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-medium text-blue-700">
              02. Interactive LNP Explorer
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-slate-900">
              Test formulation &amp; handling trade-offs
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Adjust nanoscale formulation parameters and delivery route to observe how strengthening one property stresses another. Values represent an illustrative conceptual teaching model, not clinical predictions.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onChangeParams(DEFAULT_EXPLORER_PARAMS)}
            className="inline-flex w-fit items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Baseline</span>
          </button>
        </div>

        {/* Quick Presets */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-medium text-slate-500">Presets:</span>
          {EXPLORER_PRESETS.map((preset) => {
            const active = params.activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handlePreset(preset.id)}
                title={preset.description}
                className={`whitespace-nowrap shrink-0 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-700 ${
                  active
                    ? 'border-blue-700 bg-blue-50 text-blue-800'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Two-Zone Sandbox Layout */}
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Zone: Live Visual Canvas + 5-axis summary */}
          <div className="space-y-6 lg:col-span-7">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                <LiveLnpSchematic params={params} />
              </div>
              <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                <TradeOffRadarChart metrics={evaluation.metrics} />
              </div>
            </div>

            {/* Calibrated metric readouts */}
            <div className="rounded-lg border border-slate-200 bg-white">
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                <h3 className="text-xs font-semibold text-slate-900">
                  Illustrative trade-off indicators
                </h3>
                <span className="font-mono text-[11px] text-slate-500">Conceptual index</span>
              </div>
              <div className="divide-y divide-slate-100">
                {evaluation.metrics.map((metric) => (
                  <div
                    key={metric.key}
                    className="grid grid-cols-1 items-center gap-2 px-4 py-3 sm:grid-cols-12 sm:gap-4"
                  >
                    <div className="sm:col-span-4">
                      <p className="text-sm font-medium text-slate-900">{metric.label}</p>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs">
                        <StatusIcon level={metric.level} />
                        <span className={`font-medium ${statusTextColor(metric.level)}`}>
                          {metric.statusLabel}
                        </span>
                      </div>
                    </div>
                    <div className="sm:col-span-4">
                      <div className="flex items-center gap-2.5">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full transition-all duration-150 ${barColor(metric.level)}`}
                            style={{ width: `${metric.value}%` }}
                          />
                        </div>
                        <span className="w-8 text-right font-mono text-xs font-semibold text-slate-800 tabular-nums">
                          {metric.value}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs leading-snug text-slate-600 sm:col-span-4">
                      {metric.note}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Zone: Control & Concept Deck */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 sm:p-6">
              <h3 className="text-sm font-semibold text-slate-900">Design variables</h3>
              <p className="mt-1 text-xs text-slate-500">
                Every control updates the conceptual profile immediately.
              </p>

              {/* Route of administration */}
              <div className="mt-5">
                <label className="block text-xs font-semibold text-slate-800">
                  Route of administration
                </label>
                <div
                  role="radiogroup"
                  aria-label="Route of administration"
                  className="mt-2 grid grid-cols-3 gap-1 rounded-md border border-slate-200 bg-slate-100 p-1"
                >
                  {ROUTE_OPTIONS.map((option) => {
                    const selected = params.route === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => updateField('route', option.id as RouteOfAdministration)}
                        className={`whitespace-nowrap shrink-0 rounded px-2 py-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                          selected
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
                {activeRoute && (
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {activeRoute.context}
                  </p>
                )}
              </div>

              {/* Sliders */}
              <div className="mt-6 space-y-5 border-t border-slate-200 pt-5">
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <label htmlFor="slider-diameter" className="text-xs font-semibold text-slate-800">
                      Particle diameter
                    </label>
                    <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      {params.diameterNm} <span className="text-[11px] font-normal text-slate-500">nm</span>
                    </span>
                  </div>
                  <input
                    id="slider-diameter"
                    type="range"
                    min={40}
                    max={200}
                    step={5}
                    value={params.diameterNm}
                    onChange={(e) => updateField('diameterNm', Number(e.target.value))}
                    className="lab-slider mt-2"
                  />
                  <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-500">
                    <span>40 nm</span>
                    <span>Typical band: 70–100 nm</span>
                    <span>200 nm</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <label htmlFor="slider-peg" className="text-xs font-semibold text-slate-800">
                      PEG-lipid surface density
                    </label>
                    <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      {params.pegMolPercent.toFixed(1)}{' '}
                      <span className="text-[11px] font-normal text-slate-500">mol%</span>
                    </span>
                  </div>
                  <input
                    id="slider-peg"
                    type="range"
                    min={0.5}
                    max={5.0}
                    step={0.1}
                    value={params.pegMolPercent}
                    onChange={(e) => updateField('pegMolPercent', Number(e.target.value))}
                    className="lab-slider mt-2"
                  />
                  <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-500">
                    <span>0.5 mol%</span>
                    <span>Shielding vs. uptake</span>
                    <span>5.0 mol%</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <label htmlFor="slider-temp" className="text-xs font-semibold text-slate-800">
                      Storage temperature
                    </label>
                    <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      {params.storageTempC > 0 ? `+${params.storageTempC}` : params.storageTempC}{' '}
                      <span className="text-[11px] font-normal text-slate-500">°C</span>
                    </span>
                  </div>
                  <input
                    id="slider-temp"
                    type="range"
                    min={-80}
                    max={25}
                    step={5}
                    value={params.storageTempC}
                    onChange={(e) => updateField('storageTempC', Number(e.target.value))}
                    className="lab-slider mt-2"
                  />
                  <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-500">
                    <span>-80 °C</span>
                    <span>4 °C fridge</span>
                    <span>+25 °C</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <label htmlFor="slider-ionizable" className="text-xs font-semibold text-slate-800">
                      Ionizable lipid ratio
                    </label>
                    <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      {params.ionizableRatio}{' '}
                      <span className="text-[11px] font-normal text-slate-500">%</span>
                    </span>
                  </div>
                  <input
                    id="slider-ionizable"
                    type="range"
                    min={30}
                    max={65}
                    step={1}
                    value={params.ionizableRatio}
                    onChange={(e) => updateField('ionizableRatio', Number(e.target.value))}
                    className="lab-slider mt-2"
                  />
                  <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-500">
                    <span>30%</span>
                    <span>Release vs. carrier load</span>
                    <span>65%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Active Trade-Off Interpretation */}
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <div className="flex items-start gap-2.5">
                <Info className="mt-0.5 h-4 w-4 text-blue-700 shrink-0" aria-hidden="true" />
                <div>
                  <h3 className="text-xs font-semibold text-slate-900">Key takeaway</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">
                    {evaluation.primaryTradeOff}
                  </p>
                </div>
              </div>

              {evaluation.cautionFlags.length > 0 && (
                <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-3.5">
                  {evaluation.cautionFlags.map((flag) => (
                    <div key={flag.label} className="flex items-start gap-2 text-xs">
                      <StatusIcon level={flag.level} />
                      <p className="leading-relaxed text-slate-700">
                        <strong className={`font-semibold ${statusTextColor(flag.level)}`}>
                          {flag.label}:
                        </strong>{' '}
                        {flag.detail}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
