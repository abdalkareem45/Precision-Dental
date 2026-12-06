import * as THREE from 'three';
import {
  buildDentalArchCurve,
  buildToothMesh,
  createCellularTexture,
  tagInspectable,
} from '../../components/three/anatomyHelpers';
import type { Sandbox3DConfig, Sandbox3DState } from '../../types/lecture';

export const lec24NormalVariantsArch3D: Sandbox3DConfig = {
  id: 'lec24-3d-normal-variants',
  title: '3D Normal Anatomical Variants Explorer',
  subtitle: 'Locate Torus Palatinus/Mandibularis, Fordyce Spots, Leukoedema & Lingual Varicosities',
  badgeText: 'Lecture 24 · 3D Normal Variants',
  modeLabel: 'Variant Focus',
  modes: [
    {
      id: 'all',
      label: 'All Variants Overview',
      summary: 'Inspect bony exostoses, ventral lingual veins, dorsal geographic patches & buccal lines.',
    },
    {
      id: 'tori',
      label: 'Tori & Exostoses',
      summary: 'Dense cortical bone projections on midline hard palate or lingual premolar mandible (tx only if denture/ulcer).',
    },
    {
      id: 'leukoedema',
      label: 'Leukoedema Stretch Test',
      summary: 'Milky white-gray opalescent buccal fold that DISAPPEARS when mucosa is stretched.',
    },
    {
      id: 'tongue-var',
      label: 'Geographic & Varicosities',
      summary: 'Dorsal migratory bald red zones with white serpiginous border; ventral dilated blue veins.',
    },
  ],
  sliderALabel: 'Buccal Stretch / Tongue Elevation',
  sliderBLabel: 'Variant Prominence',
  toggleLabel: 'Apply Cheek Stretch (Leukoedema Test)',
  cameraPresets: [
    { id: 'iso', label: 'Oral Cavity', position: [3.8, 3.2, 4.4], target: [0, 0, 0] },
    { id: 'lingual', label: 'Lingual Mandible', position: [0, 4.5, 2.2], target: [0, -0.2, 0] },
    { id: 'ventral', label: 'Ventral Tongue', position: [2.6, 0.9, 3.8], target: [0, 0.35, 0] },
  ],
  accessibleSummary:
    'Interactive 3D oral cavity displaying midline palatal torus, bilateral lingual mandibular tori, buccal Fordyce spots/linea alba/leukoedema (which clears when stretched), and dorsal geographic tongue with ventral lingual varicosities.',
  buildScene: (scene) => {
    const root = new THREE.Group();
    scene.add(root);

    const boneMat = new THREE.MeshStandardMaterial({ color: 0xe6decb, roughness: 0.62 });
    const gingivaMat = new THREE.MeshStandardMaterial({ color: 0xe58e95, roughness: 0.55 });
    const enamelMat = new THREE.MeshPhysicalMaterial({ color: 0xfbf8ef, roughness: 0.18, clearcoat: 0.7 });
    const rootMat = new THREE.MeshStandardMaterial({ color: 0xe0d2a8, roughness: 0.5 });

    // Lower Arch + Teeth
    const archCurve = buildDentalArchCurve(1.45, 1.8);
    const gingiva = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 28, 0.32, 12, false), gingivaMat);
    gingiva.position.y = -0.5;
    root.add(gingiva);

    for (let i = 0; i < 10; i++) {
      const t = 0.08 + (i / 9) * 0.84;
      const pt = archCurve.getPoint(t);
      const tooth = buildToothMesh(enamelMat, rootMat, 0.45, i <= 2 || i >= 7);
      tooth.position.set(pt.x, -0.35, pt.z);
      tooth.lookAt(0, -0.35, -0.4);
      root.add(tooth);
    }

    // Bilateral Mandibular Tori (Lingual premolar region)
    const toriGroup = new THREE.Group();
    const tGeo = new THREE.SphereGeometry(0.28, 16, 12);
    const leftTorus = new THREE.Mesh(tGeo, boneMat);
    leftTorus.position.set(-1.02, -0.48, 0.25);
    leftTorus.scale.set(0.85, 0.75, 1.35);
    const rightTorus = new THREE.Mesh(tGeo, boneMat);
    rightTorus.position.set(1.02, -0.48, 0.25);
    rightTorus.scale.set(0.85, 0.75, 1.35);
    const palatineTorus = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 12), boneMat);
    palatineTorus.position.set(0, 1.45, -0.2);
    palatineTorus.scale.set(0.85, 0.55, 1.65);
    toriGroup.add(leftTorus, rightTorus, palatineTorus);
    tagInspectable(
      toriGroup,
      'tori',
      'Torus Mandibularis & Torus Palatinus',
      'Benign Cortical Bone Exostoses (<5–30%, 3rd decade)',
      'Asymptomatic lobulated bony masses. Removal is indicated only for prosthetic denture interference or chronic mucosal ulceration.'
    );
    root.add(toriGroup);

    // Tongue (Elevates to expose Ventral Lingual Varicosities)
    const tongueGroup = new THREE.Group();
    tongueGroup.position.set(0, -0.1, -0.55);
    const tongueMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.88, 22, 16),
      new THREE.MeshStandardMaterial({ color: 0xd9737e, roughness: 0.65 })
    );
    tongueMesh.scale.set(0.82, 0.35, 1.35);
    tongueMesh.position.set(0, 0, 0.55);

    const geoPatch = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.045, 10, 20),
      new THREE.MeshStandardMaterial({ color: 0xfaf8f3, roughness: 0.5 })
    );
    geoPatch.rotation.x = Math.PI / 2;
    geoPatch.position.set(0.18, 0.28, 0.55);

    const varicoseMat = new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.35 });
    const vein1 = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 8, 14, Math.PI), varicoseMat);
    vein1.position.set(-0.22, -0.26, 0.72);
    vein1.rotation.x = Math.PI / 2;
    const vein2 = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 8, 14, Math.PI), varicoseMat);
    vein2.position.set(0.22, -0.26, 0.72);
    vein2.rotation.x = Math.PI / 2;

    tongueGroup.add(tongueMesh, geoPatch, vein1, vein2);
    tagInspectable(
      tongueGroup,
      'tongue-variants',
      'Geographic Tongue & Ventral Varicosities',
      'Dorsal Migratory Erythema + Ventral Dilated Veins',
      'Geographic tongue shows transient bald red patches with white borders; lingual varicosities are benign dilated ventral veins in older adults.'
    );
    root.add(tongueGroup);

    // Buccal Mucosa Wall (Linea Alba, Fordyce Spots, Leukoedema)
    const cheekMat = new THREE.MeshStandardMaterial({ color: 0xe38f94, roughness: 0.55, transparent: true, opacity: 0.85 });
    const cheekWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.1, 2.2), cheekMat);
    cheekWall.position.set(1.88, 0.1, -0.05);
    const leukoMat = new THREE.MeshStandardMaterial({
      color: 0xe5e7eb,
      transparent: true,
      opacity: 0.65,
      roughness: 0.4,
    });
    const leukoVeil = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 0.9), leukoMat);
    leukoVeil.rotation.y = -Math.PI / 2;
    leukoVeil.position.set(1.79, 0.1, -0.05);
    tagInspectable(
      cheekWall,
      'buccal-variants',
      'Buccal Mucosa (Leukoedema, Linea Alba & Fordyce)',
      'Stretch Test Target',
      'Leukoedema is an opalescent white-gray diffuse film that disappears immediately when stretched; Fordyce granules are ectopic sebaceous glands (up to 80%).'
    );
    root.add(cheekWall, leukoVeil);

    const updateState = (state: Sandbox3DState) => {
      const stretchOrElev = state.sliderA / 100;
      const sizeScale = 0.6 + (state.sliderB / 100) * 0.85;

      toriGroup.scale.setScalar(state.modeId === 'tori' || state.modeId === 'all' ? sizeScale : 0.6);
      // Elevate tongue tip upward to inspect ventral lingual varicosities
      tongueGroup.rotation.x = -stretchOrElev * 0.65;

      // Cheek retraction + leukoedema stretch clearing
      cheekWall.position.x = 1.88 + stretchOrElev * 0.45;
      leukoVeil.position.x = 1.79 + stretchOrElev * 0.45;
      const stretched = state.toggleFlag || stretchOrElev > 0.65;
      leukoMat.opacity = stretched ? 0.05 : 0.68;
      geoPatch.visible = state.modeId === 'tongue-var' || state.modeId === 'all';
    };

    return {
      updateState,
      dispose: () => {},
    };
  },
};

export const lec24ReactiveGingival3D: Sandbox3DConfig = {
  id: 'lec24-3d-reactive-gingiva',
  title: 'Reactive Exophytic & Drug-Induced Gingival Lesions',
  subtitle: 'Compare Pyogenic Granuloma, PGCG, POF, Epulis Fissuratum & Phenytoin/Cyclosporine hyperplasia',
  badgeText: 'Lecture 24 · 3D Reactive Growths',
  modeLabel: 'Lesion / Drug',
  modes: [
    {
      id: 'pg',
      label: 'Pyogenic Granuloma',
      summary: 'Highly vascular, red friable lobulated mass (>2:1 female; pregnancy tumor shrinks postpartum).',
    },
    {
      id: 'pof',
      label: 'Peripheral Ossifying Fibroma',
      summary: 'Exclusively interdental papilla (teens/young females); cellular stroma + bone/cementum calcifications.',
    },
    {
      id: 'pgcg',
      label: 'Peripheral Giant Cell Granuloma',
      summary: 'Exclusively gingival blue-purple nodule with multinucleated giant cells (5x > central).',
    },
    {
      id: 'phenytoin',
      label: 'Phenytoin Hyperplasia (~50%)',
      summary: 'Firm, dense fibrous pink interdental enlargement (most fibrosis of the 3 drug classes; onset ~1 mo).',
    },
    {
      id: 'cyclosporine',
      label: 'Cyclosporine (~25–30%)',
      summary: 'Edematous/vascular papillary enlargement (LEAST fibrosis; greater inflammatory infiltrate).',
    },
  ],
  sliderALabel: 'Lesion Growth / Hyperplasia Grade',
  sliderBLabel: 'Plaque Biofilm Factor',
  toggleLabel: 'Section Cutaway (Stroma & Calcifications)',
  cameraPresets: [
    { id: 'iso', label: 'Interdental View', position: [2.8, 1.9, 3.8], target: [0, 0.25, 0] },
    { id: 'front', label: 'Labial Aspect', position: [0, 1.3, 4.2], target: [0, 0.25, 0] },
    { id: 'top', label: 'Occlusal', position: [0, 4.6, 1.5], target: [0, 0.1, 0] },
  ],
  accessibleSummary:
    'Interactive 3D anterior maxillary tooth-gingiva segment showing interdental papilla proliferation across pyogenic granuloma, peripheral ossifying fibroma with internal calcifications, peripheral giant cell granuloma, and phenytoin vs cyclosporine drug-induced gingival overgrowth.',
  buildScene: (scene) => {
    const root = new THREE.Group();
    scene.add(root);

    const gingivaTex = createCellularTexture('#EB8F98', '#C65362', 180);
    const gingivaMat = new THREE.MeshStandardMaterial({
      map: gingivaTex,
      color: 0xeb8f98,
      roughness: 0.52,
    });
    const enamelMat = new THREE.MeshPhysicalMaterial({ color: 0xfbf8ef, roughness: 0.16, clearcoat: 0.8 });
    const rootMat = new THREE.MeshStandardMaterial({ color: 0xe2d4aa, roughness: 0.5 });

    // Alveolar Ridge Block
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.0, 1.4), gingivaMat);
    ridge.position.y = -0.45;
    root.add(ridge);

    // Three Anterior/Premolar Teeth
    [-0.9, 0, 0.9].forEach((tx, idx) => {
      const tooth = buildToothMesh(enamelMat, rootMat, 0.72, false);
      tooth.position.set(tx, 0.1, 0);
      tagInspectable(
        tooth,
        `tooth-${idx}`,
        'Maxillary Tooth & Cervical Margin',
        'Plaque Retention Interface',
        'Biofilm accumulation exacerbates inflammatory and drug-induced gingival enlargement (commonly maxillary anterior labial).'
      );
      root.add(tooth);
    });

    // Interdental Papilla / Focal Exophytic Mass
    const massMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.35,
      transparent: true,
      opacity: 0.96,
    });
    const focalMass = new THREE.Mesh(new THREE.SphereGeometry(0.38, 22, 18), massMat);
    focalMass.position.set(0.45, 0.25, 0.36);
    tagInspectable(
      focalMass,
      'focal-mass',
      'Exophytic Gingival Mass',
      'Interdental Papilla Origin',
      'Pyogenic granuloma, POF, and PGCG all clinically mimic each other on the gingiva; biopsy reveals vascular channels vs calcifications vs giant cells.'
    );
    root.add(focalMass);

    // Diffuse Papillary Lobules (for Drug-Induced Gingival Enlargement)
    const drugGroup = new THREE.Group();
    const drugMat = new THREE.MeshStandardMaterial({ color: 0xf4a6b0, roughness: 0.45 });
    const lobuleCoords = [-1.3, -0.45, 0.45, 1.3];
    const lobules = lobuleCoords.map((lx) => {
      const lob = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 14), drugMat);
      lob.position.set(lx, 0.22, 0.35);
      lob.scale.set(0.85, 1.15, 0.85);
      drugGroup.add(lob);
      return lob;
    });
    tagInspectable(
      drugGroup,
      'drug-lobules',
      'Drug-Induced Gingival Overgrowth',
      'Phenytoin (50%) / Cyclosporine (25–30%) / CCBs (5–20%)',
      'Usually starts ~1 month after drug initiation in the maxillary anterior region. Phenytoin produces the most dense collagenous fibrosis; cyclosporine produces the least.'
    );
    root.add(drugGroup);

    // Internal Calcifications (for POF)
    const calcGroup = new THREE.Group();
    const calcMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.3 });
    for (let i = 0; i < 8; i++) {
      const c = new THREE.Mesh(new THREE.DodecahedronGeometry(0.065), calcMat);
      c.position.set(0.45 + ((i % 3) - 1) * 0.1, 0.25 + (Math.floor(i / 3) - 1) * 0.08, 0.36);
      calcGroup.add(c);
    }
    root.add(calcGroup);

    const updateState = (state: Sandbox3DState) => {
      const growth = 0.45 + (state.sliderA / 100) * 1.15;
      const plaque = state.sliderB / 100;
      const isDrug = state.modeId === 'phenytoin' || state.modeId === 'cyclosporine';

      focalMass.visible = !isDrug;
      drugGroup.visible = isDrug;
      calcGroup.visible = state.modeId === 'pof' && state.toggleFlag;
      massMat.opacity = state.toggleFlag ? 0.48 : 0.96;

      if (state.modeId === 'pg') {
        massMat.color.setHex(0xdc2626); // Bright red vascular
        focalMass.scale.setScalar(growth);
      } else if (state.modeId === 'pof') {
        massMat.color.setHex(0xe57373); // Pink-red firm
        focalMass.scale.setScalar(growth * 0.92);
      } else if (state.modeId === 'pgcg') {
        massMat.color.setHex(0x6b2158); // Blue-purple giant cell
        focalMass.scale.setScalar(growth);
      } else if (state.modeId === 'phenytoin') {
        // Dense fibrous firm pink
        drugMat.color.lerpColors(new THREE.Color(0xf6b8c0), new THREE.Color(0xeb7c8c), plaque * 0.45);
        lobules.forEach((l) => l.scale.set(0.95 * growth, 1.2 * growth, 0.95 * growth));
      } else {
        // Cyclosporine: softer hyperemic/edematous
        drugMat.color.lerpColors(new THREE.Color(0xe66575), new THREE.Color(0xc81e3a), 0.35 + plaque * 0.5);
        lobules.forEach((l) => l.scale.set(0.88 * growth, 1.05 * growth, 0.88 * growth));
      }
    };

    return {
      updateState,
      dispose: () => {
        gingivaTex.dispose();
      },
    };
  },
};
