export type LectureId =
  | 'lec-10'
  | 'lec-11'
  | 'lec-12'
  | 'lec-13'
  | 'lec-14'
  | 'lec-15'
  | 'lec-16'
  | 'lec-17'
  | 'lec-18'
  | 'lec-19'
  | 'lec-20'
  | 'lec-21'
  | 'lec-22'
  | 'lec-23'
  | 'lec-24'
  | 'lec-25';

export type ThreeSceneFamily =
  | 'tooth-caries-crystal'
  | 'biofilm-microbiology'
  | 'laser-optics'
  | 'hygiene-ergonomics'
  | 'saliva-fluoride-systemic'
  | 'counseling-diet-ecology';

export interface ThreeControlSpec {
  id: string;
  label: string;
  unit?: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
}

export interface ThreeToggleOption {
  id: string;
  label: string;
}

export interface Sandbox3DSpec {
  id: string;
  title: string;
  subtitle: string;
  learningGoal: string;
  family: ThreeSceneFamily;
  variant: string;
  initialPromptHint: string;
  slider: ThreeControlSpec;
  secondarySlider?: ThreeControlSpec;
  modes: ThreeToggleOption[];
  partInspectorNotes: Record<string, string>;
}

export interface Sandbox2DSpec {
  id: string;
  title: string;
  subtitle: string;
  widgetKey: string;
  learningGoal: string;
}

export interface KeyVisualConcept {
  id: string;
  title: string;
  metric?: string;
  summary: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: { id: string; text: string }[];
  correctOptionId: string;
  explanation: string;
}

export interface LectureData {
  id: LectureId;
  number: number;
  shortLabel: string;
  title: string;
  arabicTitle: string;
  lecturer: string;
  sourceLabel: string;
  pdfPath: string;
  category: string;
  objectives: string[];
  keyConcepts: KeyVisualConcept[];
  clinicalCaution: string;
  sandboxes3D: [Sandbox3DSpec, Sandbox3DSpec];
  sandboxes2D: [Sandbox2DSpec, Sandbox2DSpec, Sandbox2DSpec, Sandbox2DSpec];
  quiz: QuizQuestion[];
}
