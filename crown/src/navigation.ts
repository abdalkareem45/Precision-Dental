import { VIRTUAL_LAB_LECTURES, type LectureId } from './lectures/virtual-lab/registry';

export const FOUNDATION_LECTURES = [
  { id: 'lec1', title: 'Foundations of Fixed Prosthodontics & Tooth Loss Sequelae', numberLabel: 'Lecture 01', summary: 'Fixed prosthodontic restorations, bridge terminology, and the consequences of unreplaced tooth loss.' },
  { id: 'lec2', title: 'Fixed Partial Dentures: Indications, Contraindications & Bridge Designs', numberLabel: 'Lecture 02', summary: 'FPD indications, contraindications, tooth reduction, force transmission, and bridge designs.' },
  { id: 'lec3', title: 'Evaluation & Selection of Abutment Teeth', numberLabel: 'Lecture 03', summary: 'Abutment evaluation, root configuration, crown-to-root ratios, and Ante’s Law.' },
] as const;

export const CROWN_LECTURES = [...FOUNDATION_LECTURES, ...VIRTUAL_LAB_LECTURES];
export type FoundationId = typeof FOUNDATION_LECTURES[number]['id'];
export type CrownLectureId = FoundationId | LectureId;
export type CrownPage = CrownLectureId | 'overview';

export function lectureHash(id: CrownPage): string {
  return id === 'overview' ? '#' : `#lecture-${id.replace(/^lec-?0?/, '')}`;
}

export function pageFromHash(hash: string): CrownPage {
  const normalized = hash.toLowerCase();
  return CROWN_LECTURES.find(lecture =>
    lectureHash(lecture.id) === normalized
    || `#${lecture.id}` === normalized
    || `#lecture-${lecture.id.replace(/^lec-?/, '')}` === normalized
  )?.id ?? 'overview';
}

export function isFoundation(id: CrownPage): id is FoundationId {
  return FOUNDATION_LECTURES.some(lecture => lecture.id === id);
}

export function isVirtualLab(id: CrownPage): id is LectureId {
  return VIRTUAL_LAB_LECTURES.some(lecture => lecture.id === id);
}
