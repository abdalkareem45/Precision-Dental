export type LectureNumber = 10 | 11 | 12 | 13 | 14 | 15 | 16;

export interface QuizOption {
  id: string;
  label: string;
  text: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: QuizOption[];
  correctOptionId: string;
  explanation: string;
  sourceNote: string;
}

export interface LectureMeta {
  id: string;
  number: LectureNumber;
  shortLabel: string;
  title: string;
  subtitle: string;
  lecturer: string;
  objectives: string[];
  sandboxes3dCount: number;
  sandboxes2dCount: number;
  quiz: QuizQuestion[];
}

export interface ThreeCameraPreset {
  id: string;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}
