import type {
  CaseStudyState,
  DesignPriorityId,
  ExplorerParams,
  MatrixFilter,
  PillarId,
  RouteOfAdministration,
} from '../types/caseStudy';

export const HERO_IMAGE_SRC = '/src/assets/images/hero_lnp_mrna_section_1797784135984.jpg';
export const CATALYSIS_IMAGE_SRC = '/src/assets/images/case_industrial_catalysis_1797784134632.jpg';
export const COATINGS_IMAGE_SRC = '/src/assets/images/case_coatings_electronics_1797784137132.jpg';

export const DEFAULT_EXPLORER_PARAMS: ExplorerParams = {
  diameterNm: 85,
  pegMolPercent: 1.5,
  storageTempC: -20,
  ionizableRatio: 50,
  route: 'intramuscular',
  activePreset: 'baseline',
};

export const INITIAL_STATE: CaseStudyState = {
  profile: {
    name: '',
    course: '',
    date: new Date().toISOString().slice(0, 10),
  },
  mechanismStage: 1,
  explorer: DEFAULT_EXPLORER_PARAMS,
  decision: {
    priorityId: null,
    recommendation: '',
    benefit: '',
    tradeOff: '',
    evidenceOne: '',
    evidenceTwo: '',
  },
  rubricRatings: {
    'priority-justification': 'not-started',
    'benefit-clarity': 'not-started',
    'trade-off-awareness': 'not-started',
    'two-evidence-types': 'not-started',
    'lifecycle-rigor': 'not-started',
  },
  checkedEvidenceIds: [],
  pillarNotes: {
    performance: '',
    'human-exposure': '',
    'environmental-fate': '',
    manufacturing: '',
    lifecycle: '',
  },
  closingReflection: '',
  lastSavedAt: null,
};

export interface MechanismStage {
  id: 1 | 2 | 3;
  title: string;
  subtitle: string;
  description: string;
  designVariable: string;
  checkQuestion: string;
}

export const MECHANISM_STAGES: MechanismStage[] = [
  {
    id: 1,
    title: 'Encapsulation & Protection',
    subtitle: 'Lipid assembly shields fragile mRNA',
    description:
      'Ionizable lipids, helper lipids, cholesterol, and PEG-lipids self-assemble around mRNA strands. The resulting shell limits enzymatic breakdown before the dose reaches target tissue.',
    designVariable: 'Particle diameter, lipid molar ratio, and mRNA-to-lipid charge ratio',
    checkQuestion: 'What fraction of mRNA remains intact and properly encapsulated after mixing and storage?',
  },
  {
    id: 2,
    title: 'Distribution & Cellular Uptake',
    subtitle: 'Surface chemistry guides cell entry',
    description:
      'Following administration, particles travel according to their size, surface charge, and route. Some bind to cell membranes and are internalized into endosomes rather than staying in circulation or clearing immediately.',
    designVariable: 'PEG-lipid density, particle size, and route of administration',
    checkQuestion: 'Which organs and cell types receive the particles—and which tissues are unintentionally exposed?',
  },
  {
    id: 3,
    title: 'Release & Protein Translation',
    subtitle: 'Endosomal escape activates the payload',
    description:
      'Inside the acidic endosome, ionizable lipids shift charge and help disrupt the endosomal membrane. Released mRNA then enters the cytosol, where cellular ribosomes translate it into the target protein.',
    designVariable: 'Ionizable lipid pKa, release kinetics, and intracellular degradation rate',
    checkQuestion: 'How much usable protein is produced per dose, and what adverse responses arise from the lipid carrier?',
  },
];

export const LNP_BENEFITS: string[] = [
  'Protects fragile mRNA during delivery.',
  'Can help the genetic instructions reach cells.',
  'Formulation can be adjusted for a particular application.',
];

export const LNP_QUESTIONS: string[] = [
  'How consistently can the particles be manufactured at scale?',
  'How stable are they during storage and transport?',
  'Where do particles travel in the body, and how quickly are they cleared?',
  'What adverse effects are observed, at what dose, and by which route?',
  'What evidence supports the proposed benefits for this specific formulation?',
];

export interface ExplorerPreset {
  id: string;
  label: string;
  description: string;
  params: Omit<ExplorerParams, 'activePreset'>;
}

export const EXPLORER_PRESETS: ExplorerPreset[] = [
  {
    id: 'baseline',
    label: 'Balanced Baseline',
    description: 'Typical conceptual reference formulation for intramuscular delivery.',
    params: {
      diameterNm: 85,
      pegMolPercent: 1.5,
      storageTempC: -20,
      ionizableRatio: 50,
      route: 'intramuscular',
    },
  },
  {
    id: 'high-stealth',
    label: 'High-PEG Circulation',
    description: 'Higher PEG shielding boosts physical stability but can impede cell uptake.',
    params: {
      diameterNm: 60,
      pegMolPercent: 4.2,
      storageTempC: -20,
      ionizableRatio: 45,
      route: 'intravenous',
    },
  },
  {
    id: 'ambient-stress',
    label: 'Warm Cold-Chain Test',
    description: 'Illustrates stability pressure when refrigeration fails during distribution.',
    params: {
      diameterNm: 110,
      pegMolPercent: 1.2,
      storageTempC: 20,
      ionizableRatio: 52,
      route: 'intramuscular',
    },
  },
  {
    id: 'rapid-release',
    label: 'High-Ionizable Load',
    description: 'Maximizes conceptual release potential while stressing safety margin and clearance.',
    params: {
      diameterNm: 95,
      pegMolPercent: 0.8,
      storageTempC: -70,
      ionizableRatio: 64,
      route: 'inhaled',
    },
  },
];

export const ROUTE_OPTIONS: Array<{
  id: RouteOfAdministration;
  label: string;
  context: string;
}> = [
  {
    id: 'intramuscular',
    label: 'Intramuscular',
    context: 'Localized injection depot with drainage to nearby lymph nodes; lower systemic shear stress.',
  },
  {
    id: 'intravenous',
    label: 'Intravenous',
    context: 'Direct bloodstream entry; strong sensitivity to size, protein corona formation, and liver clearance.',
  },
  {
    id: 'inhaled',
    label: 'Inhaled',
    context: 'Aerosolized airway delivery; shear stability, mucus penetration, and lung deposition become critical.',
  },
];

export interface DecisionPriority {
  id: DesignPriorityId;
  number: string;
  title: string;
  guidingQuestion: string;
  rationaleHint: string;
  suggestedEvidence: string[];
}

export const DECISION_PRIORITIES: DecisionPriority[] = [
  {
    id: 'delivery',
    number: '01',
    title: 'Improve delivery performance',
    guidingQuestion: 'What measurements would show that more target cells receive usable mRNA?',
    rationaleHint:
      'Focuses on payload potency per dose, tissue targeting, and lower required lipid exposure—at the risk of delaying broad toxicity or manufacturability work.',
    suggestedEvidence: [
      'Cell-type-specific protein expression assays',
      'Endosomal escape and intact mRNA recovery metrics',
    ],
  },
  {
    id: 'safety',
    number: '02',
    title: 'Strengthen safety evidence',
    guidingQuestion: 'What toxicity, distribution, and dose studies are needed?',
    rationaleHint:
      'Prioritizes early identification of off-target accumulation, inflammatory reactions, and clearance windows before scaling or optimizing potency.',
    suggestedEvidence: [
      'Multi-dose biodistribution and clearance profiles',
      'Route-specific acute and repeat-dose toxicology studies',
    ],
  },
  {
    id: 'storage',
    number: '03',
    title: 'Improve storage and transport',
    guidingQuestion: 'How would stability be tested under realistic conditions?',
    rationaleHint:
      'Reduces cold-chain fragility and expands equitable access, though added stabilizers can alter release behavior or batch complexity.',
    suggestedEvidence: [
      'Accelerated thermal and freeze-thaw stress testing',
      'Time-course particle size, encapsulation, and potency retention',
    ],
  },
  {
    id: 'scaleup',
    number: '04',
    title: 'Scale up production',
    guidingQuestion:
      'How would the team check that particle size, composition, and performance remain consistent between batches?',
    rationaleHint:
      'Bridges lab prototypes and reliable clinical supply, but locks formulation variables early before all safety or stability questions are resolved.',
    suggestedEvidence: [
      'Batch-to-batch polydispersity and size distribution specs',
      'Analytical comparability assays linking lab and pilot lots',
    ],
  },
];

export interface RubricCriterion {
  id: string;
  label: string;
  description: string;
  metHint: string;
}

export const RUBRIC_CRITERIA: RubricCriterion[] = [
  {
    id: 'priority-justification',
    label: 'Priority & rationale',
    description: 'Selects one design priority and explains why it should come first.',
    metHint: 'Clear link between the chosen priority and the biotech company’s immediate risk.',
  },
  {
    id: 'benefit-clarity',
    label: 'Likely benefit',
    description: 'Identifies one concrete benefit tied directly to the proposed action.',
    metHint: 'Specific to mRNA-LNP performance, access, safety, or supply reliability.',
  },
  {
    id: 'trade-off-awareness',
    label: 'Key trade-off',
    description: 'Names a realistic cost, constraint, or competing risk deferred by this choice.',
    metHint: 'Avoids claiming a “win-win” with no downside or opportunity cost.',
  },
  {
    id: 'two-evidence-types',
    label: 'Two distinct evidence types',
    description: 'Specifies two different measurements, assays, or studies before wider use.',
    metHint: 'Names what to measure rather than saying “run more tests.”',
  },
  {
    id: 'lifecycle-rigor',
    label: 'Deployment & lifecycle check',
    description: 'Connects lab results to real-world handling, batch consistency, or human exposure.',
    metHint: 'Recognizes that nanoscale behavior must hold beyond controlled benchtop conditions.',
  },
];

export interface ComparisonCaseSummary {
  id: 'lnp' | 'catalysis' | 'coatings';
  title: string;
  sector: string;
  summary: string;
  keyCheckpoints: string[];
  imageSrc?: string;
  imageAlt?: string;
}

export const COMPARISON_CASES: ComparisonCaseSummary[] = [
  {
    id: 'lnp',
    title: 'Lipid Nanoparticles',
    sector: 'Medicine & mRNA Delivery',
    summary:
      'Self-assembled lipid carriers encapsulate and protect fragile mRNA, helping genetic instructions enter target cells and translate into a desired protein.',
    keyCheckpoints: [
      'Formulation potency and route-dependent distribution',
      'Storage stability and cold-chain resilience',
      'Dose-response safety and batch comparability',
    ],
  },
  {
    id: 'catalysis',
    title: 'Industrial Catalysis',
    sector: 'Chemical Manufacturing',
    summary:
      'Nanostructured catalysts can provide substantial reactive surface area, potentially improving reaction rates or selectivity.',
    keyCheckpoints: [
      'Catalyst lifetime and deactivation rate',
      'Particle recovery and regeneration efficiency',
      'Worker exposure and release into waste streams',
    ],
    imageSrc: CATALYSIS_IMAGE_SRC,
    imageAlt: 'Scientific illustration of nanostructured catalyst particles supported on a porous ceramic honeycomb',
  },
  {
    id: 'coatings',
    title: 'Advanced Coatings & Electronics',
    sector: 'Materials & Devices',
    summary:
      'Nanoscale materials can contribute to specialized optical, electrical, or surface properties.',
    keyCheckpoints: [
      'Functional durability under wear and weather',
      'Device repairability and end-of-life disposal',
      'Possible particle release during manufacture or use',
    ],
    imageSrc: COATINGS_IMAGE_SRC,
    imageAlt: 'Isometric scientific cross-section showing layered nanoscale optical coatings over a silicon and glass substrate',
  },
];

export interface MatrixRow {
  id: string;
  dimension: string;
  category: Exclude<MatrixFilter, 'all'>;
  lnp: string;
  catalysis: string;
  coatings: string;
  guidingQuestion: string;
}

export const COMPARISON_MATRIX_ROWS: MatrixRow[] = [
  {
    id: 'scale-mechanism',
    dimension: 'Why nanoscale matters',
    category: 'performance',
    lnp: 'Size and lipid surface chemistry govern particle stability, biodistribution, cell uptake, and endosomal release.',
    catalysis: 'High surface-to-volume ratio exposes more active sites, accelerating reaction rates or improving selectivity.',
    coatings: 'Thin layered or patterned nanostructures tune light refraction, conductivity, wettability, or wear resistance.',
    guidingQuestion: 'Where does the nanoscale feature genuinely outperform a bulk or microscale alternative?',
  },
  {
    id: 'performance-metrics',
    dimension: 'Core performance evidence',
    category: 'performance',
    lnp: 'Intact mRNA encapsulation, target-cell protein expression, and duration of therapeutic effect by route.',
    catalysis: 'Turnover frequency, target-product selectivity, catalyst lifetime, and resistance to sintering or fouling.',
    coatings: 'Optical/electrical specification retention, adhesion, scratch resistance, and performance under aging cycles.',
    guidingQuestion: 'Are laboratory performance gains maintained under realistic operating stress and duration?',
  },
  {
    id: 'human-exposure',
    dimension: 'Human & worker exposure',
    category: 'safety',
    lnp: 'Intentional patient dosing requires mapping tissue distribution, clearance speed, and dose-dependent adverse effects.',
    catalysis: 'Potential inhalation or dermal exposure for workers during catalyst synthesis, loading, cleaning, or replacement.',
    coatings: 'Aerosol or dust release for manufacturing staff, plus potential consumer contact if coatings abrade or peel.',
    guidingQuestion: 'Who is exposed, by what route, and how do exposure limits compare between intentional and unintended contact?',
  },
  {
    id: 'batch-consistency',
    dimension: 'Manufacturing & recovery',
    category: 'safety',
    lnp: 'Tight control of particle size, polydispersity, and lipid composition across batches during clinical scale-up.',
    catalysis: 'Reproducible pore/particle dispersion plus practical recovery and reactivation to avoid costly material loss.',
    coatings: 'Uniform film thickness and defect-free adhesion at production speed without high scrap or solvent waste.',
    guidingQuestion: 'What analytical drift signal would force a production line to pause or reject a batch?',
  },
  {
    id: 'environmental-fate',
    dimension: 'Environmental fate & waste',
    category: 'lifecycle',
    lnp: 'Biodegradation of lipid components, pharmaceutical waste handling, and cold-chain energy footprint.',
    catalysis: 'Risk of nanostructured metals leaching into process wastewater, exhaust gas, or spent-catalyst tailings.',
    coatings: 'Abrasion shedding during service life and persistence or toxicity during shredding, landfilling, or incineration.',
    guidingQuestion: 'If particles escape their intended enclosure, how do they transform, persist, or travel in ecosystems?',
  },
  {
    id: 'end-of-life',
    dimension: 'Repairability & full lifecycle',
    category: 'lifecycle',
    lnp: 'Single-use sterile delivery packaging, expired stock disposal during cold-chain breaks, and equitable distribution.',
    catalysis: 'Spent catalyst recycling, critical metal recovery, and total energy saved versus synthesis footprint.',
    coatings: 'Ability to repair or strip coated parts without destroying the underlying device, plus e-waste recyclability.',
    guidingQuestion: 'Does the full lifecycle benefit outweigh the manufacturing energy, waste, and end-of-life burden?',
  },
];

export interface EvidencePillar {
  id: PillarId;
  title: string;
  question: string;
  items: Array<{ id: string; label: string }>;
}

export const EVIDENCE_PILLARS: EvidencePillar[] = [
  {
    id: 'performance',
    title: 'Performance',
    question: 'Does the nanoscale advantage work reliably outside ideal lab conditions?',
    items: [
      { id: 'perf-1', label: 'Benchmarked against a non-nano or existing standard alternative' },
      { id: 'perf-2', label: 'Measured under realistic route, temperature, or operational stress' },
      { id: 'perf-3', label: 'Verified durability, lifetime, or potency retention over time' },
    ],
  },
  {
    id: 'human-exposure',
    title: 'Human exposure',
    question: 'Are intended and unintended exposure pathways mapped with dose limits?',
    items: [
      { id: 'exp-1', label: 'Toxicity and adverse-effect data by relevant route and dose' },
      { id: 'exp-2', label: 'Distribution, accumulation, and clearance profile documented' },
      { id: 'exp-3', label: 'Worker handling controls and protective measures specified' },
    ],
  },
  {
    id: 'environmental-fate',
    title: 'Environmental fate',
    question: 'Where do particles go if released during production, use, or disposal?',
    items: [
      { id: 'env-1', label: 'Monitoring plan for wastewater, air, or wear-debris release' },
      { id: 'env-2', label: 'Persistence, transformation, and leaching behavior evaluated' },
      { id: 'env-3', label: 'Safe containment or capture protocols for end-of-life waste' },
    ],
  },
  {
    id: 'manufacturing',
    title: 'Manufacturing consistency',
    question: 'Can every production lot reproduce the tested material reliably?',
    items: [
      { id: 'mfg-1', label: 'Lot-to-lot specifications for size, surface chemistry, and composition' },
      { id: 'mfg-2', label: 'Analytical comparability demonstrated from lab batch to pilot scale' },
      { id: 'mfg-3', label: 'Clear rejection criteria when particle properties drift out of range' },
    ],
  },
  {
    id: 'lifecycle',
    title: 'Full product lifecycle',
    question: 'Do total societal and operational benefits hold from raw input to disposal?',
    items: [
      { id: 'life-1', label: 'Storage, transport, and energy footprint assessed realistically' },
      { id: 'life-2', label: 'Recovery, regeneration, or repairability pathway planned' },
      { id: 'life-3', label: 'Post-deployment monitoring and incident-reporting plan established' },
    ],
  },
];
