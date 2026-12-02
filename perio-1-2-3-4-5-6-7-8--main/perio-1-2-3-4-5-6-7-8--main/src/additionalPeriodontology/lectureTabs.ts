import type { LectureId } from './types/lecture';

export const ADDITIONAL_LECTURE_TABS = [
  { id: 'additional_lecture_9', lectureId: 'lecture-1', number: 9 },
  { id: 'additional_lecture_10', lectureId: 'lecture-2', number: 10 },
  { id: 'additional_lecture_11', lectureId: 'lecture-3', number: 11 },
  { id: 'additional_lecture_12', lectureId: 'lecture-4', number: 12 },
  { id: 'additional_lecture_13', lectureId: 'lecture-5', number: 13 },
  { id: 'additional_lecture_14', lectureId: 'lecture-6', number: 14 },
  { id: 'additional_lecture_15', lectureId: 'lecture-7', number: 15 },
] as const satisfies readonly {
  id: `additional_lecture_${number}`;
  lectureId: LectureId;
  number: number;
}[];
