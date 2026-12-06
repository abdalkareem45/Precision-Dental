import type * as THREE from 'three';

export interface CameraPreset {
  id: string;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface PartInspectionInfo {
  id: string;
  title: string;
  subtitle?: string;
  detail: string;
  clinicalNote?: string;
}

export interface Sandbox3DControlOption {
  id: string;
  label: string;
  summary: string;
}

export interface Sandbox3DState {
  modeId: string;
  sliderA: number; // 0..100 (e.g., Exploded separation / Progression / Severity)
  sliderB: number; // 0..100 (e.g., Secondary parameter: Stain / Flow / Articulation)
  toggleFlag: boolean;
}

export interface Scene3DHandle {
  updateState: (state: Sandbox3DState) => void;
  tick?: (dt: number, elapsed: number, state: Sandbox3DState) => void;
  dispose: () => void;
}

export interface Sandbox3DConfig {
  id: string;
  title: string;
  subtitle: string;
  badgeText: string;
  modeLabel: string;
  modes: Sandbox3DControlOption[];
  sliderALabel: string;
  sliderAUnit?: string;
  sliderBLabel?: string;
  sliderBUnit?: string;
  toggleLabel?: string;
  cameraPresets: CameraPreset[];
  accessibleSummary: string;
  buildScene: (
    scene: THREE.Scene,
    isSoftwareGl: boolean,
    isDark: boolean,
    onRequestRender: () => void
  ) => Scene3DHandle;
}

export type Sandbox2DType =
  | 'pathway-simulator'
  | 'differential-matrix'
  | 'anatomy-hotspot'
  | 'clinical-calculator'
  | 'staging-decision'
  | 'case-triage';

export interface LectureVisualFact {
  id: string;
  title: string;
  metric?: string;
  summary: string;
  clinicalPearl: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: { id: string; text: string }[];
  correctOptionId: string;
  explanation: string;
}

export interface LectureMeta {
  number: number; // 21..29
  id: string;
  shortTitle: string;
  fullTitle: string;
  lecturer: string;
  pdfFile: string;
  objectives: string[];
  visualFacts: LectureVisualFact[];
  sandbox3DIds: [string, string];
  sandbox2DIds: [string, string, string, string];
  quiz: QuizQuestion[];
  disclaimer: string;
}
