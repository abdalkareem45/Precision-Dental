import { LectureDefinition, ModuleCategory } from '../../types/lecture';
import { LECTURES_GROUP_1 } from './group1';
import { LECTURES_GROUP_2 } from './group2';
import { LECTURES_GROUP_3 } from './group3';
import { LECTURES_GROUP_4 } from './group4';

export interface ModuleFilterMeta {
  id: 'all' | ModuleCategory;
  label: string;
}

export const MODULE_FILTERS: ModuleFilterMeta[] = [
  { id: 'all', label: 'All 22 Lectures' },
  { id: 'diagnostics', label: 'Diagnostics & Indices (8–10)' },
  { id: 'planning-space', label: 'Planning, Space & Retention (11–13)' },
  { id: 'extractions-etiology', label: 'Local Etiology & Extractions (14–16)' },
  { id: 'transverse-vertical', label: 'Crossbite, Deep & Open Bite (17–19)' },
  { id: 'craniofacial-anomalies', label: 'Cleft Lip & Palate (20–21)' },
  { id: 'malocclusions', label: 'Cl I / II / III & Adult (23–27)' },
  { id: 'advanced-digital', label: 'Surgery, Digital & Canine (28–30)' },
];

export const ALL_LECTURES: LectureDefinition[] = [
  ...LECTURES_GROUP_1,
  ...LECTURES_GROUP_2,
  ...LECTURES_GROUP_3,
  ...LECTURES_GROUP_4,
].sort((a, b) => a.number - b.number);

export function findLectureById(id: string): LectureDefinition | undefined {
  return ALL_LECTURES.find((lec) => lec.id === id);
}
