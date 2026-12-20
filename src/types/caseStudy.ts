export type RouteOfAdministration = 'intramuscular' | 'intravenous' | 'inhaled';

export type DesignPriorityId = 'delivery' | 'safety' | 'storage' | 'scaleup';

export type RubricRating = 'not-started' | 'needs-revision' | 'met';

export type MatrixFilter = 'all' | 'performance' | 'safety' | 'lifecycle';

export type PillarId =
  | 'performance'
  | 'human-exposure'
  | 'environmental-fate'
  | 'manufacturing'
  | 'lifecycle';

export interface ExplorerParams {
  diameterNm: number; // 40–200 nm
  pegMolPercent: number; // 0.5–5.0 mol%
  storageTempC: number; // -80 to +25 °C
  ionizableRatio: number; // 30–65%
  route: RouteOfAdministration;
  activePreset: string | null;
}

export interface StudentProfile {
  name: string;
  course: string;
  date: string;
}

export interface DecisionDraft {
  priorityId: DesignPriorityId | null;
  recommendation: string;
  benefit: string;
  tradeOff: string;
  evidenceOne: string;
  evidenceTwo: string;
}

export interface CaseStudyState {
  profile: StudentProfile;
  mechanismStage: 1 | 2 | 3;
  explorer: ExplorerParams;
  decision: DecisionDraft;
  rubricRatings: Record<string, RubricRating>;
  checkedEvidenceIds: string[];
  pillarNotes: Record<PillarId, string>;
  closingReflection: string;
  lastSavedAt: string | null;
}

export type TensionLevel = 'balanced' | 'watch' | 'tension';

export interface TradeOffMetric {
  key: 'delivery' | 'stability' | 'safety' | 'consistency' | 'clearance';
  label: string;
  shortLabel: string;
  value: number; // 0–100 qualitative index
  level: TensionLevel;
  statusLabel: string;
  note: string;
}

export interface ExplorerEvaluation {
  metrics: TradeOffMetric[];
  primaryTradeOff: string;
  cautionFlags: Array<{
    level: TensionLevel;
    label: string;
    detail: string;
  }>;
}
