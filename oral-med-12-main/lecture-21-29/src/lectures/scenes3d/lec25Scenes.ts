import * as THREE from 'three';
import { createCellularTexture, tagInspectable } from '../../components/three/anatomyHelpers';
import type { Sandbox3DConfig, Sandbox3DState } from '../../types/lecture';

export const lec25VascularDiascopy3D: Sandbox3DConfig = {
  id: 'lec25-3d-vascular-diascopy',
  title: '3D Vascular Anomaly & Glass-Slide Diascopy Simulator',
  subtitle: 'Apply glass-slide pressure to distinguish blanchable vascular lesions from non-blanchable anomalies & test flow',
  badgeText: 'Lecture 25 · 3D Vascular Hemodynamics',
  modeLabel: 'Lesion Category',
  modes: [
    {
      id: 'hemangioma',
      label: 'Infantile Hemangioma',
      summary: 'True endothelial neoplasm; appears weeks after birth, rapid proliferative phase, ~50% involute.',
    },
    {
      id: 'avm-high',
      label: 'High-Flow Vascular Malformation',
      summary: 'Present at birth; arterial/AV shunt is firm, warm & pulsatile; NEVER involutes.',
    },
    {
      id: 'venous-low',
      label: 'Low-Flow Capillary/Venous',
      summary: 'Soft, compressible, non-pulsatile blue-purple malformation; blanches completely on diascopy.',
    },
    {
      id: 'lymphatic',
      label: 'Lymphatic Malformation',
      summary: '80–90% occur in first 2 yrs; racemose/pebbly vesicles; treated with sclerotherapy (OK-432/bleomycin).',
    },
  ],
  sliderALabel: 'Glass Slide Diascopy Pressure',
  sliderBLabel: 'Vascular Flow / Maturation',
  toggleLabel: 'Reveal Feeding Vessel Channels',
  cameraPresets: [
    { id: 'iso', label: '3D Diascopy', position: [3.8, 2.9, 4.4], target: [0, 0.25, 0] },
    { id: 'top', label: 'Glass Slide View', position: [0, 5.2, 1.3], target: [0, 0.2, 0] },
    { id: 'side', label: 'Vessel Depth', position: [4.5, 0.9, 0.4], target: [0, 0.1, 0] },
  ],
  accessibleSummary:
    'Interactive 3D mucosal vascular anomaly with a glass diascopy slide descending onto the lesion surface. Increasing diascopy pressure compresses soft low-flow lesions and evacuates blood (blanching), while internal channels demonstrate pulsatile high-flow vs static lymphatic fluid.',
  buildScene: (scene) => {
    const root = new THREE.Group();
    scene.add(root);

    const mucosaTex = createCellularTexture('#EEB0B7', '#CA6B78', 180);
    const mucosaMat = new THREE.MeshStandardMaterial({
      map: mucosaTex,
      color: 0xeeb0b7,
      roughness: 0.55,
      transparent: true,
      opacity: 0.9,
    });
    const baseBlock = new THREE.Mesh(new THREE.BoxGeometry(3.5, 1.0, 2.3), mucosaMat);
    baseBlock.position.y = -0.45;
    root.add(baseBlock);

    // Lesion Mass
    const lesionMat = new THREE.MeshPhysicalMaterial({
      color: 0x991b1b,
      roughness: 0.25,
      clearcoat: 0.6,
    });
    const lesionDome = new THREE.Mesh(new THREE.SphereGeometry(0.75, 24, 18), lesionMat);
    lesionDome.scale.set(1.25, 0.58, 1.0);
    lesionDome.position.set(0, 0.08, 0);
    tagInspectable(
      lesionDome,
      'vascular-dome',
      'Vascular / Lymphatic Lesion',
      'Diascopy Target',
      'Glass slide pressure evacuates intravascular blood, turning red/purple vascular lesions pale (positive blanching), unlike extravasated blood or pigmented nevi.'
    );
    root.add(lesionDome);

    // Pebbly Lymphatic Vesicles
    const vesicles = new THREE.Group();
    const vMat = new THREE.MeshPhysicalMaterial({
      color: 0xfde68a,
      roughness: 0.15,
      transmission: 0.4,
      transparent: true,
      opacity: 0.85,
    });
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      const rad = i % 2 === 0 ? 0.38 : 0.18;
      const v = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), vMat);
      v.position.set(Math.cos(ang) * rad, 0.36, Math.sin(ang) * rad * 0.8);
      vesicles.add(v);
    }
    root.add(vesicles);

    // Internal Vessel Channels
    const vesselGroup = new THREE.Group();
    const vesselMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3 });
    const feeder = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 3.2, 14), vesselMat);
    feeder.rotation.z = Math.PI / 2;
    feeder.position.y = -0.35;
    vesselGroup.add(feeder);
    root.add(vesselGroup);

    // Glass Diascopy Slide
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      roughness: 0.06,
      metalness: 0.05,
      transparent: true,
      opacity: 0.48,
      clearcoat: 1.0,
    });
    const slide = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 1.3), glassMat);
    slide.position.set(0, 1.45, 0);
    slide.rotation.y = 0.22;
    tagInspectable(
      slide,
      'diascopy-slide',
      'Clear Glass Diascopy Slide',
      'Clinical Blanching Test',
      'Press firmly against suspected vascular lesions to assess compressibility and intravascular blood evacuation.'
    );
    root.add(slide);

    let modeId = 'hemangioma';
    let pressure = 0;
    let flow = 0.5;

    const updateState = (state: Sandbox3DState) => {
      modeId = state.modeId;
      pressure = state.sliderA / 100;
      flow = state.sliderB / 100;

      // Slide descends smoothly onto lesion
      slide.position.y = THREE.MathUtils.lerp(1.45, 0.32, pressure);
      mucosaMat.opacity = state.toggleFlag ? 0.45 : 0.92;
      vesselGroup.visible = state.toggleFlag;
      vesicles.visible = modeId === 'lymphatic';

      // Compressibility & Blanching
      const compress = modeId === 'avm-high' ? pressure * 0.18 : pressure * 0.55;
      lesionDome.scale.set(1.25 + compress * 0.25, 0.58 * (1 - compress), 1.0 + compress * 0.2);

      if (modeId === 'hemangioma') {
        const base = new THREE.Color(0xb91c1c);
        const pale = new THREE.Color(0xf6cdd1);
        lesionMat.color.lerpColors(base, pale, pressure * 0.85);
        vesselMat.color.setHex(0xdc2626);
      } else if (modeId === 'avm-high') {
        // High-flow stays deep red and firm
        lesionMat.color.lerpColors(new THREE.Color(0xdc2626), new THREE.Color(0xef4444), pressure * 0.25);
        vesselMat.color.setHex(0xef4444);
      } else if (modeId === 'venous-low') {
        const blue = new THREE.Color(0x3730a3);
        const pale = new THREE.Color(0xe2e8f0);
        lesionMat.color.lerpColors(blue, pale, pressure * 0.9);
        vesselMat.color.setHex(0x4338ca);
      } else {
        // Lymphatic: translucent amber-pink pebbly mass
        lesionMat.color.setHex(0xdda19a);
        vesselMat.color.setHex(0xfde047);
      }
    };

    const tick = (_dt: number, elapsed: number) => {
      if (modeId === 'avm-high') {
        const pulse = 1 + Math.sin(elapsed * (4.5 + flow * 4)) * 0.065;
        lesionDome.scale.y = 0.58 * (1 - pressure * 0.18) * pulse;
      } else if (modeId === 'hemangioma') {
        const gentle = 1 + Math.sin(elapsed * 2.5) * 0.025;
        lesionDome.scale.x = (1.25 + pressure * 0.14) * gentle;
      }
    };

    return {
      updateState,
      tick,
      dispose: () => {
        mucosaTex.dispose();
      },
    };
  },
};

export const lec25SoftTissueTumors3D: Sandbox3DConfig = {
  id: 'lec25-3d-soft-tissue-tumors',
  title: 'Benign Soft Tissue Tumors & MEN 2B Neuro-Pathology',
  subtitle: 'Inspect Papilloma, Keratoacanthoma crater, Granular Cell PEH, Lipoma & MEN 2B Neuromas',
  badgeText: 'Lecture 25 · 3D Tumor Architecture',
  modeLabel: 'Tumor Type',
  modes: [
    {
      id: 'papilloma',
      label: 'Squamous Papilloma (HPV 6/11)',
      summary: 'Exophytic <1 cm cauliflower/papillary fronds on palate or tongue; avoid viral aerosol during excision.',
    },
    {
      id: 'keratoacanthoma',
      label: 'Keratoacanthoma (Lip)',
      summary: 'Dome-shaped crater filled with central keratin plug; closely mimics squamous cell carcinoma.',
    },
    {
      id: 'men2b',
      label: 'MEN 2B Mucosal Neuromas',
      summary: 'RET Met918Thr mutation: oral neuromas + thick lips herald medullary thyroid carcinoma (<1 yr thyroidectomy!).',
    },
    {
      id: 'gct',
      label: 'Granular Cell Tumor (Tongue)',
      summary: 'Dorsal tongue nodule with pseudoepitheliomatous hyperplasia (PEH) overlying eosinophilic granular cells.',
    },
    {
      id: 'lipoma',
      label: 'Oral Lipoma (>40 yrs)',
      summary: 'Soft yellowish mature adipose lobules beneath thin overlying mucosa (buccal mucosa / tongue).',
    },
  ],
  sliderALabel: 'Tumor Growth / Exophytic Projection',
  sliderBLabel: 'Cutaway Section Depth',
  toggleLabel: 'Highlight Histologic Hallmark',
  cameraPresets: [
    { id: 'iso', label: '3D Cutaway', position: [3.9, 2.7, 4.4], target: [0, 0.3, 0] },
    { id: 'top', label: 'Surface Morphology', position: [0, 5.1, 1.6], target: [0, 0.2, 0] },
    { id: 'side', label: 'Profile View', position: [4.6, 1.2, 0.3], target: [0, 0.3, 0] },
  ],
  accessibleSummary:
    'Interactive 3D mucosal architecture showing squamous papilloma fronds, keratoacanthoma central keratin crater, MEN 2B plexiform mucosal neuromas, granular cell tumor with pseudoepitheliomatous hyperplasia, and yellow submucosal lipoma lobules.',
  buildScene: (scene) => {
    const root = new THREE.Group();
    scene.add(root);

    const mucosaMat = new THREE.MeshStandardMaterial({
      color: 0xeaa2a8,
      roughness: 0.55,
      transparent: true,
      opacity: 0.92,
    });
    const baseBlock = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.95, 2.2), mucosaMat);
    baseBlock.position.y = -0.45;
    root.add(baseBlock);

    // 1. Papilloma Fronds
    const papGroup = new THREE.Group();
    const papMat = new THREE.MeshStandardMaterial({ color: 0xfaf0f2, roughness: 0.5 });
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2;
      const r = i % 2 === 0 ? 0.32 : 0.14;
      const frond = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.62, 10), papMat);
      frond.position.set(Math.cos(ang) * r, 0.32, Math.sin(ang) * r);
      frond.rotation.z = -Math.cos(ang) * 0.28;
      frond.rotation.x = Math.sin(ang) * 0.28;
      papGroup.add(frond);
    }
    tagInspectable(
      papGroup,
      'papilloma',
      'Squamous Papilloma Projections',
      'HPV 6 & 11',
      'Pedunculated cauliflower-like projections <1 cm. Surgical removal must control smoke/aerosol to avoid HPV seeding.'
    );

    // 2. Keratoacanthoma Crater + Plug
    const kaGroup = new THREE.Group();
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.45, 0.22, 16, 26),
      new THREE.MeshStandardMaterial({ color: 0xdf767d, roughness: 0.45 })
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.24;
    const plug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.34, 0.52, 18),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 })
    );
    plug.position.y = 0.28;
    kaGroup.add(rim, plug);
    tagInspectable(
      kaGroup,
      'keratoacanthoma',
      'Keratoacanthoma Central Keratin Plug',
      'Upper Lip UV-Exposed Crater',
      'Central keratin-filled crater surrounded by smooth rolled mucosal rim; mimics well-differentiated SCC histologically.'
    );

    // 3. MEN 2B Neuromas (Tortuous white-pink neural bundles)
    const menGroup = new THREE.Group();
    const neuromaMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.35,
      emissive: 0x000000,
    });
    for (let i = -1; i <= 1; i++) {
      const nodule = new THREE.Mesh(new THREE.TorusKnotGeometry(0.22, 0.07, 48, 8), neuromaMat);
      nodule.position.set(i * 0.62, 0.18, (i % 2) * 0.2);
      nodule.scale.set(0.95, 0.65, 0.95);
      menGroup.add(nodule);
    }
    tagInspectable(
      menGroup,
      'men2b',
      'MEN 2B Oral Mucosal Neuromas',
      'RET Gene (Met918Thr) Emergency Flag',
      'Multiple lip/tongue/buccal mucosal neuromas signal high risk of aggressive medullary thyroid carcinoma and pheochromocytoma.',
      'Prophylactic total thyroidectomy is indicated BEFORE age 1 year.'
    );

    // 4. Granular Cell Tumor + PEH pegs
    const gctGroup = new THREE.Group();
    const gctCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 18, 14),
      new THREE.MeshStandardMaterial({ color: 0xf4a261, roughness: 0.55 })
    );
    gctCore.position.y = -0.18;
    const pehMat = new THREE.MeshStandardMaterial({ color: 0xf4b6b8, roughness: 0.45 });
    for (let i = -2; i <= 2; i++) {
      const peg = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.45, 10), pehMat);
      peg.rotation.x = Math.PI;
      peg.position.set(i * 0.22, 0.2, 0);
      gctGroup.add(peg);
    }
    gctGroup.add(gctCore);
    tagInspectable(
      gctGroup,
      'gct',
      'Granular Cell Tumor & PEH',
      'Dorsal Tongue · Female Predilection',
      'Overlying pseudoepitheliomatous hyperplasia (PEH) can be misdiagnosed as squamous cell carcinoma on superficial biopsy.'
    );

    // 5. Lipoma Lobules
    const lipomaGroup = new THREE.Group();
    const fatMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });
    const fatOffsets: [number, number, number][] = [
      [-0.25, -0.1, 0.1],
      [0.24, -0.12, -0.05],
      [0, -0.05, 0.25],
      [0.05, -0.18, -0.24],
    ];
    for (const [fx, fy, fz] of fatOffsets) {
      const lob = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), fatMat);
      lob.position.set(fx, fy, fz);
      lipomaGroup.add(lob);
    }
    tagInspectable(
      lipomaGroup,
      'lipoma',
      'Oral Lipoma (Mature Adipocytes)',
      'Soft Yellowish Submucosal Mass (>40 yrs)',
      'Slow-growing lobulated adipose tumor that floats in formalin and shines yellow through thin buccal mucosa.'
    );

    root.add(papGroup, kaGroup, menGroup, gctGroup, lipomaGroup);

    const updateState = (state: Sandbox3DState) => {
      const growth = 0.65 + (state.sliderA / 100) * 0.7;
      const transparency = state.sliderB / 100;
      mucosaMat.opacity = 0.95 - transparency * 0.6;

      papGroup.visible = state.modeId === 'papilloma';
      kaGroup.visible = state.modeId === 'keratoacanthoma';
      menGroup.visible = state.modeId === 'men2b';
      gctGroup.visible = state.modeId === 'gct';
      lipomaGroup.visible = state.modeId === 'lipoma';

      papGroup.scale.setScalar(growth);
      kaGroup.scale.setScalar(growth);
      menGroup.scale.setScalar(growth * 0.92);
      gctGroup.scale.setScalar(growth);
      lipomaGroup.scale.setScalar(growth);

      neuromaMat.emissive.setHex(state.toggleFlag ? 0xc9a24b : 0x000000);
      neuromaMat.emissiveIntensity = state.toggleFlag ? 0.45 : 0;
      plug.material.emissive.setHex(state.toggleFlag ? 0xf59e0b : 0x000000);
      plug.material.emissiveIntensity = state.toggleFlag ? 0.35 : 0;
    };

    return {
      updateState,
      dispose: () => {},
    };
  },
};
