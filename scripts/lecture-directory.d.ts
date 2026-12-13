export interface LectureDirectoryItem {
  id?: string | number;
  target?: string | number;
  number?: number;
  badge?: string;
  href?: string;
  title: string;
  summary?: string;
  unavailable?: boolean;
}

export function createLectureDirectory(
  react: { createElement: (...args: any[]) => any },
  subject: string,
  lectures: LectureDirectoryItem[],
  onSelect: (lecture: LectureDirectoryItem) => void,
): any;