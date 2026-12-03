import * as THREE from 'three';
import { ThreeSceneKind } from '../types/lecture';
import {
  buildSculptedTooth,
  disposeObject3D,
  OrthodonticPaletteMaterials,
} from './materials';

export type ControlValues = Record<string, number | boolean | string>;

export interface SceneReadout {
  label: string;
  value: string;
  tone?: 'normal' | 'accent' | 'warn';
}

export interface ThreeSceneHandle {
  root: THREE.Group;
  update: (values: ControlValues, dt: number, elapsed: number) => SceneReadout[];
  dispose: () => void;
}

function num(v: ControlValues, key: string, fallback: number): number {
  const raw = v[key];
  return typeof raw === 'number' && Number.isFinite(raw) ? raw : fallback;
}

function bool(v: ControlValues, key: string, fallback: boolean): boolean {
  const raw = v[key];
  return typeof raw === 'boolean' ? raw : fallback;
}

function str(v: ControlValues, key: string, fallback: string): string {
  const raw = v[key];
  return typeof raw === 'string' ? raw : fallback;
}

function makeVectorArrow(
  color: number,
  length = 1.6
): { group: THREE.Group; setLength: (len: number) => void } {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.2 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1, 10), mat);
  shaft.position.y = 0.5;
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 12), mat);
  head.position.y = 1.05;
  group.add(shaft, head);

  const setLength = (len: number) => {
    const safe = Math.max(0.15, Math.abs(len));
    shaft.scale.set(1, safe, 1);
    shaft.position.y = safe * 0.5;
    head.position.y = safe + 0.14;
    group.scale.y = len < 0 ? -1 : 1;
  };
  setLength(length);
  return { group, setLength };
}

// ============================================================================
// 1. ARCH & OCCLUSION 3D ENGINE
// ============================================================================
function createArchOcclusionScene(
  mode: string,
  mats: OrthodonticPaletteMaterials
): ThreeSceneHandle {
  const root = new THREE.Group();

  const upperJaw = new THREE.Group();
  const lowerJaw = new THREE.Group();
  root.add(upperJaw, lowerJaw);

  // Alveolar arches (curved torus segments)
  const buildGingivaArch = (isUpper: boolean) => {
    const gGroup = new THREE.Group();
    const curvePts: THREE.Vector3[] = [];
    for (let i = -7; i <= 7; i++) {
      const t = i / 7;
      const x = Math.sin(t * 1.15) * 3.1;
      const z = Math.cos(t * 1.15) * 3.8 - 1.5;
      curvePts.push(new THREE.Vector3(x, isUpper ? 0.55 : -0.55, z));
    }
    const curve = new THREE.CatmullRomCurve3(curvePts);
    const gingGeo = new THREE.TubeGeometry(curve, 32, 0.44, 10, false);
    const gingMesh = new THREE.Mesh(gingGeo, mats.gingiva);
    gGroup.add(gingMesh);
    return gGroup;
  };

  const upperGingiva = buildGingivaArch(true);
  const lowerGingiva = buildGingivaArch(false);
  upperJaw.add(upperGingiva);
  lowerJaw.add(lowerGingiva);

  // Palatal vault / cleft or appliance base
  const palateLeft = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.24, 3.2),
    mats.gingiva
  );
  palateLeft.position.set(-1.1, 0.9, 0.15);
  const palateRight = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.24, 3.2),
    mats.gingiva
  );
  palateRight.position.set(1.1, 0.9, 0.15);
  const boneGraftBridge = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.36, 0.95),
    mats.goldHardware
  );
  boneGraftBridge.position.set(0.65, 0.72, 1.8);
  boneGraftBridge.visible = false;
  upperJaw.add(palateLeft, palateRight, boneGraftBridge);

  // Quad helix / RME jackscrew hardware
  const applianceGroup = new THREE.Group();
  const screwBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.24, 0.65),
    mats.steelBracket
  );
  screwBody.position.set(0, 0.55, 0.1);
  const wireArmL = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 2.3, 8),
    mats.archwire
  );
  wireArmL.rotation.z = Math.PI / 2;
  wireArmL.position.set(-1.2, 0.55, 0.1);
  const wireArmR = wireArmL.clone();
  wireArmR.position.set(1.2, 0.55, 0.1);
  applianceGroup.add(screwBody, wireArmL, wireArmR);
  applianceGroup.visible = false;
  upperJaw.add(applianceGroup);

  // TAD Miniscrews
  const tadGroup = new THREE.Group();
  const tadGeo = new THREE.ConeGeometry(0.09, 0.65, 10);
  const tadL = new THREE.Mesh(tadGeo, mats.goldHardware);
  tadL.position.set(-2.65, 0.85, -0.3);
  tadL.rotation.z = Math.PI / 3;
  const tadR = new THREE.Mesh(tadGeo, mats.goldHardware);
  tadR.position.set(2.65, 0.85, -0.3);
  tadR.rotation.z = -Math.PI / 3;
  tadGroup.add(tadL, tadR);
  tadGroup.visible = false;
  upperJaw.add(tadGroup);

  // Clear aligner transparent shell
  const alignerShell = new THREE.Mesh(
    new THREE.TorusGeometry(2.35, 0.48, 12, 32, Math.PI * 1.15),
    mats.acrylicBlue
  );
  alignerShell.rotation.x = Math.PI / 2;
  alignerShell.rotation.z = -Math.PI * 0.08;
  alignerShell.position.set(0, 0.08, 0.25);
  alignerShell.visible = false;
  upperJaw.add(alignerShell);

  // Build 14 teeth per arch: index -7..-1 (left) and 1..7 (right) mapped 0..13
  const toothOrder: ('molar' | 'premolar' | 'canine' | 'incisor')[] = [
    'molar',
    'molar',
    'premolar',
    'premolar',
    'canine',
    'incisor',
    'incisor',
    'incisor',
    'incisor',
    'canine',
    'premolar',
    'premolar',
    'molar',
    'molar',
  ];

  interface ArchToothItem {
    group: THREE.Group;
    slotIdx: number; // 0..13 (6,7 = centrals, 5,8 = laterals, 4,9 = canines, 3,10 = 1st PM, 2,11 = 2nd PM, 1,12 = 1st M, 0,13 = 2nd M)
    baseAngle: number;
    side: -1 | 1;
    type: 'molar' | 'premolar' | 'canine' | 'incisor';
  }

  const upperTeeth: ArchToothItem[] = [];
  const lowerTeeth: ArchToothItem[] = [];

  for (let i = 0; i < 14; i++) {
    const t = (i - 6.5) / 6.5; // -1..1
    const baseAngle = t * 1.28;
    const side: -1 | 1 = i < 7 ? -1 : 1;
    const type = toothOrder[i];

    const uTooth = buildSculptedTooth(type, mats, {
      upper: true,
      withBracket: mode !== 'cleft-palate',
      width: type === 'incisor' && (i === 5 || i === 8) ? 0.46 : undefined,
    });
    upperJaw.add(uTooth);
    upperTeeth.push({ group: uTooth, slotIdx: i, baseAngle, side, type });

    const lTooth = buildSculptedTooth(type, mats, {
      upper: false,
      withBracket: mode !== 'cleft-palate',
      width: type === 'incisor' ? 0.46 : undefined,
    });
    lowerJaw.add(lTooth);
    lowerTeeth.push({ group: lTooth, slotIdx: i, baseAngle, side, type });
  }

  // Traction gold chain for impacted canine
  const tractionChain = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 1.4, 8),
    mats.goldHardware
  );
  tractionChain.visible = false;
  upperJaw.add(tractionChain);

  // Scissor bite cross-elastic
  const crossElastic = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 1.35, 8),
    mats.elasticBlue
  );
  crossElastic.visible = false;
  root.add(crossElastic);

  // Upper archwire ring
  const upperWire = new THREE.Mesh(
    new THREE.TorusGeometry(2.55, 0.035, 8, 40, Math.PI * 1.15),
    mats.archwire
  );
  upperWire.rotation.x = Math.PI / 2;
  upperWire.rotation.z = -Math.PI * 0.08;
  upperWire.position.set(0, -0.35, 0.32);
  upperJaw.add(upperWire);

  let smoothExp = 0;
  let smoothShift = 0;
  let smoothStage = 0;

  return {
    root,
    update: (values, dt) => {
      const expansion = num(values, 'expansionMm', 0);
      const crowding = num(values, 'crowdingMm', 0);
      const overjet = num(values, 'overjetMm', 2.5);
      const overbite = num(values, 'overbiteMm', 2.5);
      const shiftMm = num(values, 'mandibularShiftMm', 0);
      const canineDisplace = num(values, 'canineDisplace', 0); // -1 palatal .. 0 normal .. +1 buccal
      const tractionProg = num(values, 'tractionProgress', 0);
      const alignerStage = num(values, 'alignerStage', 0);
      const boneLoss = num(values, 'boneLossMm', 0);
      const cleftGap = num(values, 'cleftGapMm', 0);
      const graftActive = bool(values, 'boneGraft', false);
      const applianceOn = bool(values, 'applianceActive', false);
      const tadsOn = bool(values, 'tadsActive', false);
      const showAligner = bool(values, 'showAligner', false);
      const crossElasticOn = bool(values, 'crossElastic', false);
      const extraction = str(values, 'extraction', 'none');
      const rotationDeg = num(values, 'rotationDeg', 0);

      const dampFactor = dt > 0 ? 7 : 60;
      smoothExp = THREE.MathUtils.damp(smoothExp, expansion, dampFactor, dt || 0.016);
      smoothShift = THREE.MathUtils.damp(smoothShift, shiftMm, dampFactor, dt || 0.016);
      smoothStage = THREE.MathUtils.damp(smoothStage, alignerStage / 100, dampFactor, dt || 0.016);

      // Update appliance & accessories
      applianceGroup.visible = applianceOn;
      tadGroup.visible = tadsOn;
      alignerShell.visible = showAligner || mode === 'clear-aligner';
      boneGraftBridge.visible = graftActive && cleftGap > 0.2;

      // Gingiva & Palate cleft separation
      const halfCleft = (cleftGap * 0.14) - (graftActive ? 0.12 : 0);
      palateLeft.position.x = -1.05 - Math.max(0, halfCleft);
      palateRight.position.x = 1.05 + Math.max(0, halfCleft);
      upperGingiva.position.y = 0.55 + boneLoss * 0.08;
      lowerGingiva.position.y = -0.55 - boneLoss * 0.08;

      // Cross elastic visual
      crossElastic.visible = crossElasticOn;
      if (crossElasticOn) {
        crossElastic.position.set(2.55, 0, -0.35);
        crossElastic.rotation.z = -0.55;
      }

      // Position teeth on elliptical arch curves
      const upperRx = 2.65 + smoothExp * 0.16;
      const upperRz = 3.1 + (overjet - 2.5) * 0.14;
      const lowerRx = 2.42;
      const lowerRz = 2.85;

      // Effective crowding fades with aligner stage
      const effectiveCrowding = crowding * (1 - smoothStage * 0.92);

      upperTeeth.forEach((item) => {
        const { group, slotIdx, baseAngle, side, type } = item;
        // Handle extractions
        const isU4 = slotIdx === 3 || slotIdx === 10;
        const isU5 = slotIdx === 2 || slotIdx === 11;
        const isU6 = slotIdx === 1 || slotIdx === 12;
        const isU2 = slotIdx === 5 || slotIdx === 8;
        let hidden = false;
        if (extraction === 'U4' || extraction === 'B4') hidden = isU4;
        if (extraction === 'U5') hidden = isU5;
        if (extraction === 'U6') hidden = isU6;
        if (extraction === 'U2-agenesis') hidden = isU2;
        group.visible = !hidden;

        const isPosterior = type === 'molar' || type === 'premolar';
        const rx = isPosterior ? upperRx : 2.65;
        let x = Math.sin(baseAngle) * rx;
        let z = Math.cos(baseAngle) * upperRz - 0.55;
        let y = 0.45;
        let rotY = baseAngle * 0.85;
        let rotX = 0.12 + boneLoss * 0.04;
        let rotZ = 0;

        // Midline diastema / palatal expansion split
        if (slotIdx <= 6) x -= smoothExp * 0.055;
        else x += smoothExp * 0.055;

        // Cleft segmental collapse
        if (cleftGap > 0) {
          if (slotIdx >= 8 && slotIdx <= 11) {
            x -= cleftGap * 0.12;
            z -= cleftGap * 0.08;
          }
          if (slotIdx === 6 || slotIdx === 7) {
            z += cleftGap * 0.14;
          }
        }

        // Crowding / rotation perturbation
        if (effectiveCrowding > 0.2) {
          const jitter = Math.sin(slotIdx * 2.4) * (effectiveCrowding * 0.045);
          z += jitter;
          if (slotIdx === 5 || slotIdx === 8) {
            rotY += side * (effectiveCrowding * 0.05);
          }
        }

        // Targeted rotation demo on upper right central (slot 6)
        if (slotIdx === 6 && Math.abs(rotationDeg) > 0) {
          rotY += THREE.MathUtils.degToRad(rotationDeg * (1 - smoothStage * 0.9));
        }

        // Scissor bite on upper right 1st premolar (slot 10)
        if (mode === 'scissor-bite' && slotIdx === 10) {
          x += crossElasticOn ? 0.18 : 0.72;
          rotZ = crossElasticOn ? -0.1 : -0.35;
        }

        // Impacted maxillary right canine (slot 9)
        if ((slotIdx === 9) && Math.abs(canineDisplace) > 0.05) {
          const prog = tractionProg / 100;
          const elev = (1 - prog) * 1.15;
          y += elev;
          z -= (1 - prog) * (canineDisplace < 0 ? 0.75 : -0.55);
          x -= (1 - prog) * (canineDisplace < 0 ? 0.55 : -0.35);
          rotZ = (1 - prog) * side * (canineDisplace * 0.65);
          if (prog > 0.02 && prog < 0.96) {
            tractionChain.visible = true;
            tractionChain.position.set((x + 2.2) * 0.5, y * 0.35, z);
            tractionChain.rotation.z = 0.6;
          } else {
            tractionChain.visible = false;
          }
        }

        group.position.set(x, y, z);
        group.rotation.set(rotX, rotY, rotZ);
      });

      // Lower jaw vertical overbite + functional shift
      const obOffset = (overbite - 2.5) * 0.09;
      lowerJaw.position.set(smoothShift * 0.16, -0.82 + obOffset, -0.35);

      lowerTeeth.forEach((item) => {
        const { group, slotIdx, baseAngle, type } = item;
        const isL4 = slotIdx === 3 || slotIdx === 10;
        const isL5 = slotIdx === 2 || slotIdx === 11;
        const isL1 = slotIdx === 6;
        let hidden = false;
        if (extraction === 'B4' || extraction === 'L4') hidden = isL4;
        if (extraction === 'L5') hidden = isL5;
        if (extraction === 'L1') hidden = isL1;
        group.visible = !hidden;

        let x = Math.sin(baseAngle) * lowerRx;
        let z = Math.cos(baseAngle) * lowerRz - 0.55;
        const y = -0.35;
        let rotY = baseAngle * 0.85;

        if (effectiveCrowding > 0.2 && type === 'incisor') {
          z += Math.cos(slotIdx * 2.1) * (effectiveCrowding * 0.048);
          rotY += Math.sin(slotIdx * 1.7) * (effectiveCrowding * 0.055);
        }

        group.position.set(x, y, z);
        group.rotation.set(-0.08 - boneLoss * 0.03, rotY, 0);
      });

      const readouts: SceneReadout[] = [
        { label: 'Overjet', value: `${overjet.toFixed(1)} mm`, tone: overjet > 4 || overjet < 1 ? 'warn' : 'normal' },
        { label: 'Overbite', value: `${overbite.toFixed(1)} mm`, tone: overbite > 4.5 || overbite < 0.5 ? 'warn' : 'normal' },
      ];
      if (expansion !== 0) {
        readouts.push({ label: 'Arch Expansion', value: `+${expansion.toFixed(1)} mm`, tone: 'accent' });
      }
      if (crowding > 0) {
        readouts.push({
          label: 'Net Crowding',
          value: `${(crowding * (1 - smoothStage * 0.92)).toFixed(1)} mm`,
          tone: effectiveCrowding > 4 ? 'warn' : 'normal',
        });
      }
      if (cleftGap > 0) {
        readouts.push({
          label: 'Alveolar Bridge',
          value: graftActive ? 'Grafted (SABG)' : `${cleftGap.toFixed(1)} mm defect`,
          tone: graftActive ? 'accent' : 'warn',
        });
      }
      if (boneLoss > 0) {
        readouts.push({ label: 'Bone Loss', value: `${boneLoss.toFixed(1)} mm`, tone: 'warn' });
      }
      if (Math.abs(shiftMm) > 0.2) {
        readouts.push({ label: 'Mand. Shift', value: `${shiftMm.toFixed(1)} mm`, tone: 'warn' });
      }
      return readouts;
    },
    dispose: () => disposeObject3D(root),
  };
}

// ============================================================================
// 2. CRANIOFACIAL & CEPHALOMETRIC 3D ENGINE
// ============================================================================
function createCraniofacialCephScene(
  mode: string,
  mats: OrthodonticPaletteMaterials
): ThreeSceneHandle {
  const root = new THREE.Group();

  // Cranial Base (Sella - Nasion)
  const craniumGroup = new THREE.Group();
  const calvarium = new THREE.Mesh(
    new THREE.SphereGeometry(2.3, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.65),
    mats.bone
  );
  calvarium.position.set(-0.3, 2.35, 0);
  const snLine = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 3.6, 8),
    mats.goldHardware
  );
  snLine.rotation.z = Math.PI / 2 - 0.12;
  snLine.position.set(0.3, 1.85, 0);
  craniumGroup.add(calvarium, snLine);
  root.add(craniumGroup);

  // Maxillary Complex + Upper Incisor + Upper Molar
  const maxillaGroup = new THREE.Group();
  const maxBody = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.95, 1.8), mats.corticalBone);
  maxBody.position.set(1.1, 0.5, 0);
  const upperIncisor = buildSculptedTooth('incisor', mats, { upper: true, crownHeight: 0.95, rootLength: 1.25 });
  upperIncisor.rotation.y = Math.PI / 2;
  upperIncisor.position.set(2.1, -0.1, 0);

  // Glow dot at Upper Incisor Root Centroid
  const centroidMarker = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 12, 10),
    mats.goldHardware
  );
  centroidMarker.position.set(0, 0.65, 0);
  upperIncisor.add(centroidMarker);

  const upperMolar = buildSculptedTooth('molar', mats, { upper: true, crownHeight: 0.72, rootLength: 1.05 });
  upperMolar.rotation.y = Math.PI / 2;
  upperMolar.position.set(0.55, -0.1, 0.65);

  maxillaGroup.add(maxBody, upperIncisor, upperMolar);
  root.add(maxillaGroup);

  // Mandibular Complex rotating around condyle (-1.45, 0.85, 0)
  const condylePivot = new THREE.Group();
  condylePivot.position.set(-1.45, 0.85, 0);
  root.add(condylePivot);

  const condyleHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), mats.corticalBone);
  const ramus = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.2, 1.55), mats.corticalBone);
  ramus.position.set(0.05, -1.05, 0);
  ramus.rotation.z = -0.18;

  const mandBody = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.78, 1.7), mats.corticalBone);
  mandBody.position.set(1.65, -2.0, 0);

  const chinSegment = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.78, 1.2), mats.corticalBone);
  chinSegment.position.set(3.25, -2.05, 0);

  const lowerIncisor = buildSculptedTooth('incisor', mats, { upper: false, crownHeight: 0.88, rootLength: 1.15 });
  lowerIncisor.rotation.y = Math.PI / 2;
  lowerIncisor.position.set(3.15, -1.35, 0);

  const lowerMolar = buildSculptedTooth('molar', mats, { upper: false, crownHeight: 0.68, rootLength: 1.0 });
  lowerMolar.rotation.y = Math.PI / 2;
  lowerMolar.position.set(1.85, -1.35, 0.65);

  condylePivot.add(condyleHead, ramus, mandBody, chinSegment, lowerIncisor, lowerMolar);

  // Soft-Tissue Lip Profile Indicator (Upper + Lower Lip)
  const upperLip = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), mats.softTissueSkin);
  upperLip.scale.set(0.8, 1.3, 2.2);
  upperLip.position.set(2.55, 0.02, 0);
  const lowerLip = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), mats.softTissueSkin);
  lowerLip.scale.set(0.85, 1.3, 2.2);
  lowerLip.position.set(2.45, -0.78, 0);
  root.add(upperLip, lowerLip);

  // Appliances: Protraction Facemask, Headgear, Anterior Bite Plane
  const headgearArrow = makeVectorArrow(0x1b3a8c, 1.8);
  headgearArrow.group.position.set(0.6, 0.35, 0.85);
  headgearArrow.group.rotation.z = Math.PI / 2;
  headgearArrow.group.visible = false;
  root.add(headgearArrow.group);

  const bitePlane = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.22, 1.35),
    mats.acrylicPink
  );
  bitePlane.position.set(1.65, -0.25, 0);
  bitePlane.visible = false;
  maxillaGroup.add(bitePlane);

  // Curve of Spee guide bar
  const speeBar = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.06, 0.14),
    mats.goldHardware
  );
  speeBar.position.set(2.35, -1.25, 0.72);
  condylePivot.add(speeBar);

  let smoothAnb = 3;
  let smoothMmpa = 27;

  return {
    root,
    update: (values, dt) => {
      const anb = num(values, 'anbDeg', 3);
      const mmpa = num(values, 'mmpaDeg', 27);
      const upperIncAngle = num(values, 'upperIncAngle', 109);
      const lowerIncAngle = num(values, 'lowerIncAngle', 93);
      const leFortAdv = num(values, 'leFortAdvMm', 0);
      const leFortImp = num(values, 'leFortImpMm', 0);
      const bssoMm = num(values, 'bssoMm', 0);
      const genioMm = num(values, 'genioMm', 0);
      const hgMode = str(values, 'headgearMode', 'none');
      const fabpOn = bool(values, 'bitePlane', false);
      const highLipLine = bool(values, 'highLowerLip', false);
      const curveOfSpee = num(values, 'curveOfSpeeMm', 1.5);

      const dampK = dt > 0 ? 7 : 60;
      smoothAnb = THREE.MathUtils.damp(smoothAnb, anb, dampK, dt || 0.016);
      smoothMmpa = THREE.MathUtils.damp(smoothMmpa, mmpa, dampK, dt || 0.016);

      // Apply Maxillary Surgical/Growth movements
      maxillaGroup.position.set(leFortAdv * 0.12, leFortImp * 0.12, 0);

      // Apply Mandibular rotation (MMPA + Autorotation from LeFort Impaction)
      const autorotationRad = -leFortImp * 0.045;
      const mmpaRad = THREE.MathUtils.degToRad(smoothMmpa - 27) * 0.85 + autorotationRad;
      condylePivot.rotation.z = -mmpaRad;

      // Mandibular AP position (ANB + BSSO)
      const mandShift = -(smoothAnb - 3) * 0.11 + bssoMm * 0.12;
      mandBody.position.x = 1.65 + mandShift;
      lowerIncisor.position.x = 3.15 + mandShift;
      lowerMolar.position.x = 1.85 + mandShift;
      chinSegment.position.x = 3.25 + mandShift + genioMm * 0.11;

      // Incisor inclinations
      upperIncisor.rotation.z = THREE.MathUtils.degToRad(-(upperIncAngle - 90));
      lowerIncisor.rotation.z = THREE.MathUtils.degToRad(lowerIncAngle - 90);

      // Curve of Spee accentuation
      speeBar.position.y = -1.25 - curveOfSpee * 0.04;
      lowerMolar.position.y = -1.35 + (curveOfSpee > 3 ? 0.12 : 0);

      // Lip competence / High lower lip line (Class II div 2)
      lowerLip.position.y = highLipLine ? -0.35 : -0.78;
      lowerLip.position.x = 2.45 + (highLipLine ? 0.15 : 0);

      // Bite plane & Headgear vectors
      bitePlane.visible = fabpOn;
      if (hgMode === 'none') {
        headgearArrow.group.visible = false;
      } else {
        headgearArrow.group.visible = true;
        if (hgMode === 'cervical') {
          headgearArrow.group.rotation.z = Math.PI / 2 + 0.45;
          headgearArrow.setLength(1.65);
        } else if (hgMode === 'high-pull') {
          headgearArrow.group.rotation.z = Math.PI / 2 - 0.55;
          headgearArrow.setLength(1.65);
        } else if (hgMode === 'protraction') {
          headgearArrow.group.rotation.z = -Math.PI / 2;
          headgearArrow.setLength(1.75);
        }
      }

      const interIncisal = Math.round(360 - (upperIncAngle + lowerIncAngle + smoothMmpa));
      const skelClass =
        smoothAnb > 4 ? 'Class II' : smoothAnb < 2 ? 'Class III' : 'Class I';

      const readouts: SceneReadout[] = [
        { label: 'ANB / Pattern', value: `${smoothAnb.toFixed(1)}° (${skelClass})`, tone: skelClass === 'Class I' ? 'normal' : 'accent' },
        { label: 'MMPA', value: `${smoothMmpa.toFixed(0)}°`, tone: smoothMmpa > 32 || smoothMmpa < 22 ? 'warn' : 'normal' },
        { label: 'Inter-Incisal', value: `${interIncisal}°`, tone: interIncisal > 145 || interIncisal < 122 ? 'warn' : 'normal' },
      ];
      if (mode === 'orthognathic') {
        readouts.push({
          label: 'Net Jaw Shift',
          value: `Mx ${leFortAdv >= 0 ? '+' : ''}${leFortAdv}mm · Mn ${bssoMm >= 0 ? '+' : ''}${bssoMm}mm`,
          tone: 'accent',
        });
      }
      return readouts;
    },
    dispose: () => disposeObject3D(root),
  };
}

// ============================================================================
// 3. IMAGING, TOMOGRAPHY & PARALLAX 3D ENGINE
// ============================================================================
function createImagingTomographyScene(
  mode: string,
  mats: OrthodonticPaletteMaterials
): ThreeSceneHandle {
  const root = new THREE.Group();

  if (mode === 'mri-tmj') {
    // 3D TMJ Glenoid Fossa, Eminence, Condyle, Articular Disc
    const temporalBone = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.7, 2.2), mats.corticalBone);
    temporalBone.position.set(0.3, 1.45, 0);
    const eminence = new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 12), mats.corticalBone);
    eminence.scale.set(1.2, 0.7, 1.4);
    eminence.position.set(1.25, 0.95, 0);

    const condylePivot = new THREE.Group();
    const condyleNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 1.9, 14), mats.corticalBone);
    condyleNeck.position.set(0, -1.05, 0);
    condyleNeck.rotation.z = 0.15;
    const condyleHead = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 14), mats.enamel);
    condyleHead.scale.set(0.95, 0.85, 1.35);
    condylePivot.add(condyleNeck, condyleHead);

    const disc = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.14, 10, 20, Math.PI), mats.discCartilage);
    disc.rotation.z = 0.25;
    disc.scale.set(1.15, 0.7, 1.4);

    root.add(temporalBone, eminence, condylePivot, disc);

    return {
      root,
      update: (values) => {
        const opening = num(values, 'mouthOpeningMm', 0);
        const displaced = bool(values, 'discDisplacement', false);
        const t = opening / 45;
        // Hinge + forward translation down articular eminence
        condylePivot.position.set(t * 1.45, 0.15 - Math.sin(t * Math.PI) * 0.45, 0);
        condylePivot.rotation.z = -t * 0.48;

        const antOffset = displaced ? 0.65 * (1 - t * 0.4) : 0.15;
        disc.position.set(
          condylePivot.position.x + antOffset,
          condylePivot.position.y + 0.58 - (displaced ? 0.15 : 0),
          0
        );
        disc.rotation.z = displaced ? -0.45 : 0.18 - t * 0.35;

        return [
          { label: 'Incisal Opening', value: `${opening.toFixed(0)} mm`, tone: opening > 35 ? 'normal' : 'accent' },
          { label: 'TMJ Disc State', value: displaced ? 'Ant. Displaced' : 'Normal Seated', tone: displaced ? 'warn' : 'normal' },
          { label: 'Radiation Dose', value: '0 µSv (MRI)', tone: 'accent' },
        ];
      },
      dispose: () => disposeObject3D(root),
    };
  }

  if (mode === 'parallax-slob') {
    // 3D SLOB Parallax Simulator
    const sensorPlane = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.8, 0.1), mats.corticalBone);
    sensorPlane.position.set(0, 0, -1.8);

    const lateralRoot = buildSculptedTooth('incisor', mats, { upper: true, crownHeight: 0.9, rootLength: 1.5 });
    lateralRoot.position.set(0, 0, 0);

    const impactedCanine = buildSculptedTooth('canine', mats, {
      upper: true,
      crownHeight: 0.95,
      rootLength: 1.5,
      enamelOverride: mats.goldHardware,
    });
    impactedCanine.rotation.z = 0.45;

    // Tube head moving horizontally/vertically
    const tubeHead = new THREE.Group();
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.1, 14), mats.steelBracket);
    cone.rotation.x = Math.PI / 2;
    const beamRay = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.95, 5.2, 16),
      mats.acrylicBlue
    );
    beamRay.rotation.x = -Math.PI / 2;
    beamRay.position.z = -2.6;
    tubeHead.add(cone, beamRay);

    // Projected shadow markers on sensor plate
    const projLateral = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), mats.enamel);
    const projCanine = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), mats.goldHardware);

    root.add(sensorPlane, lateralRoot, impactedCanine, tubeHead, projLateral, projCanine);

    return {
      root,
      update: (values) => {
        const tubeShiftX = num(values, 'tubeShiftX', 0); // -2..+2
        const canineDepthZ = num(values, 'canineDepthZ', -0.9); // -1.1 palatal .. +1.1 buccal
        const tubeElev = num(values, 'tubeAngleDeg', 60);

        impactedCanine.position.set(0.35, 0.25, canineDepthZ);
        tubeHead.position.set(tubeShiftX, (tubeElev - 60) * 0.04, 3.2);
        tubeHead.lookAt(0, 0, 0);

        // Compute geometric projection onto z = -1.8
        const tx = tubeHead.position.x;
        const tz = tubeHead.position.z;
        const projX = (ox: number, oz: number) => tx + ((ox - tx) * (-1.8 - tz)) / (oz - tz);

        projLateral.position.set(projX(0, 0), 0, -1.72);
        projCanine.position.set(projX(0.35, canineDepthZ), 0.25, -1.72);

        const posLabel = canineDepthZ < -0.15 ? 'Palatal (SLOB: Same Dir)' : canineDepthZ > 0.15 ? 'Buccal (Opposite Dir)' : 'In Line of Arch';
        const diffX = projCanine.position.x - projLateral.position.x;

        return [
          { label: 'Canine Position', value: posLabel, tone: 'accent' },
          { label: 'Apparent Shift', value: `${diffX >= 0 ? '+' : ''}${diffX.toFixed(2)} u`, tone: 'normal' },
          { label: 'Occlusal Angle', value: `${tubeElev.toFixed(0)}°`, tone: tubeElev >= 70 ? 'accent' : 'normal' },
        ];
      },
      dispose: () => disposeObject3D(root),
    };
  }

  // Default: 3D CBCT Slice & Photogrammetry Volumetric Explorer
  const skull = new THREE.Mesh(new THREE.SphereGeometry(2.1, 20, 16), mats.bone);
  skull.scale.set(0.88, 1.05, 1.0);
  root.add(skull);

  const archCluster = new THREE.Group();
  for (let i = -3; i <= 3; i++) {
    const t = buildSculptedTooth(Math.abs(i) === 2 ? 'canine' : 'incisor', mats, { upper: true });
    t.position.set(Math.sin(i * 0.35) * 1.4, -0.35, Math.cos(i * 0.35) * 1.4 - 0.1);
    t.rotation.y = i * 0.35;
    archCluster.add(t);
  }
  root.add(archCluster);

  const axialPlane = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), mats.acrylicBlue);
  axialPlane.rotation.x = -Math.PI / 2;
  const sagittalPlane = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), mats.acrylicPink);
  sagittalPlane.rotation.y = Math.PI / 2;

  const fovBox = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(2.4, 2.2, 2.4)),
    new THREE.LineBasicMaterial({ color: 0xc9a24b })
  );
  root.add(axialPlane, sagittalPlane, fovBox);

  return {
    root,
    update: (values) => {
      const axialY = num(values, 'axialSliceY', 0);
      const sagittalX = num(values, 'sagittalSliceX', 0);
      const fovSize = str(values, 'fovMode', 'small');
      const nhpRoll = num(values, 'nhpRollDeg', 0);

      axialPlane.position.y = axialY;
      sagittalPlane.position.x = sagittalX;
      const scale = fovSize === 'large' ? 1.55 : 0.92;
      fovBox.scale.set(scale, scale, scale);
      archCluster.rotation.z = THREE.MathUtils.degToRad(nhpRoll);

      const estDose = fovSize === 'large' ? '30–1100 µSv' : '10–67 µSv';
      return [
        { label: 'FOV Protocol', value: fovSize === 'large' ? 'Large Craniofacial' : 'Small Dentoalveolar', tone: 'accent' },
        { label: 'Est. Dose (HPA)', value: estDose, tone: fovSize === 'large' ? 'warn' : 'normal' },
        { label: 'Slice Z / X', value: `${axialY.toFixed(1)} / ${sagittalX.toFixed(1)}`, tone: 'normal' },
      ];
    },
    dispose: () => disposeObject3D(root),
  };
}

// ============================================================================
// 4. BIOMECHANICS, CENTER OF RESISTANCE & APPLIANCE RIG
// ============================================================================
function createBiomechanicsScene(
  mode: string,
  mats: OrthodonticPaletteMaterials
): ThreeSceneHandle {
  const root = new THREE.Group();

  if (mode === 'expansion-hyrax-quad') {
    const palateL = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.35, 2.8), mats.gingiva);
    const palateR = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.35, 2.8), mats.gingiva);
    const screw = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.28, 0.6), mats.steelBracket);
    const helixL = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 8, 16), mats.goldHardware);
    helixL.rotation.x = Math.PI / 2;
    const helixR = helixL.clone();
    root.add(palateL, palateR, screw, helixL, helixR);

    const molars: THREE.Group[] = [];
    [-1, 1].forEach((side) => {
      const m = buildSculptedTooth('molar', mats, { upper: true, withBracket: true });
      m.position.set(side * 2.0, -0.25, -0.35);
      root.add(m);
      molars.push(m);
    });

    return {
      root,
      update: (values) => {
        const turns = num(values, 'screwTurns', 8);
        const appliance = str(values, 'expanderType', 'hyrax');
        const torqueComp = bool(values, 'buccalTorque', false);

        const mm = turns * 0.25;
        const spread = mm * 0.14;
        palateL.position.x = -1.05 - (appliance === 'hyrax' ? spread * 0.75 : 0.05);
        palateR.position.x = 1.05 + (appliance === 'hyrax' ? spread * 0.75 : 0.05);
        screw.visible = appliance === 'hyrax';
        helixL.visible = appliance === 'quad';
        helixR.visible = appliance === 'quad';
        helixL.position.set(-0.65 - spread * 0.3, -0.25, 0.45);
        helixR.position.set(0.65 + spread * 0.3, -0.25, 0.45);

        molars.forEach((m, idx) => {
          const s = idx === 0 ? -1 : 1;
          m.position.x = s * (2.0 + spread);
          // Palatal cusp drop (prop-open effect) unless buccal root torque applied!
          m.rotation.z = s * (torqueComp ? 0.08 : -0.28 * (mm / 4));
        });

        return [
          { label: 'Activation', value: `${turns} turns (${mm.toFixed(2)} mm)`, tone: 'accent' },
          { label: 'Effect', value: appliance === 'hyrax' ? 'Skeletal Mid-Palatal Split' : 'Slow Dento-Alveolar', tone: 'normal' },
          { label: 'Palatal Cusp Drop', value: torqueComp ? 'Minimized (Torque)' : 'Present (Bite Opens)', tone: torqueComp ? 'normal' : 'warn' },
        ];
      },
      dispose: () => disposeObject3D(root),
    };
  }

  // Force / Center of Resistance / Root Torque / Perio Bone Loss / Fractured Tooth Extrusion
  const tooth = buildSculptedTooth('incisor', mats, {
    upper: true,
    crownHeight: 1.35,
    rootLength: 2.1,
    withBracket: true,
  });
  root.add(tooth);

  const alveolarBlock = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.2, 1.5), mats.bone);
  alveolarBlock.position.set(0, 1.15, 0);
  root.add(alveolarBlock);

  const crSphere = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), mats.goldHardware);
  tooth.add(crSphere);

  const forceArrow = makeVectorArrow(0x1b3a8c, 1.4);
  forceArrow.group.rotation.z = Math.PI / 2;
  forceArrow.group.position.set(1.5, -0.55, 0.25);
  root.add(forceArrow.group);

  // Stretched supracrestal gingival fiber collar
  const fiberRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.045, 8, 24),
    mats.alertRed
  );
  fiberRing.rotation.x = Math.PI / 2;
  fiberRing.position.set(0, 0.05, 0);
  root.add(fiberRing);

  return {
    root,
    update: (values) => {
      const forceG = num(values, 'forceGrams', 60);
      const mfRatio = num(values, 'mfRatio', 8); // 0 tipping .. 10 bodily .. 12+ root torque
      const boneLoss = num(values, 'boneLossMm', 0);
      const extrudeMm = num(values, 'extrudeMm', 0);
      const pericision = bool(values, 'pericision', false);

      // Bone level & apical shift of Center of Resistance
      const boneScaleY = Math.max(0.45, 1 - boneLoss * 0.08);
      alveolarBlock.scale.y = boneScaleY;
      alveolarBlock.position.y = 1.15 + (1 - boneScaleY) * 1.1;

      const crY = 0.85 + boneLoss * 0.13;
      crSphere.position.set(0, crY, 0);

      // Tooth kinematics based on M/F ratio & extrusion
      const tipSign = mfRatio < 9 ? 1 : mfRatio > 11 ? -1 : 0;
      const tipAmount =
        tipSign === 0
          ? 0
          : tipSign > 0
            ? (9 - mfRatio) * 0.045 * (1 + boneLoss * 0.14)
            : (11 - mfRatio) * 0.04;

      tooth.rotation.x = tipAmount;
      tooth.position.y = -extrudeMm * 0.16;
      forceArrow.setLength(0.6 + forceG / 140);
      fiberRing.visible = !pericision && mode === 'retention-fibers';

      const movementLabel =
        mfRatio < 6
          ? 'Uncontrolled Tipping'
          : mfRatio < 9.5
            ? 'Controlled Tipping'
            : mfRatio <= 11
              ? 'Bodily Translation'
              : 'Root Torque';

      return [
        { label: 'M/F Ratio', value: `${mfRatio.toFixed(1)} mm (${movementLabel})`, tone: 'accent' },
        { label: 'Center of Resistance', value: boneLoss > 0 ? `+${(boneLoss * 0.6).toFixed(1)}mm Apical` : 'Mid-Root Normal', tone: boneLoss > 1 ? 'warn' : 'normal' },
        { label: 'Force Level', value: `${forceG.toFixed(0)} g`, tone: forceG > 120 && boneLoss > 1 ? 'warn' : 'normal' },
      ];
    },
    dispose: () => disposeObject3D(root),
  };
}

// ============================================================================
// 5. EMBRYOLOGY, SERIAL EXTRACTION & LOCAL ANOMALIES 3D ENGINE
// ============================================================================
function createEmbryologyScene(
  mode: string,
  mats: OrthodonticPaletteMaterials
): ThreeSceneHandle {
  const root = new THREE.Group();

  if (mode === 'palatal-shelves') {
    const nasalSeptum = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.9, 2.2), mats.corticalBone);
    nasalSeptum.position.set(0, 1.4, 0);

    const shelfL = new THREE.Group();
    shelfL.position.set(-1.55, 0.55, 0);
    const shelfLMesh = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.34, 2.2), mats.gingiva);
    shelfLMesh.position.set(0.72, 0, 0);
    shelfL.add(shelfLMesh);

    const shelfR = new THREE.Group();
    shelfR.position.set(1.55, 0.55, 0);
    const shelfRMesh = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.34, 2.2), mats.gingiva);
    shelfRMesh.position.set(-0.72, 0, 0);
    shelfR.add(shelfRMesh);

    const tongue = new THREE.Mesh(new THREE.SphereGeometry(1.15, 20, 16), mats.acrylicPink);
    tongue.scale.set(0.95, 0.9, 1.35);

    root.add(nasalSeptum, shelfL, shelfR, tongue);

    return {
      root,
      update: (values) => {
        const week = num(values, 'gestationalWeek', 6.5); // 6.0 .. 9.0 weeks IUL
        const defect = str(values, 'embryoDefect', 'normal');

        const prog = THREE.MathUtils.clamp((week - 6) / 2.5, 0, 1);

        // Tongue descends from high between shelves to floor of mouth
        tongue.position.y = defect === 'elevation' ? 0.35 : 0.45 - prog * 1.45;

        let shelfScale = defect === 'formation' ? 0.35 : defect === 'growth' ? 0.65 : 1.0;
        shelfLMesh.scale.x = shelfScale;
        shelfRMesh.scale.x = shelfScale;

        const targetAngle = defect === 'elevation' ? -0.95 : THREE.MathUtils.lerp(-1.15, 0, Math.min(1, prog * 1.25));
        shelfL.rotation.z = targetAngle;
        shelfR.rotation.z = -targetAngle;

        if (defect === 'fusion') {
          shelfL.position.x = -1.7;
          shelfR.position.x = 1.7;
        } else {
          shelfL.position.x = -1.55;
          shelfR.position.x = 1.55;
        }

        const status =
          defect === 'normal'
            ? prog > 0.85
              ? 'Secondary Palate Fused'
              : 'Shelves Flipping Up'
            : `Failure of ${defect.charAt(0).toUpperCase() + defect.slice(1)}`;

        return [
          { label: 'Embryonic Age', value: `${week.toFixed(1)} wks IUL`, tone: 'accent' },
          { label: 'Palatal Shelves', value: status, tone: defect === 'normal' ? 'normal' : 'warn' },
        ];
      },
      dispose: () => disposeObject3D(root),
    };
  }

  // Serial Extraction / Localized Anomalies Quadrant Rig
  const jawBase = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.9, 1.6), mats.bone);
  jawBase.position.set(0, -0.65, 0);
  root.add(jawBase);

  const toothC = buildSculptedTooth('canine', mats, { upper: false, deciduous: true, crownHeight: 0.72, rootLength: 0.9 });
  toothC.position.set(-1.35, 0.35, 0);
  const toothD = buildSculptedTooth('molar', mats, { upper: false, deciduous: true, crownHeight: 0.68, rootLength: 0.9 });
  toothD.position.set(-0.35, 0.35, 0);
  const toothE = buildSculptedTooth('molar', mats, { upper: false, deciduous: true, crownHeight: 0.72, rootLength: 0.9 });
  toothE.position.set(0.85, 0.35, 0);

  const perm3 = buildSculptedTooth('canine', mats, { upper: false, enamelOverride: mats.goldHardware });
  const perm4 = buildSculptedTooth('premolar', mats, { upper: false });
  const perm5 = buildSculptedTooth('premolar', mats, { upper: false });
  const perm6 = buildSculptedTooth('molar', mats, { upper: false });
  perm6.position.set(2.05, 0.35, 0);

  root.add(toothC, toothD, toothE, perm3, perm4, perm5, perm6);

  return {
    root,
    update: (values) => {
      const ageYr = num(values, 'patientAge', 8.5);
      const method = str(values, 'serialMethod', 'dewel');
      const anomaly = str(values, 'localAnomaly', 'none');

      const t = THREE.MathUtils.clamp((ageYr - 7.5) / 4.5, 0, 1);

      if (mode === 'localized-anomalies') {
        toothC.visible = true;
        toothD.visible = true;
        toothE.visible = anomaly !== 'extracted-e';
        perm3.position.set(-1.35, -1.2 + t * 1.4, anomaly === 'mesiodens' ? 0.4 : 0);
        perm4.position.set(-0.35, -1.35 + t * 1.2, 0);
        perm5.position.set(0.85, -1.55 + t * 1.1, 0);

        // Ankylosed submerged deciduous molar (E) + mesial tipping of 6
        if (anomaly === 'ankylosis') {
          toothE.position.y = -0.15;
          perm6.rotation.z = 0.38;
          perm6.position.x = 1.65;
        } else if (anomaly === 'premature-loss-e') {
          toothE.visible = false;
          perm6.rotation.z = 0.42;
          perm6.position.x = 1.42;
        } else {
          toothE.position.y = 0.35;
          perm6.rotation.z = 0;
          perm6.position.x = 2.05;
        }
        return [
          { label: 'Condition', value: anomaly === 'ankylosis' ? 'Submerged E' : anomaly === 'premature-loss-e' ? '6 Mesial Drift' : 'Normal Eruption', tone: anomaly === 'none' ? 'normal' : 'warn' },
          { label: 'Dental Age', value: `${ageYr.toFixed(1)} yrs`, tone: 'accent' },
        ];
      }

      // Serial extraction sequences: Dewel (C -> D -> 4), Tweed-Nance (D -> 4 + C), Grewe
      if (method === 'dewel') {
        toothC.visible = ageYr < 8.5;
        toothD.visible = ageYr < 9.5;
        perm4.visible = ageYr < 10.5;
      } else if (method === 'tweed') {
        toothD.visible = ageYr < 8.0;
        toothC.visible = ageYr < 10.0;
        perm4.visible = ageYr < 10.0;
      } else {
        // Grewe: retain C, extract D, extract E + lingual bar
        toothC.visible = ageYr < 9.8;
        toothD.visible = ageYr < 8.5;
        toothE.visible = ageYr < 10.5;
        perm4.visible = true;
      }

      perm3.position.set(-1.35, -1.25 + t * 1.6, 0);
      perm4.position.set(-0.35, -1.1 + t * 1.45, 0);
      perm5.position.set(0.85, -1.45 + t * 1.75, 0);

      return [
        { label: 'Method', value: method === 'dewel' ? 'Dewel (C → D → 4)' : method === 'tweed' ? 'Tweed-Nance (D4C)' : 'Grewe Sequence', tone: 'accent' },
        { label: 'Patient Age', value: `${ageYr.toFixed(1)} yrs`, tone: 'normal' },
        { label: '1st PM Root', value: `${Math.round(35 + t * 65)}% formed`, tone: 'normal' },
      ];
    },
    dispose: () => disposeObject3D(root),
  };
}

// ============================================================================
// 6. BRACKET PRESCRIPTION & ORTHODONTIC INDICES 3D ENGINE
// ============================================================================
function createBracketIndicesScene(
  mode: string,
  mats: OrthodonticPaletteMaterials
): ThreeSceneHandle {
  const root = new THREE.Group();

  if (mode === 'littles-par-cast') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.65, 3.2), mats.corticalBone);
    base.position.set(0, -1.0, 0);
    root.add(base);

    const incisors: THREE.Group[] = [];
    for (let i = 0; i < 6; i++) {
      const t = buildSculptedTooth(i === 0 || i === 5 ? 'canine' : 'incisor', mats, { upper: false });
      root.add(t);
      incisors.push(t);
    }

    return {
      root,
      update: (values) => {
        const contactGapSum = num(values, 'littlesSumMm', 6.5);
        const overjet = num(values, 'overjetMm', 3.0);
        const centerlineMm = num(values, 'centerlineMm', 1.0);

        incisors.forEach((t, idx) => {
          const angle = ((idx - 2.5) / 2.5) * 0.72;
          const jitter = Math.sin(idx * 2.3) * (contactGapSum * 0.055);
          t.position.set(
            Math.sin(angle) * 2.1 + centerlineMm * 0.06,
            0.15,
            Math.cos(angle) * 1.4 - 0.3 + jitter
          );
          t.rotation.set(0, angle + Math.cos(idx * 1.8) * (contactGapSum * 0.03), 0);
        });

        const severity =
          contactGapSum < 3.5 ? 'Minimal' : contactGapSum < 6.5 ? 'Moderate' : contactGapSum < 10 ? 'Severe' : 'Very Severe';
        const parScore = Math.round(contactGapSum * 1 + Math.max(0, (overjet - 3) * 6) + Math.round(centerlineMm) * 4);

        return [
          { label: "Little's Index", value: `${contactGapSum.toFixed(1)} mm (${severity})`, tone: contactGapSum > 6.5 ? 'warn' : 'accent' },
          { label: 'Est. PAR Weighted', value: `${parScore} pts`, tone: 'normal' },
        ];
      },
      dispose: () => disposeObject3D(root),
    };
  }

  // Treatment Effects (Gorelick WSL, Malmgren Root Resorption, ARI, Insignia Custom Bracket)
  const tooth = buildSculptedTooth('incisor', mats, {
    upper: true,
    crownHeight: 1.45,
    rootLength: 2.1,
    withBracket: true,
  });
  root.add(tooth);

  // WSL Enamel demineralization rim
  const wslRim = new THREE.Mesh(
    new THREE.RingGeometry(0.24, 0.38, 16),
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
  );
  wslRim.position.set(0, -0.7, 0.2);
  tooth.add(wslRim);

  // Adhesive Remnant pad
  const ariPad = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.05), mats.goldHardware);
  ariPad.position.set(0, -0.7, 0.19);
  tooth.add(ariPad);

  // Apical resorption cap
  const apexSphere = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), mats.alertRed);
  apexSphere.position.set(0, 1.95, 0);
  tooth.add(apexSphere);

  return {
    root,
    update: (values) => {
      const malmgren = num(values, 'malmgrenGrade', 0); // 0..4
      const ariScore = num(values, 'ariScore', 0); // 0..3
      const wslScore = num(values, 'wslScore', 0); // 0..3
      const bracketTorque = num(values, 'bracketTorqueDeg', 12);
      const debonded = bool(values, 'debonded', false);

      const bracketObj = tooth.getObjectByName('bracket');
      if (bracketObj) {
        bracketObj.visible = !debonded;
        bracketObj.position.z = debonded ? 0.55 : 0.22;
      }

      // Tooth torque visualization
      tooth.rotation.x = THREE.MathUtils.degToRad(bracketTorque - 12);

      // Malmgren root resorption grades 0..4
      const rootShorten = malmgren * 0.22;
      apexSphere.visible = malmgren > 0;
      apexSphere.position.y = 1.95 - rootShorten;
      apexSphere.scale.setScalar(0.75 + malmgren * 0.25);

      // Gorelick WSL
      wslRim.visible = wslScore > 0;
      wslRim.scale.setScalar(0.8 + wslScore * 0.35);

      // ARI composite remnant
      ariPad.visible = debonded && ariScore > 0;
      ariPad.scale.setScalar(ariScore === 1 ? 0.65 : ariScore === 2 ? 0.9 : 1.15);

      return [
        { label: 'Malmgren Root', value: `Grade ${malmgren}`, tone: malmgren >= 3 ? 'warn' : 'normal' },
        { label: 'Gorelick WSL', value: `Score ${wslScore}`, tone: wslScore >= 2 ? 'warn' : 'normal' },
        { label: 'ARI / Torque', value: `ARI ${ariScore} · ${bracketTorque}°`, tone: 'accent' },
      ];
    },
    dispose: () => disposeObject3D(root),
  };
}

export function createSceneForConfig(
  sceneKind: ThreeSceneKind,
  mode: string,
  mats: OrthodonticPaletteMaterials
): ThreeSceneHandle {
  switch (sceneKind) {
    case 'arch-occlusion':
      return createArchOcclusionScene(mode, mats);
    case 'craniofacial-ceph':
      return createCraniofacialCephScene(mode, mats);
    case 'imaging-tomography':
      return createImagingTomographyScene(mode, mats);
    case 'biomechanics-force':
      return createBiomechanicsScene(mode, mats);
    case 'embryology-eruption':
      return createEmbryologyScene(mode, mats);
    case 'bracket-indices':
      return createBracketIndicesScene(mode, mats);
    default:
      return createArchOcclusionScene(mode, mats);
  }
}
