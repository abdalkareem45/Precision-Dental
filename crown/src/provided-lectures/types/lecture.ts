export type LectureId = 'lecture-1' | 'lecture-2' | 'lecture-3';

export type ThemeMode = 'light' | 'dark';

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
  sourcePage: string;
}

export interface LectureMeta {
  id: LectureId;
  number: number;
  shortLabel: string;
  title: string;
  subtitle: string;
  lecturer: string;
  objectives: string[];
  sandboxSummary: string;
}
