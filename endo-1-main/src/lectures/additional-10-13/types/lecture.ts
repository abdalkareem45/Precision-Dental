export type LectureId = 'lecture-10' | 'lecture-11' | 'lecture-12' | 'lecture-13';

export interface SandboxDescriptor {
  id: string;
  kind: '3D' | '2D';
  title: string;
  subtitle: string;
}

export interface LectureMeta {
  id: LectureId;
  number: number;
  shortTabLabel: string;
  title: string;
  subtitle: string;
  audience: string;
  objectives: string[];
  sandboxes: SandboxDescriptor[];
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: { id: string; text: string }[];
  correctOptionId: string;
  explanation: string;
}
