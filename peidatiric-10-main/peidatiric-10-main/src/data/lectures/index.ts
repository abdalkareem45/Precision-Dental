import type { LectureDefinition } from '../../types/lecture';
import { DISTURBANCES_AND_BEHAVIOR_LECTURES } from './disturbancesAndBehaviorData';
import { PHARMACOLOGY_AND_PERIO_LECTURES } from './pharmacologyAndPerioData';
import { SHCN_AND_ADVANCES_LECTURES } from './shcnAndAdvancesData';

export const LECTURES_12_TO_25: LectureDefinition[] = [
  ...DISTURBANCES_AND_BEHAVIOR_LECTURES,
  ...PHARMACOLOGY_AND_PERIO_LECTURES,
  ...SHCN_AND_ADVANCES_LECTURES,
].sort((a, b) => a.number - b.number);
