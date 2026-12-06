import { LectureData, LectureId } from '../types/lecture';
import { LECTURES_10_TO_17 } from './lectures10to17';
import { LECTURES_18_TO_25 } from './lectures18to25';

export const ALL_LECTURES: LectureData[] = [
  ...LECTURES_10_TO_17,
  ...LECTURES_18_TO_25,
];

export const LECTURE_BY_ID: Record<LectureId, LectureData> = ALL_LECTURES.reduce(
  (acc, lec) => {
    acc[lec.id] = lec;
    return acc;
  },
  {} as Record<LectureId, LectureData>,
);
