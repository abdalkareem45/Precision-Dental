import type { ThreeSandboxConfig } from '../../../types/lecture';
import { LEC1_SCENES, LEC2_SCENES, LEC3_SCENES } from './lec1To3Scenes';
import { LEC4_SCENES, LEC5_SCENES, LEC6_SCENES } from './lec4To6Scenes';
import { LEC7_SCENES, LEC8_SCENES } from './lec7To8Scenes';
import { LEC9_SCENES, LEC10_SCENES } from './lec9To10Scenes';

const ALL_3D_SANDBOXES: Record<number, [ThreeSandboxConfig, ThreeSandboxConfig]> = {
  1: LEC1_SCENES,
  2: LEC2_SCENES,
  3: LEC3_SCENES,
  4: LEC4_SCENES,
  5: LEC5_SCENES,
  6: LEC6_SCENES,
  7: LEC7_SCENES,
  8: LEC8_SCENES,
  9: LEC9_SCENES,
  10: LEC10_SCENES,
};

export function getLecture3DSandboxes(lectureId: number): [ThreeSandboxConfig, ThreeSandboxConfig] {
  return ALL_3D_SANDBOXES[lectureId] ?? LEC1_SCENES;
}
