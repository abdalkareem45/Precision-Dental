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
  shortTab: string;
  title: string;
  lecturer: string;
  sourcePdfName: string;
  sourcePdfPath: string;
  summary: string;
  objectives: string[];
  sandbox3dTitles: [string, string];
  sandbox2dTitles: [string, string, string, string];
  quiz: QuizQuestion[];
}
