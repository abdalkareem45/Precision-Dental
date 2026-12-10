export interface LectureShellItem {
  id: string;
  number: number;
  title: string;
  target?: string;
  unavailable?: boolean;
}

export interface LectureShellConfig {
  subject: string;
  subjectKey: string;
  allSubjectsHref?: string;
  count?: number;
  activeId?: string | null;
  activeTitle?: string;
  lectures: LectureShellItem[];
  tools?: LectureShellItem[];
  hideSelectors?: string[];
}

export function mountLectureShell(config: LectureShellConfig): () => void;
export function updateLectureShell(activeId: string | null, activeTitle?: string): void;