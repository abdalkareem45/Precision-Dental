import * as THREE from 'three';
import { AnatomicalMaterials } from './materials';

/**
 * Builds an anatomical multi-part tooth (crown + root + optional visible pulp core).
 */
export function buildAnatomicalTooth(
  mats: AnatomicalMaterials,
  opts: {
    crownScale?: [number, number, number];
    rootLength?: number;
    showPulp?: boolean;
    translucentCrown?: boolean;
  } = {}
): THREE.Group {
  const {
    crownScale = [0.16, 0.24, 0.14],
    rootLength = 0.42,
    showPulp = false,
    translucentCrown = false,
  } = opts;
  const g = new THREE.Group();

  // Crown via LatheGeometry profile for natural incisal/occlusal taper
  const crownPts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.45, 0.05),
    new THREE.Vector2(0.55, 0.35),
    new THREE.Vector2(0.5, 0.72),
    new THREE.Vector2(0.38, 0.96),
    new THREE.Vector2(0.001, 1.0),
  ];
  const crownGeo = new THREE.LatheGeometry(crownPts, 20);
  const crownMat = translucentCrown
    ? new THREE.MeshPhysicalMaterial({
        color: 0xfbfaf5,
        roughness: 0.18,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
      })
    : mats.enamel;
  const crown = new THREE.Mesh(crownGeo, crownMat);
  crown.scale.set(crownScale[0] * 1.9, crownScale[1], crownScale[2] * 1.9);
  crown.castShadow = true;
  crown.receiveShadow = true;
  g.add(crown);

  // Root cone tapering apically
  const rootGeo = new THREE.ConeGeometry(crownScale[0] * 0.78, rootLength, 18);
  rootGeo.rotateX(Math.PI);
  const root = new THREE.Mesh(rootGeo, mats.dentin);
  root.position.y = -rootLength / 2 + 0.02;
  root.castShadow = true;
  g.add(root);

  if (showPulp) {
    const pulpGeo = new THREE.ConeGeometry(crownScale[0] * 0.28, rootLength * 0.9, 12);
    pulpGeo.rotateX(Math.PI);
    const pulpRoot = new THREE.Mesh(pulpGeo, mats.pulp);
    pulpRoot.position.y = -rootLength * 0.42;
    g.add(pulpRoot);

    const pulpChamberGeo = new THREE.SphereGeometry(crownScale[0] * 0.42, 12, 12);
    const pulpChamber = new THREE.Mesh(pulpChamberGeo, mats.pulp);
    pulpChamber.position.y = crownScale[1] * 0.32;
    g.add(pulpChamber);
  }

  return g;
}

/**
 * Builds a horseshoe mandibular body (left & right halves so fractures can displace segments).
 */
export function buildMandibleHalves(
  mats: AnatomicalMaterials,
  opts: {
    atrophic?: boolean;
    translucent?: boolean;
    includeTeeth?: boolean;
  } = {}
): {
  root: THREE.Group;
  leftSegment: THREE.Group;
  rightSegment: THREE.Group;
} {
  const { atrophic = false, translucent = false, includeTeeth = true } = opts;
  const root = new THREE.Group();
  const leftSegment = new THREE.Group();
  const rightSegment = new THREE.Group();

  const boneMat = translucent ? mats.boneCorticalTranslucent : mats.boneCortical;
  const bodyRadius = atrophic ? 0.14 : 0.24;

  // Build left and right curved horseshoe mandibular bodies + ramus + condyle + coronoid
  const buildSide = (side: 1 | -1, targetGroup: THREE.Group) => {
    const bodyCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.5, 1.38),
      new THREE.Vector3(side * 0.52, -0.52, 1.24),
      new THREE.Vector3(side * 1.05, -0.5, 0.65),
      new THREE.Vector3(side * 1.32, -0.45, -0.15),
      new THREE.Vector3(side * 1.42, -0.35, -0.78),
    ]);
    const bodyGeo = new THREE.TubeGeometry(bodyCurve, 28, bodyRadius, 14, false);
    const bodyMesh = new THREE.Mesh(bodyGeo, boneMat);
    bodyMesh.scale.set(0.85, atrophic ? 0.85 : 1.32, 1.0);
    bodyMesh.castShadow = !translucent;
    bodyMesh.receiveShadow = true;
    targetGroup.add(bodyMesh);

    // Ascending ramus
    const ramusCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 1.42, -0.35, -0.78),
      new THREE.Vector3(side * 1.44, 0.18, -0.92),
      new THREE.Vector3(side * 1.44, 0.72, -1.04),
    ]);
    const ramusGeo = new THREE.TubeGeometry(ramusCurve, 14, 0.2, 12, false);
    const ramusMesh = new THREE.Mesh(ramusGeo, boneMat);
    ramusMesh.scale.set(0.55, 1.0, 1.55);
    ramusMesh.castShadow = !translucent;
    targetGroup.add(ramusMesh);

    // Condylar neck & head
    const condyleNeckGeo = new THREE.CylinderGeometry(0.085, 0.11, 0.36, 12);
    const condyleNeck = new THREE.Mesh(condyleNeckGeo, boneMat);
    condyleNeck.position.set(side * 1.44, 0.9, -1.1);
    condyleNeck.rotation.x = -0.25;
    targetGroup.add(condyleNeck);

    const condyleHeadGeo = new THREE.SphereGeometry(0.15, 16, 14);
    const condyleHead = new THREE.Mesh(condyleHeadGeo, boneMat);
    condyleHead.scale.set(1.35, 0.82, 0.92);
    condyleHead.position.set(side * 1.44, 1.08, -1.14);
    targetGroup.add(condyleHead);

    // Coronoid process
    const coronoidGeo = new THREE.ConeGeometry(0.12, 0.42, 12);
    const coronoid = new THREE.Mesh(coronoidGeo, boneMat);
    coronoid.position.set(side * 1.42, 0.92, -0.68);
    coronoid.rotation.x = 0.22;
    targetGroup.add(coronoid);

    // Inferior alveolar nerve canal inside body
    const ianCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 1.38, 0.28, -0.92),
      new THREE.Vector3(side * 1.36, -0.28, -0.7),
      new THREE.Vector3(side * 1.24, -0.46, -0.1),
      new THREE.Vector3(side * 0.92, -0.46, 0.76),
    ]);
    const ianGeo = new THREE.TubeGeometry(ianCurve, 20, 0.032, 8, false);
    const ianMesh = new THREE.Mesh(ianGeo, mats.nerveGold);
    targetGroup.add(ianMesh);

    if (includeTeeth && !atrophic) {
      const toothPositions: [number, number, number, number][] = [
        [side * 0.14, -0.18, 1.38, 0.11],
        [side * 0.34, -0.18, 1.32, 0.11],
        [side * 0.56, -0.18, 1.2, 0.13],
        [side * 0.78, -0.18, 0.98, 0.14],
        [side * 0.98, -0.18, 0.7, 0.15],
        [side * 1.16, -0.18, 0.32, 0.18],
        [side * 1.28, -0.18, -0.1, 0.19],
      ];
      toothPositions.forEach(([tx, ty, tz, sc]) => {
        const t = buildAnatomicalTooth(mats, {
          crownScale: [sc, sc * 1.5, sc],
          rootLength: 0.24,
        });
        t.position.set(tx, ty, tz);
        targetGroup.add(t);
      });
    }
  };

  buildSide(-1, leftSegment);
  buildSide(1, rightSegment);

  root.add(leftSegment);
  root.add(rightSegment);

  return { root, leftSegment, rightSegment };
}

/**
 * Builds an anatomical upper facial skeleton / maxilla + zygoma + orbital rims for midface & pain sandboxes.
 */
export function buildMidfaceSkeleton(
  mats: AnatomicalMaterials,
  opts: { translucent?: boolean } = {}
): THREE.Group {
  const { translucent = false } = opts;
  const g = new THREE.Group();
  const boneMat = translucent ? mats.boneCorticalTranslucent : mats.boneCortical;

  // Maxillary alveolar horseshoe
  const maxCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.2, 0.05, -0.2),
    new THREE.Vector3(-0.92, 0.05, 0.65),
    new THREE.Vector3(-0.45, 0.05, 1.18),
    new THREE.Vector3(0, 0.05, 1.32),
    new THREE.Vector3(0.45, 0.05, 1.18),
    new THREE.Vector3(0.92, 0.05, 0.65),
    new THREE.Vector3(1.2, 0.05, -0.2),
  ]);
  const maxAlvGeo = new THREE.TubeGeometry(maxCurve, 30, 0.22, 12, false);
  const maxAlv = new THREE.Mesh(maxAlvGeo, boneMat);
  maxAlv.scale.set(1, 1.15, 1);
  g.add(maxAlv);

  // Anterior nasal walls + piriform aperture pillars
  [-1, 1].forEach((side) => {
    const pillarGeo = new THREE.CylinderGeometry(0.11, 0.15, 0.95, 12);
    const pillar = new THREE.Mesh(pillarGeo, boneMat);
    pillar.position.set(side * 0.28, 0.62, 1.12);
    pillar.rotation.z = side * 0.12;
    g.add(pillar);

    // Zygomaticomaxillary buttress & body
    const zygoBodyGeo = new THREE.BoxGeometry(0.46, 0.42, 0.34);
    const zygoBody = new THREE.Mesh(zygoBodyGeo, boneMat);
    zygoBody.position.set(side * 1.02, 0.65, 0.68);
    zygoBody.rotation.y = side * -0.45;
    g.add(zygoBody);

    // Zygomatic arch
    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 1.15, 0.68, 0.56),
      new THREE.Vector3(side * 1.44, 0.68, -0.05),
      new THREE.Vector3(side * 1.38, 0.7, -0.75),
    ]);
    const archGeo = new THREE.TubeGeometry(archCurve, 16, 0.07, 10, false);
    const arch = new THREE.Mesh(archGeo, boneMat);
    g.add(arch);

    // Orbital rim ring
    const rimGeo = new THREE.TorusGeometry(0.34, 0.065, 10, 24);
    const rim = new THREE.Mesh(rimGeo, boneMat);
    rim.position.set(side * 0.58, 1.05, 0.96);
    rim.rotation.y = side * 0.18;
    g.add(rim);

    // Maxillary sinus translucent volume
    const sinusGeo = new THREE.SphereGeometry(0.32, 14, 14);
    const sinus = new THREE.Mesh(sinusGeo, mats.sinusSpace);
    sinus.position.set(side * 0.66, 0.48, 0.58);
    g.add(sinus);
  });

  // Nasal bridge & supraorbital bar
  const nasalGeo = new THREE.ConeGeometry(0.2, 0.58, 8);
  const nasal = new THREE.Mesh(nasalGeo, boneMat);
  nasal.position.set(0, 1.08, 1.15);
  nasal.rotation.x = 0.35;
  g.add(nasal);

  const frontalGeo = new THREE.CylinderGeometry(1.18, 1.14, 0.34, 24, 1, false, -Math.PI * 0.42, Math.PI * 0.84);
  const frontal = new THREE.Mesh(frontalGeo, boneMat);
  frontal.position.set(0, 1.48, 0.08);
  g.add(frontal);

  return g;
}
