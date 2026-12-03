export type LectureNumber =
  | 12
  | 13
  | 14
  | 15
  | 16
  | 17
  | 18
  | 19
  | 20
  | 21
  | 22
  | 23
  | 24
  | 25;

export type Scene3DKey =
  | 'lec12-abscess-ludwig'
  | 'lec12-crown-root-anomalies'
  | 'lec13-dentin-enamel-defects'
  | 'lec13-tongue-frenum-agenesis'
  | 'lec14-operatory-frankl-triad'
  | 'lec14-euphemism-instrument-tray'
  | 'lec15-tsd-modeling-chair'
  | 'lec15-stabilization-papoose'
  | 'lec16-pediatric-airway-anatomy'
  | 'lec16-drug-routes-anatomy'
  | 'lec17-nitrous-oxide-unit'
  | 'lec17-sedation-deepening-ga'
  | 'lec18-child-periodontium-plaque'
  | 'lec18-acute-gingival-lesions'
  | 'lec19-pigo-crown-overgrowth'
  | 'lec19-bitewing-bone-loss'
  | 'lec20-lap-molar-incisor-arch'
  | 'lec20-frenectomy-stains-arch'
  | 'lec21-shcn-brushing-props'
  | 'lec21-radiograph-floss-shield'
  | 'lec22-down-fragilex-craniofacial'
  | 'lec22-cp-wheelchair-ergonomics'
  | 'lec23-optical-caries-probes'
  | 'lec23-polymer-bur-laser-prep'
  | 'lec24-niti-vs-ss-canal'
  | 'lec24-cc-lad-palatal-block'
  | 'lec25-physics-forceps-piezo'
  | 'lec25-sprg-nanocomposite-layers';

export interface CameraPreset3D {
  id: string;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface Mode3DOption {
  id: string;
  label: string;
  summary: string;
}

export interface Sandbox3DConfig {
  id: string;
  title: string;
  subtitle: string;
  sceneKey: Scene3DKey;
  objectiveTag: string;
  clinicalNote: string;
  sliderLabel: string;
  sliderUnit: string;
  sliderMin: number;
  sliderMax: number;
  sliderStep: number;
  sliderDefault: number;
  modes: Mode3DOption[];
  cameraPresets: CameraPreset3D[];
}

export type Diagram2DKind =
  | 'fascial-abscess'
  | 'tooth-defect-layers'
  | 'behavior-arena'
  | 'tsd-ladder'
  | 'airway-comparison'
  | 'n2o-machine-flow'
  | 'periodontium-lesions'
  | 'pigo-grading'
  | 'lap-bone-pattern'
  | 'shcn-brushing-holds'
  | 'craniofacial-oral-map'
  | 'optical-wavelength-penetration'
  | 'pain-gate-palatal'
  | 'bioactive-ion-layer';

export interface AnatomyHotspot {
  id: string;
  label: string;
  x: number; // 0..100 SVG viewBox percentage
  y: number; // 0..100 SVG viewBox percentage
  badge: string;
  detail: string;
  clinicalTip: string;
}

export interface AnatomyStateOption {
  id: string;
  label: string;
  description: string;
  highlightIds: string[];
  metricLabel: string;
  metricValue: string;
}

export interface Sandbox2DAnatomyMap {
  kind: 'anatomy-map';
  id: string;
  title: string;
  subtitle: string;
  diagramKind: Diagram2DKind;
  sliderLabel: string;
  sliderUnit: string;
  sliderMin: number;
  sliderMax: number;
  sliderStep: number;
  sliderDefault: number;
  states: AnatomyStateOption[];
  hotspots: AnatomyHotspot[];
}

export type SimulatorKind =
  | 'exfoliation-fluorosis-meter'
  | 'agenesis-discoloration-spectrum'
  | 'age-behavior-timeline'
  | 'home-restraint-timer'
  | 'npo-route-kinetics'
  | 'sedation-dose-reference'
  | 'plaque-hsv-timeline'
  | 'bitewing-cej-pigo-ruler'
  | 'papillon-lefevre-timeline'
  | 'water-fluoride-calculator'
  | 'shcn-caries-seizure-risk'
  | 'diagnostic-cutoff-meter'
  | 'niti-flex-oraverse-timer'
  | 'bulkfill-sdf-tact-meter';

export interface Sandbox2DSimulator {
  kind: 'simulator';
  id: string;
  title: string;
  subtitle: string;
  simulatorKind: SimulatorKind;
  safetyNote: string;
}

export interface MatrixComparisonItem {
  id: string;
  name: string;
  category: string;
  summary: string;
  indications: string[];
  contraindicationsOrCautions: string[];
  keyMetric: string;
}

export interface DecisionRulePrompt {
  id: string;
  scenario: string;
  recommendedItemId: string;
  rationale: string;
}

export interface Sandbox2DDecisionLab {
  kind: 'decision-lab';
  id: string;
  title: string;
  subtitle: string;
  modeLabel: string;
  items: MatrixComparisonItem[];
  scenarios: DecisionRulePrompt[];
}

export interface QuizOption {
  id: string;
  text: string;
  feedback: string;
}

export interface QuizQuestion {
  id: string;
  vignette: string;
  question: string;
  options: QuizOption[];
  correctOptionId: string;
  takeaway: string;
}

export interface Sandbox2DCaseQuiz {
  kind: 'case-quiz';
  id: string;
  title: string;
  subtitle: string;
  questions: QuizQuestion[];
}

export type Sandbox2DConfig =
  | Sandbox2DAnatomyMap
  | Sandbox2DSimulator
  | Sandbox2DDecisionLab
  | Sandbox2DCaseQuiz;

export interface LectureDefinition {
  number: LectureNumber;
  id: string;
  shortTitle: string;
  title: string;
  lecturer: string;
  moduleGroup: string;
  sourcePdfName: string;
  sourcePdfPath: string;
  learningObjectives: string[];
  sandboxes3D: [Sandbox3DConfig, Sandbox3DConfig];
  sandboxes2D: [
    Sandbox2DConfig,
    Sandbox2DConfig,
    Sandbox2DConfig,
    Sandbox2DConfig,
  ];
  keyTakeaways: string[];
  clinicalDisclaimer: string;
}
