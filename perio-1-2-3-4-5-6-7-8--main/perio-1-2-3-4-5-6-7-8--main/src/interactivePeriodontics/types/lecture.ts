export type LectureId =
  | 'lec-1-wound-healing'
  | 'lec-2-occlusal-trauma'
  | 'lec-3-regeneration-gtr'
  | 'lec-4-surgical-flaps'
  | 'lec-5-suturing-dressings'
  | 'lec-6-plastic-surgery'
  | 'lec-7-smile-depigmentation'
  | 'lec-8-peri-implant';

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

export interface LectureDefinition {
  id: LectureId;
  shortLabel: string;
  numberLabel: string;
  title: string;
  subtitle: string;
  sourceRef: string;
  objectives: string[];
  keyTakeaways: {
    term: string;
    detail: string;
  }[];
  quiz: QuizQuestion[];
}
