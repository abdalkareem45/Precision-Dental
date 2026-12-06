import * as THREE from 'three';
import {
  buildDentalArchCurve,
  buildToothMesh,
  createCellularTexture,
  tagInspectable,
} from '../../components/three/anatomyHelpers';
import type { Sandbox3DConfig, Sandbox3DState } from '../../types/lecture';

export const lec21MucosaMelanin3D: Sandbox3DConfig = {
  id: 'lec21-3d-melanin-histology',
  title: 'Oral Mucosa & Pigment Depth Block',
  subtitle: 'Explore epithelial basal melanin, lamina propria incontinence & exogenous metal deposition',
  badgeText: 'Lecture 21 · 3D Histology',
  modeLabel: 'Pigment Etiology',
  modes: [
    {
      id: 'addison',
      label: "Addison's / ACTH",
      summary: '↑ POMC → α-MSH stimulates basal melanocytes + lamina propria melanin incontinence.',
    },
    {
      id: 'peutz',
      label: 'Peutz-Jeghers',
      summary: 'STK11/LKB1 mutation: ↑ basilar melanin WITHOUT increased melanocyte count.',
    },
    {
      id: 'nf1',
      label: 'NF-1 (Macromelanosomes)',
      summary: 'Basilar melanosis containing characteristic giant melanosomes.',
    },
    {
      id: 'amalgam',
      label: 'Amalgam Tattoo',
      summary: 'Exogenous silver-mercury granules stippling collagen, vessels & nerve fibers.',
    },
    {
      id: 'ochronosis',
      label: 'Ochronosis',
      summary: 'Chronic hydroquinone deposits non-melanin yellow-brown ochronotic pigment in dermis.',
    },
  ],
  sliderALabel: 'Layer Separation (Explode)',
  sliderBLabel: 'Pigment Load / Chronicity',
  toggleLabel: 'Highlight Basement Membrane',
  cameraPresets: [
    { id: 'iso', label: '3/4 Cutaway', position: [4.2, 2.7, 4.8], target: [0, 0.1, 0] },
    { id: 'basal', label: 'Basal Zone', position: [0.4, 0.7, 4.3], target: [0, 0.25, 0] },
    { id: 'top', label: 'Surface View', position: [0, 5.4, 1.4], target: [0, 0, 0] },
  ],
  accessibleSummary:
    'Interactive 3D mucosal block displaying stratified squamous epithelium, basal melanocytes with dendritic processes, the basement membrane zone, superficial lamina propria blood vessels, and deep connective tissue collagen. Switching etiologies shows basal melanin synthesis (Addison, Peutz-Jeghers, NF-1) versus deep exogenous amalgam granules or ochronotic pigment.',
  buildScene: (scene) => {
    const root = new THREE.Group();
    scene.add(root);

    const epiTex = createCellularTexture('#F4B8B8', '#D97B8A', 220);
    const lpTex = createCellularTexture('#E89A9C', '#B54E5A', 180);

    const superficialMat = new THREE.MeshPhysicalMaterial({
      map: epiTex,
      color: 0xf6c2c2,
      roughness: 0.45,
      clearcoat: 0.3,
      transparent: true,
      opacity: 0.9,
    });
    const basalMat = new THREE.MeshStandardMaterial({
      color: 0xd98a7c,
      roughness: 0.52,
    });
    const bmMat = new THREE.MeshStandardMaterial({
      color: 0xc9a24b,
      roughness: 0.35,
      emissive: 0x000000,
    });
    const lpMat = new THREE.MeshStandardMaterial({
      map: lpTex,
      color: 0xe38f94,
      roughness: 0.65,
    });
    const melanocyteMat = new THREE.MeshStandardMaterial({
      color: 0x4a2511,
      roughness: 0.4,
    });

    // Layer 1: Superficial / Spinous Epithelium
    const epiLayer = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.75, 2.2), superficialMat);
    epiLayer.position.y = 0.85;
    epiLayer.castShadow = true;
    epiLayer.receiveShadow = true;
    tagInspectable(
      epiLayer,
      'epi',
      'Stratified Squamous Epithelium',
      'Superficial & Spinous Layers',
      'Receives melanosomes transferred from basal melanocyte dendrites; darkened surface clinically appears brown-black depending on depth.',
      'Melanin deeper in lamina propria scatters light (Tyndall effect) and looks blue-gray.'
    );

    // Layer 2: Basal Cell Layer
    const basalLayer = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.3, 2.2), basalMat);
    basalLayer.position.y = 0.3;
    basalLayer.castShadow = true;
    tagInspectable(
      basalLayer,
      'basal',
      'Basal Epithelial Layer',
      'Melanocyte-Keratinocyte Unit',
      'Contains melanocytes that synthesize melanin via tyrosinase. In Peutz-Jeghers syndrome, melanin increases without melanocyte proliferation.',
      'ACTH and α-MSH share their first 13 amino acids, driving basal melanogenesis in Addison disease.'
    );

    // Layer 3: Basement Membrane
    const bmLayer = new THREE.Mesh(new THREE.BoxGeometry(3.24, 0.08, 2.24), bmMat);
    bmLayer.position.y = 0.1;
    tagInspectable(
      bmLayer,
      'bm',
      'Basement Membrane Zone',
      'Epithelial-Connective Boundary',
      'Separates epithelial melanocytes from subepithelial connective tissue. Pigment dropping across this zone is termed melanin incontinence.'
    );

    // Layer 4: Lamina Propria + Vessel
    const lpLayer = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.95, 2.2), lpMat);
    lpLayer.position.y = -0.5;
    lpLayer.receiveShadow = true;
    tagInspectable(
      lpLayer,
      'lp',
      'Lamina Propria & Vessels',
      'Subepithelial Connective Tissue',
      'Houses collagen bundles, nerve fibers, and capillaries. Amalgam particles stain collagen & vessel walls; macrophages clear minocycline soft-tissue pigment over months.'
    );

    const vesselMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.35 });
    const vessel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 3.28, 16), vesselMat);
    vessel.rotation.z = Math.PI / 2;
    vessel.position.set(0, -0.45, 0.4);
    tagInspectable(
      vessel,
      'vessel',
      'Submucosal Capillary & Vessel Wall',
      'Vascular & Exogenous Target',
      'Amalgam silver/mercury selectively binds elastin and reticulin in vessel walls; extravasated RBCs degrade into hemosiderin (ecchymosis/hemochromatosis).'
    );

    // Melanocytes (dendritic star clusters sitting in basal layer)
    const melanocytesGroup = new THREE.Group();
    const melPositions: [number, number][] = [
      [-0.95, -0.45],
      [-0.3, 0.35],
      [0.35, -0.25],
      [0.95, 0.4],
    ];
    const melBodyGeo = new THREE.SphereGeometry(0.13, 14, 12);
    const dendriteGeo = new THREE.CylinderGeometry(0.025, 0.04, 0.48, 8);
    const melMeshes: THREE.Group[] = [];
    for (let i = 0; i < melPositions.length; i++) {
      const [mx, mz] = melPositions[i];
      const mGrp = new THREE.Group();
      mGrp.position.set(mx, 0.32, mz);
      const body = new THREE.Mesh(melBodyGeo, melanocyteMat);
      mGrp.add(body);
      for (let d = 0; d < 4; d++) {
        const arm = new THREE.Mesh(dendriteGeo, melanocyteMat);
        arm.position.set(Math.cos(d * 1.57) * 0.16, 0.18, Math.sin(d * 1.57) * 0.16);
        arm.rotation.set(Math.sin(d) * 0.45, 0, Math.cos(d) * 0.45);
        mGrp.add(arm);
      }
      melMeshes.push(mGrp);
      melanocytesGroup.add(mGrp);
    }
    tagInspectable(
      melanocytesGroup,
      'melanocytes',
      'Dendritic Melanocytes',
      'Neural Crest Derived Cells',
      'Transfer melanosomes into surrounding keratinocytes. Hyperplasia or hyperactivity varies by syndrome.',
      'Vitiligo represents autoimmune destruction of these melanocytes; labial lesions lack a hair-follicle melanocyte reservoir.'
    );

    // Pigment / Exogenous Granules (Instanced-like simple pool of spheres)
    const granuleGroup = new THREE.Group();
    const granuleGeo = new THREE.SphereGeometry(0.055, 10, 8);
    const granuleMat = new THREE.MeshStandardMaterial({ color: 0x3a2010, roughness: 0.3 });
    const granules: { mesh: THREE.Mesh; baseX: number; baseZ: number; inEpi: boolean }[] = [];
    for (let i = 0; i < 36; i++) {
      const gMesh = new THREE.Mesh(granuleGeo, granuleMat);
      const bx = ((i * 37) % 26) / 10 - 1.3;
      const bz = ((i * 53) % 18) / 10 - 0.9;
      const inEpi = i < 18;
      gMesh.position.set(bx, inEpi ? 0.55 : -0.35, bz);
      granuleGroup.add(gMesh);
      granules.push({ mesh: gMesh, baseX: bx, baseZ: bz, inEpi });
    }
    tagInspectable(
      granuleGroup,
      'granules',
      'Pigment Granules / Deposits',
      'Melanosomes, Macromelanosomes, or Amalgam/Ochronotic Particles',
      'Size, composition, and histological depth change according to the selected condition.'
    );

    root.add(epiLayer, basalLayer, bmLayer, lpLayer, vessel, melanocytesGroup, granuleGroup);

    let currentState: Sandbox3DState = {
      modeId: 'addison',
      sliderA: 25,
      sliderB: 50,
      toggleFlag: false,
    };

    const updateState = (state: Sandbox3DState) => {
      currentState = state;
      const explode = (state.sliderA / 100) * 0.75;
      const load = state.sliderB / 100;

      epiLayer.position.y = 0.85 + explode * 1.1;
      basalLayer.position.y = 0.3 + explode * 0.45;
      bmLayer.position.y = 0.1;
      lpLayer.position.y = -0.5 - explode * 0.65;
      vessel.position.y = -0.45 - explode * 0.65;
      melanocytesGroup.position.y = explode * 0.45;

      bmMat.emissive.setHex(state.toggleFlag ? 0xc9a24b : 0x000000);
      bmMat.emissiveIntensity = state.toggleFlag ? 0.55 : 0;

      // Mode-specific visual pathology
      if (state.modeId === 'addison') {
        basalMat.color.setHex(0xb86b5e);
        granuleMat.color.setHex(0x3a1f0d);
        melanocyteMat.color.setHex(0x3a1f0d);
        melMeshes.forEach((m, idx) => m.scale.setScalar(0.85 + load * 0.45 + idx * 0.02));
      } else if (state.modeId === 'peutz') {
        basalMat.color.setHex(0xc97b6d);
        granuleMat.color.setHex(0x4a2713);
        melMeshes.forEach((m) => m.scale.setScalar(0.75)); // NO ↑ melanocyte count
      } else if (state.modeId === 'nf1') {
        basalMat.color.setHex(0xcf8474);
        granuleMat.color.setHex(0x2b1708);
        melMeshes.forEach((m) => m.scale.setScalar(0.9 + load * 0.2));
      } else if (state.modeId === 'amalgam') {
        basalMat.color.setHex(0xeba9a5);
        granuleMat.color.setHex(0x1f2937); // Dark metallic silver-black
        melMeshes.forEach((m) => m.scale.setScalar(0.65));
      } else {
        // Ochronosis
        basalMat.color.setHex(0xe09b92);
        granuleMat.color.setHex(0xb47b1e); // Yellow-brown non-melanin ochronotic fibers
        melMeshes.forEach((m) => m.scale.setScalar(0.6));
      }

      const activeCount = Math.max(6, Math.round(granules.length * (0.2 + 0.8 * load)));
      granules.forEach((g, idx) => {
        g.mesh.visible = idx < activeCount;
        if (state.modeId === 'nf1') {
          g.mesh.scale.setScalar(idx % 3 === 0 ? 1.85 : 0.9); // Macromelanosomes
          g.mesh.position.y = (g.inEpi ? 0.42 : 0.28) + explode * 0.55;
        } else if (state.modeId === 'amalgam') {
          g.mesh.scale.setScalar(0.75 + (idx % 3) * 0.25);
          g.mesh.position.y = -0.25 - (idx % 5) * 0.14 - explode * 0.65; // Deep lamina propria + vessel
        } else if (state.modeId === 'ochronosis') {
          g.mesh.scale.set(1.5, 0.65, 0.75); // Banana-shaped / elongated ochronotic fibers
          g.mesh.position.y = -0.22 - (idx % 4) * 0.14 - explode * 0.65;
        } else if (state.modeId === 'peutz') {
          g.mesh.scale.setScalar(0.95);
          g.mesh.position.y = 0.34 + (idx % 3) * 0.08 + explode * 0.48; // Strictly basilar
        } else {
          // Addison: basal + melanin incontinence in superficial LP
          g.mesh.scale.setScalar(1.0);
          g.mesh.position.y = g.inEpi
            ? 0.45 + explode * 0.6
            : -0.15 - (idx % 3) * 0.08 - explode * 0.45;
        }
      });
    };

    const tick = (_dt: number, elapsed: number) => {
      // Gentle rhythmic pulse on pigment granules when highlighted
      if (currentState.toggleFlag) {
        bmLayer.scale.y = 1 + Math.sin(elapsed * 3.2) * 0.18;
      } else {
        bmLayer.scale.y = 1;
      }
    };

    return {
      updateState,
      tick,
      dispose: () => {
        epiTex.dispose();
        lpTex.dispose();
      },
    };
  },
};

export const lec21OralPigmentArch3D: Sandbox3DConfig = {
  id: 'lec21-3d-oral-pigment-arch',
  title: '3D Oral Cavity Pigmentation Locator',
  subtitle: 'Inspect intraoral distribution patterns across endogenous, vascular & exogenous lesions',
  badgeText: 'Lecture 21 · 3D Clinical Map',
  modeLabel: 'Clinical Condition',
  modes: [
    {
      id: 'addison',
      label: "Addison's / HIV",
      summary: 'Diffuse patchy brown macules across buccal mucosa, gingiva & palate (no site limit).',
    },
    {
      id: 'amalgam',
      label: 'Amalgam Tattoo',
      summary: 'Blue-gray macule adjacent to restored mandibular/maxillary molar gingiva or FOM.',
    },
    {
      id: 'minocycline',
      label: 'Minocycline Bone/Root',
      summary: 'Blue-gray/greenish discoloration visible through translucent alveolar mucosa over roots.',
    },
    {
      id: 'hairy',
      label: 'Black Hairy Tongue',
      summary: 'Elongated hyperkeratotic filiform papillae on dorsal middle/posterior 1/3 tongue.',
    },
    {
      id: 'ecchymosis',
      label: 'Ecchymosis / Petechiae',
      summary: 'Bright red → hemosiderin brown post-trauma; viral petechiae favor soft palate.',
    },
  ],
  sliderALabel: 'Pigment Progression / Intensity',
  sliderBLabel: 'Arch View Angle Openness',
  toggleLabel: 'Periapical Radiograph Overlay',
  cameraPresets: [
    { id: 'front', label: 'Oral View', position: [0, 2.8, 4.6], target: [0, 0, 0] },
    { id: 'lat', label: 'Posterior Molar', position: [3.8, 2.2, 2.2], target: [1.0, 0.1, -0.4] },
    { id: 'tongue', label: 'Dorsal Tongue', position: [0, 4.3, 2.1], target: [0, 0, -0.2] },
  ],
  accessibleSummary:
    'Interactive 3D mandibular arch, gingiva, alveolar bone, restored molars, and dorsal tongue demonstrating exact intraoral sites for Addison diffuse melanosis, amalgam tattoo with radiopaque spherules, minocycline alveolar bone staining, black hairy tongue on the posterior dorsal two-thirds, and palatal/mucosal ecchymosis.',
  buildScene: (scene) => {
    const root = new THREE.Group();
    scene.add(root);

    const gingivaTex = createCellularTexture('#E78B94', '#C45A68', 180);
    const gingivaMat = new THREE.MeshStandardMaterial({
      map: gingivaTex,
      color: 0xe78b94,
      roughness: 0.55,
    });
    const boneMat = new THREE.MeshStandardMaterial({
      color: 0xe6decb,
      roughness: 0.65,
    });
    const enamelMat = new THREE.MeshPhysicalMaterial({
      color: 0xfbf8ef,
      roughness: 0.18,
      clearcoat: 0.75,
    });
    const rootMat = new THREE.MeshStandardMaterial({ color: 0xe0d2a8, roughness: 0.5 });
    const amalgamCrownMat = new THREE.MeshStandardMaterial({
      color: 0x8b95a5,
      metalness: 0.75,
      roughness: 0.25,
    });

    // U-shaped mandibular gingiva & bone
    const archCurve = buildDentalArchCurve(1.45, 1.85);
    const gingivaGeo = new THREE.TubeGeometry(archCurve, 32, 0.36, 12, false);
    const gingivaMesh = new THREE.Mesh(gingivaGeo, gingivaMat);
    gingivaMesh.position.y = -0.22;
    gingivaMesh.scale.set(1, 0.75, 1);
    tagInspectable(
      gingivaMesh,
      'gingiva',
      'Attached Gingiva & Alveolar Mucosa',
      'Primary Intraoral Pigmentation Zone',
      'Frequent site for physiologic melanosis, Addison patches, gingival amalgam tattoos, and translucent minocycline alveolar bone coloration.'
    );
    root.add(gingivaMesh);

    const boneBase = new THREE.Mesh(
      new THREE.TubeGeometry(archCurve, 28, 0.28, 10, false),
      boneMat
    );
    boneBase.position.y = -0.52;
    tagInspectable(
      boneBase,
      'alveolar-bone',
      'Alveolar Bone',
      'Systemic Minocycline & Iron Reservoir',
      'Minocycline chelates calcium and permanently stains bone and tooth roots green/blue/black, shining through thin overlying mucosa.'
    );
    root.add(boneBase);

    // Place teeth along the arch
    const toothCount = 10;
    for (let i = 0; i < toothCount; i++) {
      const t = 0.08 + (i / (toothCount - 1)) * 0.84;
      const pt = archCurve.getPoint(t);
      const isRestoredMolar = i === 1 || i === 8;
      const tooth = buildToothMesh(
        isRestoredMolar ? amalgamCrownMat : enamelMat,
        rootMat,
        0.52,
        i <= 2 || i >= 7
      );
      tooth.position.set(pt.x, -0.05, pt.z);
      tooth.lookAt(0, -0.05, -0.4);
      if (isRestoredMolar) {
        tagInspectable(
          tooth,
          'restored-molar',
          'Amalgam-Restored Molar',
          'Exogenous Tattoo Source',
          'Condensation or removal of silver amalgam restorations embeds radiopaque metal spherules into adjacent gingiva or alveolar mucosa.'
        );
      }
      root.add(tooth);
    }

    // Tongue Assembly
    const tongueMat = new THREE.MeshStandardMaterial({ color: 0xdd7b86, roughness: 0.65 });
    const tongueGroup = new THREE.Group();
    const tongueBody = new THREE.Mesh(new THREE.SphereGeometry(0.95, 22, 16), tongueMat);
    tongueBody.scale.set(0.88, 0.34, 1.32);
    tongueBody.position.set(0, -0.08, -0.32);
    tongueGroup.add(tongueBody);
    tagInspectable(
      tongueGroup,
      'tongue',
      'Dorsal Tongue (Anterior vs Middle/Posterior 1/3)',
      'Hairy Tongue & Bismuth Target',
      'Black hairy tongue affects the middle and posterior 1/3 via elongated hyperkeratotic filiform papillae + chromogenic bacteria. Bismuth subsalicylate causes reversible blackening without papillary elongation.'
    );
    root.add(tongueGroup);

    // Elongated Filiform Papillae Patch (for Hairy Tongue)
    const papillaGroup = new THREE.Group();
    const papGeo = new THREE.ConeGeometry(0.032, 0.28, 6);
    const papMat = new THREE.MeshStandardMaterial({ color: 0x241710, roughness: 0.85 });
    for (let i = 0; i < 42; i++) {
      const angle = (i * 2.399) % (Math.PI * 2);
      const rad = Math.sqrt(i / 42) * 0.52;
      const p = new THREE.Mesh(papGeo, papMat);
      p.position.set(Math.cos(angle) * rad * 0.72, 0.25, -0.58 + Math.sin(angle) * rad * 0.9);
      p.rotation.z = (Math.random() - 0.5) * 0.2;
      papillaGroup.add(p);
    }
    root.add(papillaGroup);

    // Clinical Lesion Patches (Gingival diffuse, Amalgam spot, Ecchymosis)
    const lesionMat = new THREE.MeshStandardMaterial({
      color: 0x3b4252,
      roughness: 0.45,
      transparent: true,
      opacity: 0.9,
    });
    const lesionSpot = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), lesionMat);
    lesionSpot.scale.set(1.2, 0.5, 1.1);
    lesionSpot.position.set(1.28, -0.18, -0.45);
    tagInspectable(
      lesionSpot,
      'lesion-patch',
      'Localized Pigmented Lesion',
      'Dynamic Clinical Presentation',
      'Inspect shape, border, color, and proximity to restorations or trauma sites.'
    );
    root.add(lesionSpot);

    // Radiopaque Amalgam Spherules (visible on Toggle)
    const xrayGroup = new THREE.Group();
    const spheruleGeo = new THREE.SphereGeometry(0.045, 10, 8);
    const spheruleMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x93c5fd,
      emissiveIntensity: 0.85,
      metalness: 0.8,
      roughness: 0.1,
    });
    const offsets: [number, number, number][] = [
      [1.26, -0.12, -0.42],
      [1.33, -0.16, -0.51],
      [1.22, -0.19, -0.37],
      [1.37, -0.1, -0.47],
    ];
    for (const [sx, sy, sz] of offsets) {
      const sp = new THREE.Mesh(spheruleGeo, spheruleMat);
      sp.position.set(sx, sy, sz);
      xrayGroup.add(sp);
    }
    root.add(xrayGroup);

    const updateState = (state: Sandbox3DState) => {
      const intensity = state.sliderA / 100;
      const archSpread = 0.88 + (state.sliderB / 100) * 0.25;
      root.scale.set(archSpread, 1, 1);

      // Reset defaults
      boneMat.color.setHex(0xe6decb);
      gingivaMat.color.setHex(0xe78b94);
      gingivaMat.opacity = 1;
      gingivaMat.transparent = false;
      papillaGroup.visible = false;
      lesionSpot.visible = false;
      xrayGroup.visible = state.toggleFlag;

      if (state.modeId === 'addison') {
        gingivaMat.color.lerpColors(new THREE.Color(0xe78b94), new THREE.Color(0x7c4a3a), intensity * 0.85);
        lesionSpot.visible = true;
        lesionSpot.position.set(-1.1, -0.18, 0.2);
        lesionSpot.scale.set(1.6, 0.45, 1.3);
        lesionMat.color.setHex(0x5c3626);
      } else if (state.modeId === 'amalgam') {
        lesionSpot.visible = true;
        lesionSpot.position.set(1.28, -0.18, -0.45);
        lesionSpot.scale.set(0.9 + intensity * 0.5, 0.45, 0.9 + intensity * 0.5);
        lesionMat.color.setHex(0x283548); // Slate blue-black
      } else if (state.modeId === 'minocycline') {
        boneMat.color.lerpColors(new THREE.Color(0xe6decb), new THREE.Color(0x2d4a53), 0.35 + intensity * 0.65);
        gingivaMat.transparent = true;
        gingivaMat.opacity = 0.62; // Shows underlying stained bone
      } else if (state.modeId === 'hairy') {
        papillaGroup.visible = true;
        papillaGroup.scale.set(1, 0.45 + intensity * 1.15, 1);
      } else {
        // Ecchymosis progression from bright red -> hemosiderin brown over 2 weeks
        lesionSpot.visible = true;
        lesionSpot.position.set(-1.18, -0.15, -0.25);
        lesionSpot.scale.set(1.3, 0.45, 1.3);
        lesionMat.color.lerpColors(new THREE.Color(0xb91c1c), new THREE.Color(0x6b4423), intensity);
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
