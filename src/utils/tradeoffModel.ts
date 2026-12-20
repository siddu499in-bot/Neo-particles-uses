import {
  COMPARISON_CASES,
  DECISION_PRIORITIES,
  EVIDENCE_PILLARS,
  ROUTE_OPTIONS,
  RUBRIC_CRITERIA,
} from '../data/caseContent';
import type {
  CaseStudyState,
  ExplorerEvaluation,
  ExplorerParams,
  TensionLevel,
  TradeOffMetric,
} from '../types/caseStudy';

function clamp(val: number, min = 12, max = 96): number {
  return Math.round(Math.max(min, Math.min(max, val)));
}

function classify(score: number): { level: TensionLevel; statusLabel: string } {
  if (score >= 68) {
    return { level: 'balanced', statusLabel: 'Stronger' };
  }
  if (score >= 46) {
    return { level: 'watch', statusLabel: 'Trade-off' };
  }
  return { level: 'tension', statusLabel: 'High strain' };
}

/**
 * Qualitative conceptual teaching model illustrating coupled nanoscale trade-offs.
 * This is intentionally heuristic and NOT a clinical or pharmacokinetic prediction.
 */
export function evaluateLnpTradeOffs(params: ExplorerParams): ExplorerEvaluation {
  const { diameterNm, pegMolPercent, storageTempC, ionizableRatio, route } = params;

  // Route modifiers (qualitative conceptual shifts)
  const routeDeliveryMod = route === 'intramuscular' ? 4 : route === 'intravenous' ? 0 : -10;
  const routeSafetyMod = route === 'intramuscular' ? 6 : route === 'intravenous' ? -6 : -8;
  const routeConsistencyMod = route === 'inhaled' ? -10 : 0;
  const routeClearanceMod = route === 'intramuscular' ? 4 : route === 'intravenous' ? -4 : -6;

  // Optimal size band ~70-100 nm for general uptake/sterile filtration
  const sizePenalty = Math.abs(diameterNm - 85) * 0.42;
  const largeSizePenalty = diameterNm > 125 ? (diameterNm - 125) * 0.35 : 0;
  const tinySizePenalty = diameterNm < 55 ? (55 - diameterNm) * 0.4 : 0;

  // PEG-lipid paradox: high PEG improves colloidal stability & circulation,
  // but impedes endosomal escape / cellular uptake ("PEG dilemma")
  const pegUptakePenalty = pegMolPercent > 2.2 ? (pegMolPercent - 2.2) * 14 : 0;
  const pegStabilityGain = (pegMolPercent - 0.5) * 10;
  const lowPegAggregationPenalty = pegMolPercent < 1.2 ? (1.2 - pegMolPercent) * 24 : 0;

  // Temperature stress: warmer storage speeds mRNA hydrolysis and particle fusion
  const tempNorm = (storageTempC + 80) / 105; // 0 at -80C, 1 at +25C
  const tempPenalty = tempNorm * 58 + (storageTempC > 4 ? (storageTempC - 4) * 0.8 : 0);

  // Ionizable lipid: aids endosomal escape up to a point, adds reactogenicity / clearance burden when very high
  const ionizableDeliveryBonus = (ionizableRatio - 30) * 0.95 - (ionizableRatio > 58 ? (ionizableRatio - 58) * 1.1 : 0);
  const ionizableSafetyPenalty = ionizableRatio > 48 ? (ionizableRatio - 48) * 2.1 : 0;

  const deliveryScore = clamp(
    74 + routeDeliveryMod + ionizableDeliveryBonus - sizePenalty * 0.7 - pegUptakePenalty - tempPenalty * 0.25
  );

  const stabilityScore = clamp(
    86 + pegStabilityGain - lowPegAggregationPenalty - tempPenalty - Math.max(0, diameterNm - 115) * 0.22
  );

  const safetyScore = clamp(
    82 + routeSafetyMod - ionizableSafetyPenalty - tinySizePenalty * 0.65 - (storageTempC > 8 ? 8 : 0) - (pegMolPercent > 4.0 ? 10 : 0)
  );

  const consistencyScore = clamp(
    84 + routeConsistencyMod - sizePenalty * 0.55 - largeSizePenalty - (ionizableRatio > 58 ? 8 : 0) - (pegMolPercent < 1.0 ? 12 : 0)
  );

  const clearanceScore = clamp(
    76 + routeClearanceMod - Math.abs(diameterNm - 80) * 0.35 - (pegMolPercent > 3.0 ? (pegMolPercent - 3.0) * 9 : 0) - (ionizableRatio > 54 ? (ionizableRatio - 54) * 1.3 : 0)
  );

  const deliveryNote =
    pegMolPercent > 2.8
      ? 'Dense PEG coating hinders membrane contact and endosomal escape.'
      : diameterNm > 130
        ? 'Larger diameter may restrict tissue diffusion and uptake efficiency.'
        : 'Balanced size and surface shielding support conceptual cell entry.';

  const stabilityNote =
    storageTempC > 2
      ? 'Elevated storage temperature sharply increases mRNA degradation risk.'
      : pegMolPercent < 1.2
        ? 'Low PEG density raises particle aggregation risk during storage.'
        : 'Sub-zero conditions and PEG shielding slow fusion and hydrolysis.';

  const safetyNote =
    ionizableRatio > 55
      ? 'Higher ionizable lipid fraction raises potential inflammatory load.'
      : route === 'inhaled'
        ? 'Airway delivery demands targeted lung toxicity and aerosol-shear checks.'
        : 'Keep dose-response toxicology aligned with the chosen delivery route.';

  const consistencyNote =
    diameterNm > 135
      ? 'Broader size distribution complicates sterile filtration and batch specs.'
      : route === 'inhaled'
        ? 'Nebulization adds shear forces that can alter size between doses.'
        : 'Tighter mixing control is required to hold size within target range.';

  const clearanceNote =
    pegMolPercent > 3.2
      ? 'Extended circulation alters clearance kinetics and raises immune-recognition checks.'
      : diameterNm < 55
        ? 'Very small particles can penetrate unintended tissues more rapidly.'
        : 'Requires biodistribution tracking across both target and off-target organs.';

  const rawMetrics: Array<Omit<TradeOffMetric, 'level' | 'statusLabel'>> = [
    { key: 'delivery', label: 'Delivery Potential', shortLabel: 'Delivery', value: deliveryScore, note: deliveryNote },
    { key: 'stability', label: 'Storage Stability', shortLabel: 'Stability', value: stabilityScore, note: stabilityNote },
    { key: 'safety', label: 'Safety Margin', shortLabel: 'Safety', value: safetyScore, note: safetyNote },
    { key: 'consistency', label: 'Batch Consistency', shortLabel: 'Consistency', value: consistencyScore, note: consistencyNote },
    { key: 'clearance', label: 'Distribution Predictability', shortLabel: 'Distribution', value: clearanceScore, note: clearanceNote },
  ];

  const metrics: TradeOffMetric[] = rawMetrics.map((m) => {
    const cls = classify(m.value);
    return { ...m, ...cls };
  });

  // Identify primary tension
  const lowest = [...metrics].sort((a, b) => a.value - b.value)[0];
  const highest = [...metrics].sort((a, b) => b.value - a.value)[0];

  const primaryTradeOff = `Strongest conceptual signal: ${highest.label} (${highest.statusLabel}). Primary constraint: ${lowest.label} (${lowest.statusLabel}) — ${lowest.note}`;

  const cautionFlags: ExplorerEvaluation['cautionFlags'] = [];
  if (pegMolPercent >= 3.2) {
    cautionFlags.push({
      level: 'watch',
      label: 'PEG dilemma active',
      detail: 'High PEG density stabilizes particles in storage and blood, but can shield them from entering target cells.',
    });
  }
  if (storageTempC >= 4) {
    cautionFlags.push({
      level: 'tension',
      label: 'Thermal degradation stress',
      detail: 'Above refrigeration temperatures, mRNA integrity and encapsulation typically require dedicated stability redesign and stress testing.',
    });
  }
  if (ionizableRatio >= 56) {
    cautionFlags.push({
      level: 'tension',
      label: 'Carrier-load safety check',
      detail: 'Increasing ionizable lipid proportion can aid release, yet elevates the lipid burden requiring repeat-dose safety evidence.',
    });
  }
  if (diameterNm >= 140) {
    cautionFlags.push({
      level: 'watch',
      label: 'Scale-up & filtration constraint',
      detail: 'Larger particles may complicate sterile filtration and increase batch-to-batch polydispersity.',
    });
  }
  if (pegMolPercent <= 1.0) {
    cautionFlags.push({
      level: 'tension',
      label: 'Aggregation risk',
      detail: 'Very low PEG density provides less steric stabilization, making clumping more likely during manufacturing and transport.',
    });
  }

  return { metrics, primaryTradeOff, cautionFlags };
}

export function checkDecisionReadiness(state: CaseStudyState): Record<string, boolean> {
  const { decision, closingReflection, checkedEvidenceIds } = state;
  const e1 = decision.evidenceOne.trim().toLowerCase();
  const e2 = decision.evidenceTwo.trim().toLowerCase();
  return {
    'priority-justification': Boolean(decision.priorityId) && decision.recommendation.trim().length >= 25,
    'benefit-clarity': decision.benefit.trim().length >= 12,
    'trade-off-awareness': decision.tradeOff.trim().length >= 12,
    'two-evidence-types': e1.length >= 8 && e2.length >= 8 && e1 !== e2,
    'lifecycle-rigor': checkedEvidenceIds.length >= 3 || closingReflection.trim().length >= 25,
  };
}

export function buildMarkdownSummary(state: CaseStudyState): string {
  const priority = DECISION_PRIORITIES.find((p) => p.id === state.decision.priorityId);
  const route = ROUTE_OPTIONS.find((r) => r.id === state.explorer.route);
  const evalResult = evaluateLnpTradeOffs(state.explorer);
  const totalEvidence = EVIDENCE_PILLARS.reduce((sum, p) => sum + p.items.length, 0);

  const lines: string[] = [
    '# Nanoscale Lab Brief — Student Case Summary',
    '',
    `- **Student:** ${state.profile.name.trim() || 'Not specified'}`,
    `- **Course / Section:** ${state.profile.course.trim() || 'Not specified'}`,
    `- **Date:** ${state.profile.date || 'Not specified'}`,
    '',
    '## 1. LNP Explorer Snapshot (Illustrative Conceptual Model)',
    `- **Diameter:** ${state.explorer.diameterNm} nm`,
    `- **PEG-lipid density:** ${state.explorer.pegMolPercent.toFixed(1)} mol%`,
    `- **Storage temperature:** ${state.explorer.storageTempC} °C`,
    `- **Ionizable lipid ratio:** ${state.explorer.ionizableRatio}%`,
    `- **Route of administration:** ${route?.label ?? state.explorer.route}`,
    '',
    ...evalResult.metrics.map((m) => `- **${m.label}:** ${m.value}/100 (${m.statusLabel}) — ${m.note}`),
    '',
    '## 2. Decision Brief',
    `- **Selected priority:** ${priority ? `${priority.number}. ${priority.title}` : 'Not selected'}`,
    priority ? `- **Guiding question:** ${priority.guidingQuestion}` : '',
    '',
    `**Recommendation:**`,
    state.decision.recommendation.trim() || '_No recommendation written yet._',
    '',
    `- **Likely benefit:** ${state.decision.benefit.trim() || 'Not specified'}`,
    `- **Key trade-off:** ${state.decision.tradeOff.trim() || 'Not specified'}`,
    `- **Evidence 1:** ${state.decision.evidenceOne.trim() || 'Not specified'}`,
    `- **Evidence 2:** ${state.decision.evidenceTwo.trim() || 'Not specified'}`,
    '',
    '## 3. Self-Check Rubric',
    ...RUBRIC_CRITERIA.map((c) => {
      const rating = state.rubricRatings[c.id] ?? 'not-started';
      const label =
        rating === 'met' ? 'Met' : rating === 'needs-revision' ? 'Needs revision' : 'Not started';
      return `- **${c.label}:** ${label}`;
    }),
    '',
    '## 4. Comparison Cases Considered',
    ...COMPARISON_CASES.map((c) => `- **${c.title} (${c.sector}):** ${c.summary}`),
    '',
    `## 5. Pre-Adoption Evidence Checklist (${state.checkedEvidenceIds.length} of ${totalEvidence} selected)`,
  ];

  for (const pillar of EVIDENCE_PILLARS) {
    const selected = pillar.items.filter((item) => state.checkedEvidenceIds.includes(item.id));
    lines.push('', `### ${pillar.title} (${selected.length}/${pillar.items.length})`);
    if (selected.length === 0) {
      lines.push('- _No items selected._');
    } else {
      for (const item of selected) {
        lines.push(`- [x] ${item.label}`);
      }
    }
    const note = state.pillarNotes[pillar.id]?.trim();
    if (note) {
      lines.push(`- _Note:_ ${note}`);
    }
  }

  lines.push(
    '',
    '## 6. Closing Reflection',
    '_What evidence would you require before a nanoparticle-enabled product is adopted at scale?_',
    '',
    state.closingReflection.trim() || '_No closing reflection written yet._',
    ''
  );

  return lines.filter((line) => line !== undefined).join('\n');
}
