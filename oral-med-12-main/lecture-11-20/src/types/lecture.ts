export type LectureId =
  | 'lec-11-12'
  | 'lec-12'
  | 'lec-13'
  | 'lec-15'
  | 'lec-16-17'
  | 'lec-18-19'
  | 'lec-20';

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: { id: string; text: string }[];
  correctOptionId: string;
  explanation: string;
}

export interface LectureMeta {
  id: LectureId;
  shortLabel: string;
  lectureNumber: string;
  title: string;
  lecturer: string;
  sourceFile: string;
  summary: string;
  objectives: string[];
  sandbox3dTitles: [string, string];
  sandbox2dTitles: [string, string, string, string];
  quiz: QuizQuestion[];
  references: string[];
  limitationsNote?: string;
}
