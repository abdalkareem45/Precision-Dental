import type { ReactNode } from 'react';

export type LectureId =
  | 'lecture-1'
  | 'lecture-2'
  | 'lecture-3'
  | 'lecture-4'
  | 'lecture-5'
  | 'lecture-6'
  | 'lecture-7';

export interface QuizOption {
  id: string;
  label: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: QuizOption[];
  correctOptionId: string;
  explanation: string;
}

export interface LectureMeta {
  id: LectureId;
  number: number;
  shortTitle: string;
  title: string;
  instructor: string;
  courseLabel: string;
  objectives: string[];
  summary: string;
  referencesNote: string;
}

export interface ThreeCameraPreset {
  id: string;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface SandboxSectionProps {
  id: string;
  kind: '3D Sandbox' | '2D Sandbox';
  indexLabel: string;
  title: string;
  subtitle: string;
  learningPoint: string;
  children: ReactNode;
}
