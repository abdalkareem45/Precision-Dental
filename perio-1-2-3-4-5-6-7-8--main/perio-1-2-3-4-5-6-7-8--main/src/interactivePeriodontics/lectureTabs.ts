import type { LectureId } from './types/lecture';

export const INTERACTIVE_PERIODONTICS_TABS = [
  { id: 'archive_lecture_16', lectureId: 'lec-1-wound-healing', number: 16 },
  { id: 'archive_lecture_17', lectureId: 'lec-2-occlusal-trauma', number: 17 },
  { id: 'archive_lecture_18', lectureId: 'lec-3-regeneration-gtr', number: 18 },
  { id: 'archive_lecture_19', lectureId: 'lec-4-surgical-flaps', number: 19 },
  { id: 'archive_lecture_20', lectureId: 'lec-5-suturing-dressings', number: 20 },
  { id: 'archive_lecture_21', lectureId: 'lec-6-plastic-surgery', number: 21 },
  { id: 'archive_lecture_22', lectureId: 'lec-7-smile-depigmentation', number: 22 },
  { id: 'archive_lecture_23', lectureId: 'lec-8-peri-implant', number: 23 },
] as const satisfies readonly {
  id: `archive_lecture_${number}`;
  lectureId: LectureId;
  number: number;
}[];
