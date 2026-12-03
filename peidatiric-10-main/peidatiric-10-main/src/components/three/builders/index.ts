import * as THREE from 'three';
import type { Scene3DKey } from '../../../types/lecture';
import {
  buildSculptedTooth,
  createClinicalBasePlate,
  createRimRing,
  type Built3DScene,
} from './dentalPrimitives';
import { buildDisturbancesOrBehaviorScene } from './disturbancesAndBehavior3D';
import { buildPharmacologyOrPerioScene } from './pharmacologyAndPerio3D';
import { buildAdvancesScene } from './advances3D';

export function buildSceneForKey(key: Scene3DKey, isDark: boolean): Built3DScene {
  const fromDist = buildDisturbancesOrBehaviorScene(key, isDark);
  if (fromDist) return fromDist;

  const fromPharm = buildPharmacologyOrPerioScene(key, isDark);
  if (fromPharm) return fromPharm;

  const fromAdv = buildAdvancesScene(key, isDark);
  if (fromAdv) return fromAdv;

  // Fallback safe model
  const root = new THREE.Group();
  root.add(
    createClinicalBasePlate(3.0, isDark),
    createRimRing(2.95),
    buildSculptedTooth({}),
  );
  return {
    root,
    update: () => {},
    getStatusReadout: () => 'Precision Dental 3D Model',
  };
}
