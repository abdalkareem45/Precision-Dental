export type LectureId =
  | 'lec-11'
  | 'lec-12'
  | 'lec-13-14'
  | 'lec-15'
  | 'lec-16'
  | 'lec-17'
  | 'lec-18'
  | 'lec-19'
  | 'lec-20'
  | 'lec-21'
  | 'lec-22'
  | 'lec-23';

export interface LectureMeta {
  id: LectureId;
  tabLabel: string;
  number: number;
  moduleNumber: string;
  title: string;
  shortTitle: string;
  lecturer: string;
  sourcePdf: string;
  sourcePdfUrl: string;
  pageCount: number;
  clinicalFocus: string;
  learningObjectives: string[];
  sandbox3DCount: number;
  sandbox2DCount: number;
  sandbox3DTitles: string[];
  sandbox2DTitles: string[];
}

export interface QuizOption {
  id: string;
  text: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: QuizOption[];
  correctOptionId: string;
  explanation: string;
  sourceRef: string;
}

export interface LectureModuleProps {
  isDark: boolean;
  onCompleteQuiz?: (lectureId: LectureId, score: number, total: number) => void;
}
