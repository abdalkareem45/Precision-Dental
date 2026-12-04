export type LectureId =
  | 'lecture-17'
  | 'lecture-18'
  | 'lecture-19'
  | 'lecture-20'
  | 'lecture-21'
  | 'lecture-22';

export interface QuizOption {
  id: string;
  label: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  clinicalContext: string;
  options: QuizOption[];
  correctOptionId: string;
  rationale: string;
}

export interface LectureMeta {
  id: LectureId;
  number: number;
  shortTitle: string;
  title: string;
  lecturer: string;
  stage: string;
  objectives: string[];
  sandbox3DCount: number;
  sandbox2DCount: number;
  references: string[];
  quiz: QuizQuestion[];
}
