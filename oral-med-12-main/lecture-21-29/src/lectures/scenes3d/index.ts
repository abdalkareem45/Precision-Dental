import type { Sandbox3DConfig } from '../../types/lecture';
import { lec21MucosaMelanin3D, lec21OralPigmentArch3D } from './lec21Scenes';
import { lec22ScreeningAids3D, lec22TorsTreatment3D } from './lec22Scenes';
import { lec23Carcinogenesis3D, lec23LymphaticTnm3D } from './lec23Scenes';
import { lec24NormalVariantsArch3D, lec24ReactiveGingival3D } from './lec24Scenes';
import { lec25SoftTissueTumors3D, lec25VascularDiascopy3D } from './lec25Scenes';
import { lec26BoneRemodeling3D, lec26JawCystTumor3D } from './lec26Scenes';
import { lec27AutoimmuneTarget3D, lec27SclerodermaPdl3D } from './lec27Scenes';
import { lec28RaVsOaHands3D, lec28TmjRa3D } from './lec28Scenes';
import { lec29IbdWallMirror3D, lec29NeuroMyelin3D } from './lec29Scenes';

export const SANDBOXES_3D_BY_ID: Record<string, Sandbox3DConfig> = {
  [lec21MucosaMelanin3D.id]: lec21MucosaMelanin3D,
  [lec21OralPigmentArch3D.id]: lec21OralPigmentArch3D,
  [lec22ScreeningAids3D.id]: lec22ScreeningAids3D,
  [lec22TorsTreatment3D.id]: lec22TorsTreatment3D,
  [lec23Carcinogenesis3D.id]: lec23Carcinogenesis3D,
  [lec23LymphaticTnm3D.id]: lec23LymphaticTnm3D,
  [lec24NormalVariantsArch3D.id]: lec24NormalVariantsArch3D,
  [lec24ReactiveGingival3D.id]: lec24ReactiveGingival3D,
  [lec25VascularDiascopy3D.id]: lec25VascularDiascopy3D,
  [lec25SoftTissueTumors3D.id]: lec25SoftTissueTumors3D,
  [lec26JawCystTumor3D.id]: lec26JawCystTumor3D,
  [lec26BoneRemodeling3D.id]: lec26BoneRemodeling3D,
  [lec27AutoimmuneTarget3D.id]: lec27AutoimmuneTarget3D,
  [lec27SclerodermaPdl3D.id]: lec27SclerodermaPdl3D,
  [lec28TmjRa3D.id]: lec28TmjRa3D,
  [lec28RaVsOaHands3D.id]: lec28RaVsOaHands3D,
  [lec29IbdWallMirror3D.id]: lec29IbdWallMirror3D,
  [lec29NeuroMyelin3D.id]: lec29NeuroMyelin3D,
};
