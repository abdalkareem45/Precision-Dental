import type { LectureTab } from './types/ortho';

export const additionalLectures = [
  { id: 'lecture-4', number: 4, title: 'Temporomandibular Disorders (TMDs)' },
  { id: 'lecture-5', number: 5, title: 'Lateral Cephalometrics' },
  { id: 'lecture-6', number: 6, title: 'Orthopantomogram (OPG)' },
  { id: 'lecture-7', number: 7, title: 'Orthodontic Study Models & Analyses' },
] as const;

export const orthodonticsStudioLectures = [
  { id: 'lecture-8', number: 8, title: 'Photography and Three Dimensional Imaging' },
  { id: 'lecture-9', number: 9, title: 'Orthodontic Treatment Planning' },
  { id: 'lecture-10', number: 10, title: 'Orthodontic Treatment for Medically Compromised Patients' },
  { id: 'lecture-11', number: 11, title: 'Orthodontic Indices (IOTN, PAR, ICON & Treatment Effects)' },
  { id: 'lecture-12', number: 12, title: 'Space Analysis (Mixed & Permanent Dentition)' },
  { id: 'lecture-13', number: 13, title: 'Serial Extraction (Guided Eruption)' },
  { id: 'lecture-14', number: 14, title: 'Teeth Extraction in Orthodontics' },
  { id: 'lecture-15', number: 15, title: 'Methods of Space Creation and Closure (Crowding & Spacing)' },
  { id: 'lecture-16', number: 16, title: 'Etiology of Malocclusion — Localized Factors' },
  { id: 'lecture-17', number: 17, title: 'Crossbite Classification, Functional Shifts & Expansion Mechanics' },
  { id: 'lecture-18', number: 18, title: 'Vertical Plane Discrepancies: Deep Bite' },
  { id: 'lecture-19', number: 19, title: 'Vertical Plane Discrepancies: Open Bite' },
  { id: 'lecture-20', number: 20, title: 'Cleft Lip and Palate: Epidemiology, Embryology & Features' },
  { id: 'lecture-21', number: 21, title: 'Treatment of Cleft Lip and Palate (Birth to Young Adulthood)' },
  { id: 'lecture-23', number: 23, title: 'Treatment of Class I Malocclusion (Crowding, Spacing, Rotations & Bimaxillary)' },
  { id: 'lecture-24', number: 24, title: 'Treatment of Class III Malocclusion' },
  { id: 'lecture-25', number: 25, title: 'Treatment of Class II Division 1 Malocclusion' },
  { id: 'lecture-26', number: 26, title: 'Treatment of Class II Division 2 Malocclusion' },
  { id: 'lecture-27', number: 27, title: 'Treatment of Adult & Periodontal Orthodontic Problems' },
  { id: 'lecture-28', number: 28, title: 'Orthognathic Surgery: Planning, Osteotomies & Timing' },
  { id: 'lecture-29', number: 29, title: 'Digital Orthodontics: IOS, Clear Aligners & CAD/CAM Brackets' },
  { id: 'lecture-30', number: 30, title: 'Aberrant Position of the Maxillary Canine: Localization & Management' },
] as const;

export const allAdditionalLectures = [...additionalLectures, ...orthodonticsStudioLectures] as const;

export type OrthodonticsStudioLectureTab = (typeof orthodonticsStudioLectures)[number]['id'];

export function isOrthodonticsStudioLectureId(id: string): id is OrthodonticsStudioLectureTab {
  return orthodonticsStudioLectures.some(lecture => lecture.id === id);
}

export const tabHashes: Record<LectureTab, string> = {
  overview: '#',
  lecture1_2: '#lecture-1',
  lecture3: '#lecture-3',
  'lecture-4': '#lecture-4',
  'lecture-5': '#lecture-5',
  'lecture-6': '#lecture-6',
  'lecture-7': '#lecture-7',
  'lecture-8': '#lecture-8',
  'lecture-9': '#lecture-9',
  'lecture-10': '#lecture-10',
  'lecture-11': '#lecture-11',
  'lecture-12': '#lecture-12',
  'lecture-13': '#lecture-13',
  'lecture-14': '#lecture-14',
  'lecture-15': '#lecture-15',
  'lecture-16': '#lecture-16',
  'lecture-17': '#lecture-17',
  'lecture-18': '#lecture-18',
  'lecture-19': '#lecture-19',
  'lecture-20': '#lecture-20',
  'lecture-21': '#lecture-21',
  'lecture-23': '#lecture-23',
  'lecture-24': '#lecture-24',
  'lecture-25': '#lecture-25',
  'lecture-26': '#lecture-26',
  'lecture-27': '#lecture-27',
  'lecture-28': '#lecture-28',
  'lecture-29': '#lecture-29',
  'lecture-30': '#lecture-30',
  '3d_lab': '#3d-lab',
  cases: '#cases',
  quiz: '#quiz',
};

export function tabFromHash(hash: string): LectureTab {
  if (hash === '#lecture-2' || hash === '#lecture1_2') return 'lecture1_2';
  if (hash === '#lecture3') return 'lecture3';
  return (Object.keys(tabHashes) as LectureTab[]).find(tab => tabHashes[tab] === hash) ?? 'overview';
}

export function isAdditionalLecture(tab: LectureTab): tab is typeof additionalLectures[number]['id'] {
  return additionalLectures.some(lecture => lecture.id === tab);
}

export function isOrthodonticsStudioLecture(tab: LectureTab): tab is OrthodonticsStudioLectureTab {
  return isOrthodonticsStudioLectureId(tab);
}
