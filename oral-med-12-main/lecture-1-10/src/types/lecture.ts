import type * as THREE from 'three';

export interface ThreePartInfo {
  id: string;
  label: string;
  role: string;
  clinicalNote: string;
}

export interface ThreeControlOption {
  value: string;
  label: string;
}

export interface ThreeSceneState {
  mode: string;
  intensity: number;
  cutaway: boolean;
  animateFlow: boolean;
}

export interface ThreeSandboxConfig {
  id: string;
  title: string;
  subtitle: string;
  objectiveTag: string;
  interactionHint: string;
  modeLabel: string;
  modes: ThreeControlOption[];
  defaultMode: string;
  intensityLabel?: string;
  intensityMin?: number;
  intensityMax?: number;
  intensityUnit?: string;
  defaultIntensity?: number;
  supportsCutaway?: boolean;
  cutawayLabel?: string;
  supportsAnimation?: boolean;
  animationLabel?: string;
  nonWebglSummary: string;
  buildScene: (
    root: THREE.Group,
    state: ThreeSceneState,
    isDark: boolean,
  ) => {
    parts: ThreePartInfo[];
    clickableMeshes: THREE.Object3D[];
    update: (elapsed: number, dt: number, state: ThreeSceneState) => void;
    statusReadout: (state: ThreeSceneState) => string;
  };
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: { id: string; text: string }[];
  correctOptionId: string;
  explanation: string;
}

export interface LectureMetadata {
  id: number;
  code: string;
  shortTitle: string;
  title: string;
  lecturer: string;
  sourcePdf: string;
  pageCount: number;
  focusArea: string;
  objectives: string[];
  sandbox3dTitles: [string, string];
  sandbox2dTitles: [string, string, string, string];
  quiz: QuizQuestion[];
}

export interface LectureProgress {
  exploredSandboxes: Record<string, boolean>;
  quizScores: Record<number, { correct: number; total: number }>;
}
