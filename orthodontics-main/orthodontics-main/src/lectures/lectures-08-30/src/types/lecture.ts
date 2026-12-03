export type ModuleCategory =
  | 'diagnostics'
  | 'planning-space'
  | 'extractions-etiology'
  | 'transverse-vertical'
  | 'craniofacial-anomalies'
  | 'malocclusions'
  | 'advanced-digital';

export type ThreeSceneKind =
  | 'arch-occlusion'
  | 'craniofacial-ceph'
  | 'imaging-tomography'
  | 'biomechanics-force'
  | 'embryology-eruption'
  | 'bracket-indices';

export interface ThreeControlSlider {
  type: 'slider';
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  unit?: string;
  defaultValue: number;
}

export interface ThreeControlToggle {
  type: 'toggle';
  id: string;
  label: string;
  defaultValue: boolean;
}

export interface ThreeControlSelect {
  type: 'select';
  id: string;
  label: string;
  options: { value: string; label: string }[];
  defaultValue: string;
}

export type ThreeControlDef =
  | ThreeControlSlider
  | ThreeControlToggle
  | ThreeControlSelect;

export interface ThreePreset {
  id: string;
  label: string;
  values: Record<string, number | boolean | string>;
}

export interface ThreeSandboxConfig {
  id: string;
  title: string;
  subtitle: string;
  sceneKind: ThreeSceneKind;
  mode: string;
  cameraPreset: {
    position: [number, number, number];
    target: [number, number, number];
  };
  controls: ThreeControlDef[];
  presets: ThreePreset[];
  clinicalNote: string;
}

// ---------- 2D Sandbox Config Types ----------

export interface DiagramHotspot {
  id: string;
  label: string;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  title: string;
  detail: string;
  metric?: string;
}

export interface DiagramLayerMode {
  id: string;
  label: string;
  summary: string;
  visualPreset: string;
  metrics: { label: string; value: string; status?: 'normal' | 'warning' | 'alert' }[];
}

export interface Diagram2DConfig {
  kind: 'diagram';
  id: string;
  title: string;
  subtitle: string;
  diagramType:
    | 'extraoral-nhp'
    | 'facial-thirds'
    | 'edge-centroid'
    | 'parallax-slob'
    | 'anterior-seal'
    | 'cleft-classification'
    | 'space-factors'
    | 'root-resorption-wsl'
    | 'crossbite-mechanics'
    | 'openbite-etiology'
    | 'canine-prognosis'
    | 'adult-perio-balance'
    | 'osteotomy-cuts'
    | 'digital-workflow'
    | 'blanch-frenum'
    | 'serial-extraction-arch'
    | 'extraction-rules'
    | 'medical-risk-zones'
    | 'treatment-pillars';
  modes: DiagramLayerMode[];
  hotspots: DiagramHotspot[];
}

export interface CalculatorField {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  unit: string;
  defaultValue: number;
}

export interface Calculator2DConfig {
  kind: 'calculator';
  id: string;
  title: string;
  subtitle: string;
  calculatorType:
    | 'radiation-dose'
    | 'space-analysis'
    | 'bolton-ratio'
    | 'par-score'
    | 'icon-score'
    | 'littles-index'
    | 'cleft-genetic-risk'
    | 'openbite-lever'
    | 'trauma-wait-time'
    | 'canine-prognosis-scorer'
    | 'screw-expansion-rate'
    | 'facial-thirds-ratio'
    | 'aligner-tracking-rate'
    | 'extraction-threshold'
    | 'surgical-prediction'
    | 'medical-prophylaxis-calc'
    | 'perio-force-guide'
    | 'incisor-torque-limit'
    | 'diastema-timing'
    | 'serial-root-timing'
    | 'deepbite-spee-calc'
    | 'class2-overjet-trauma';
  fields?: CalculatorField[];
  description: string;
}

export interface SequenceStep {
  id: string;
  stepLabel: string;
  title: string;
  timing: string;
  description: string;
  clinicalPearl: string;
  keyMetrics?: string[];
}

export interface SequenceTrack {
  id: string;
  label: string;
  steps: SequenceStep[];
}

export interface Sequence2DConfig {
  kind: 'sequence';
  id: string;
  title: string;
  subtitle: string;
  tracks: SequenceTrack[];
}

export interface DecisionOptionGroup {
  id: string;
  label: string;
  choices: { id: string; label: string }[];
}

export interface DecisionRuleOutcome {
  match: Record<string, string>; // key -> choice id or '*'
  headline: string;
  protocol: string;
  cautions: string[];
  badge: string;
}

export interface Decision2DConfig {
  kind: 'decision';
  id: string;
  title: string;
  subtitle: string;
  groups: DecisionOptionGroup[];
  rules: DecisionRuleOutcome[];
  fallbackOutcome: Omit<DecisionRuleOutcome, 'match'>;
}

export interface CompareItem {
  id: string;
  label: string;
  category: string;
  mechanism: string;
  indications: string[];
  limitations: string[];
  metrics: { label: string; value: string }[];
}

export interface Compare2DConfig {
  kind: 'compare';
  id: string;
  title: string;
  subtitle: string;
  items: CompareItem[];
}

export interface QuizOption {
  id: string;
  text: string;
  isCorrect: boolean;
  rationale: string;
}

export interface QuizQuestion {
  id: string;
  stem: string;
  scenario?: string;
  options: QuizOption[];
}

export interface Quiz2DConfig {
  kind: 'quiz';
  id: string;
  title: string;
  subtitle: string;
  questions: QuizQuestion[];
}

export type Sandbox2DConfig =
  | Diagram2DConfig
  | Calculator2DConfig
  | Sequence2DConfig
  | Decision2DConfig
  | Compare2DConfig
  | Quiz2DConfig;

export interface KeyConceptCard {
  id: string;
  title: string;
  summary: string;
  metrics?: string[];
}

export interface LectureDefinition {
  id: string; // e.g. 'lecture-8'
  number: number; // e.g. 8
  tabLabel: string; // concise tab label
  title: string;
  pdfFile: string;
  pdfHeaderNote: string;
  instructor: string;
  module: ModuleCategory;
  moduleLabel: string;
  objectives: string[];
  keyConcepts: KeyConceptCard[];
  sandboxes3D: ThreeSandboxConfig[]; // minimum 2
  sandboxes2D: Sandbox2DConfig[]; // minimum 4
  references: string[];
  clinicalReviewNote: string;
}
