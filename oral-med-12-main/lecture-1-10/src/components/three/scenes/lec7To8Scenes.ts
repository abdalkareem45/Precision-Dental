import * as THREE from 'three';
import type { ThreeSandboxConfig } from '../../../types/lecture';
import { createDentalPalette, tagMesh } from '../dentalMaterials';

export const LEC7_SCENES: [ThreeSandboxConfig, ThreeSandboxConfig] = [
  {
    id: 'lec7-3d-epithelium',
    title: '3D Stratified Squamous Epithelium & Red/White Optics Lab',
    subtitle: 'Morph tissue layers across Hyperkeratosis, Acanthosis, Leukoedema, Candidal Pseudomembrane, Atrophy, Erosion & Vascularity',
    objectiveTag: 'Structural Optics of Lesions',
    interactionHint: 'Orbit cross-section block · Toggle Cutaway to inspect stratum corneum, spinosum, basal layer & lamina propria vessels',
    modeLabel: 'Structural Mechanism',
    modes: [
      { value: 'normal', label: 'Normal Non-Keratinized' },
      { value: 'hyperkeratosis', label: 'Hyperkeratosis (White)' },
      { value: 'leukoedema', label: 'Leukoedema (Epithelial Edema)' },
      { value: 'pseudomembrane', label: 'Candidal Pseudomembrane' },
      { value: 'atrophy', label: 'Atrophic Erythema (Red)' },
      { value: 'vascular', label: 'Vascular Dilatation (Red)' },
    ],
    defaultMode: 'hyperkeratosis',
    intensityLabel: 'Pathologic Severity',
    intensityMin: 10,
    intensityMax: 100,
    intensityUnit: '%',
    defaultIntensity: 75,
    supportsCutaway: true,
    cutawayLabel: 'Slice Histologic Edge',
    supportsAnimation: false,
    nonWebglSummary:
      'White lesions arise from increased stratum corneum/hyperkeratosis, acanthosis, intracellular edema (leukoedema), subepithelial fibrosis reducing vascularity, or scrapable microbial pseudomembranes. Red lesions reflect epithelial atrophy, erosion, or vascular proliferation/dilatation.',
    buildScene: (root) => {
      const pal = createDentalPalette();
      const clickableMeshes: THREE.Object3D[] = [];

      // Stratum Corneum / Keratin Cap
      const keratinMat = pal.keratinWhite.clone();
      const keratin = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.24, 2.0), keratinMat);
      keratin.position.y = 0.72;
      tagMesh(keratin, 'keratin', clickableMeshes);
      root.add(keratin);

      // Stratum Spinosum / Epithelium Body
      const spinosumMat = pal.mucosa.clone();
      const spinosum = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.56, 2.0), spinosumMat);
      spinosum.position.y = 0.34;
      tagMesh(spinosum, 'spinosum', clickableMeshes);
      root.add(spinosum);

      // Lamina Propria Connective Tissue
      const laminaMat = pal.dentin.clone();
      laminaMat.color.setHex(0xe8b4b8);
      const lamina = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.72, 2.0), laminaMat);
      lamina.position.y = -0.32;
      tagMesh(lamina, 'lamina', clickableMeshes);
      root.add(lamina);

      // Blood Vessels inside Lamina Propria
      const vesselGroup = new THREE.Group();
      for (let i = -2; i <= 2; i++) {
        const v = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.9, 10), pal.arteryRed);
        v.rotation.x = Math.PI / 2;
        v.position.set(i * 0.5, -0.15, 0);
        vesselGroup.add(v);
      }
      tagMesh(vesselGroup, 'vessels', clickableMeshes);
      root.add(vesselGroup);

      // Fungal Pseudomembrane Curds + Hyphae (scrapable surface layer)
      const pseudomemGroup = new THREE.Group();
      for (let i = 0; i < 14; i++) {
        const curd = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), pal.enamel);
        curd.scale.set(1.2, 0.55, 1.1);
        curd.position.set(-0.9 + (i % 5) * 0.45, 0.68, -0.5 + Math.floor(i / 5) * 0.5);
        pseudomemGroup.add(curd);
      }
      tagMesh(pseudomemGroup, 'pseudomembrane', clickableMeshes);
      root.add(pseudomemGroup);

      return {
        parts: [
          {
            id: 'keratin',
            label: 'Stratum Corneum (Keratin Layer)',
            role: 'Light Reflection Barrier',
            clinicalNote: 'Hydrated thickened keratin reflects white light and masks underlying vascular redness.',
          },
          {
            id: 'spinosum',
            label: 'Stratum Spinosum & Epithelial Thickness',
            role: 'Acanthosis vs Atrophy',
            clinicalNote: 'Acanthosis/intracellular edema (leukoedema) appears white; epithelial thinning/atrophy lets red lamina propria shine through.',
          },
          {
            id: 'pseudomembrane',
            label: 'Candidal Pseudomembrane (Scrapable)',
            role: 'Hyphae + Neutrophils + Slough',
            clinicalNote: 'Milk-curd plaques composed of desquamated epithelium, Candida hyphae, and neutrophils; wiping exposes raw bleeding erythema.',
          },
          {
            id: 'vessels',
            label: 'Lamina Propria Capillary Plexus',
            role: 'Red vs Fibrotic Pale Hue',
            clinicalNote: 'Dilatation/proliferation turns mucosa fiery red; subepithelial fibrosis reduces vascularity making mucosa appear pale/white.',
          },
        ],
        clickableMeshes,
        update: (_elapsed, _dt, cur) => {
          const sev = cur.intensity / 100;
          keratin.visible = false;
          pseudomemGroup.visible = false;
          spinosum.scale.y = 1;
          spinosum.position.y = 0.34;
          spinosumMat.color.setHex(0xd9737d);
          vesselGroup.children.forEach((v) => v.scale.set(1, 1, 1));

          if (cur.mode === 'hyperkeratosis') {
            keratin.visible = true;
            keratin.scale.y = 0.45 + sev * 1.45;
            keratin.position.y = 0.62 + sev * 0.16;
          } else if (cur.mode === 'leukoedema') {
            spinosum.scale.y = 1 + sev * 0.65;
            spinosumMat.color.lerpColors(new THREE.Color(0xd9737d), new THREE.Color(0xeadce0), sev * 0.85);
          } else if (cur.mode === 'pseudomembrane') {
            pseudomemGroup.visible = true;
            pseudomemGroup.scale.setScalar(0.75 + sev * 0.4);
          } else if (cur.mode === 'atrophy') {
            spinosum.scale.y = Math.max(0.22, 1 - sev * 0.72);
            spinosum.position.y = 0.08 + spinosum.scale.y * 0.25;
            spinosumMat.color.setHex(0xc23042);
          } else if (cur.mode === 'vascular') {
            vesselGroup.children.forEach((v) => v.scale.set(1 + sev * 1.8, 1, 1 + sev * 1.8));
            spinosumMat.color.setHex(0xc93b4b);
          }

          const zS = cur.cutaway ? 0.52 : 1;
          keratin.scale.z = zS;
          spinosum.scale.z = zS;
          lamina.scale.z = zS;
        },
        statusReadout: (cur) => {
          const map: Record<string, string> = {
            normal: 'Normal Non-Keratinized Mucosa: Thin stratum spinosum without keratin cap over balanced capillaries.',
            hyperkeratosis: `Hyperkeratosis (${cur.intensity}%): Thickened hydrated stratum corneum scatters white light (non-scrapable).`,
            leukoedema: `Leukoedema (${cur.intensity}%): Intracellular spinosum edema creates opalescent white veil that vanishes when stretched.`,
            pseudomembrane: `Candidal Pseudomembrane (${cur.intensity}%): Surface fungal hyphae + sloughed cells — wipes off leaving red base.`,
            atrophy: `Epithelial Atrophy (${cur.intensity}%): Reduced cell layers expose underlying subepithelial blood vessels (erythematous).`,
            vascular: `Vascular Dilatation (${cur.intensity}%): Engorged/proliferating lamina propria vessels produce fiery red hue.`,
          };
          return map[cur.mode] ?? '';
        },
      };
    },
  },
  {
    id: 'lec7-3d-denture-biofilm',
    title: '3D Acrylic Denture Biofilm & Newton Stomatitis Model',
    subtitle: 'Inspect maxillary denture fit porosity, nocturnal shielding from saliva, and Newton Type I, II & III palatal progression',
    objectiveTag: 'Denture Stomatitis (~70%)',
    interactionHint: 'Lift denture off palate using slider · Inspect Newton Type I–III palatal mucosa & acrylic pores',
    modeLabel: 'Newton Classification',
    modes: [
      { value: 'type1', label: 'Newton I (Pinpoint Erythema)' },
      { value: 'type2', label: 'Newton II (Diffuse Smooth)' },
      { value: 'type3', label: 'Newton III (Granular Papillary)' },
      { value: 'soak', label: 'Nocturnal Removal & Hygiene' },
    ],
    defaultMode: 'type2',
    intensityLabel: 'Lift Denture Off Palate',
    intensityMin: 0,
    intensityMax: 100,
    intensityUnit: '%',
    defaultIntensity: 60,
    supportsCutaway: false,
    supportsAnimation: false,
    nonWebglSummary:
      'Denture stomatitis affects ~70% of denture wearers: porous acrylic traps Candida, shields mucosa from cleansing saliva and antibodies, and sloughed epithelial cells supply nitrogen. Manage by removing denture at night and soaking.',
    buildScene: (root) => {
      const pal = createDentalPalette();
      const clickableMeshes: THREE.Object3D[] = [];

      // Palatal Mucosa Dome
      const palateMat = pal.mucosa.clone();
      const palate = new THREE.Mesh(new THREE.SphereGeometry(1.15, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.55), palateMat);
      palate.scale.set(1.05, 0.55, 1.25);
      palate.position.y = -0.35;
      tagMesh(palate, 'palate-mucosa', clickableMeshes);
      root.add(palate);

      // Newton Type I Pinpoint Petechiae / Spots
      const pinpointGroup = new THREE.Group();
      for (let i = 0; i < 16; i++) {
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), pal.erythemaRed);
        const a = i * 0.85;
        const r = 0.22 + (i % 4) * 0.18;
        dot.position.set(Math.cos(a) * r, 0.16, Math.sin(a) * r * 1.1);
        pinpointGroup.add(dot);
      }
      tagMesh(pinpointGroup, 'newton-lesion', clickableMeshes);
      root.add(pinpointGroup);

      // Newton Type III Papillary Granular Nodules
      const papillaryGroup = new THREE.Group();
      for (let i = 0; i < 24; i++) {
        const cobble = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), pal.erythemaRed);
        const a = i * 0.7;
        const r = 0.12 + (i % 5) * 0.14;
        cobble.position.set(Math.cos(a) * r, 0.19, Math.sin(a) * r * 1.15);
        cobble.scale.set(1, 0.8, 1);
        papillaryGroup.add(cobble);
      }
      tagMesh(papillaryGroup, 'newton-lesion', clickableMeshes);
      root.add(papillaryGroup);

      // Removable Acrylic Denture Base + Teeth
      const dentureGroup = new THREE.Group();
      const acrylic = new THREE.Mesh(
        new THREE.SphereGeometry(1.12, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.52),
        pal.acrylicPink,
      );
      acrylic.scale.set(1.05, 0.55, 1.25);
      dentureGroup.add(acrylic);

      // Fungal Biofilm Colonies on Fitting Surface
      const biofilm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.75, 0.85, 0.05, 24),
        pal.ulcerFibrin,
      );
      biofilm.position.y = 0.22;
      dentureGroup.add(biofilm);

      tagMesh(dentureGroup, 'denture-base', clickableMeshes);
      root.add(dentureGroup);

      return {
        parts: [
          {
            id: 'denture-base',
            label: 'Porous Acrylic Denture Fitting Surface',
            role: 'Candida Reservoir & Saliva Shield',
            clinicalNote: 'Micro-porosities trap C. albicans; continuous nocturnal wear blocks salivary flushing and IgA, fueling biofilm overgrowth.',
          },
          {
            id: 'palate-mucosa',
            label: 'Denture-Bearing Palatal Mucosa',
            role: 'Newton Type I / II / III Spectrum',
            clinicalNote: 'Type I: localized pinpoint hyperemia; Type II: diffuse smooth erythema matching denture outline; Type III: central granular papillary hyperplasia.',
          },
          {
            id: 'newton-lesion',
            label: 'Newton Type I–III Surface Changes',
            role: 'Staging & Hygiene Response',
            clinicalNote: 'Leave denture out at night and soak in cleansing/antimicrobial solution (avoid chlorhexidine + nystatin concurrently!).',
          },
        ],
        clickableMeshes,
        update: (_elapsed, _dt, cur) => {
          const lift = (cur.intensity / 100) * 1.15;
          dentureGroup.position.y = -0.25 + lift;

          pinpointGroup.visible = cur.mode === 'type1';
          papillaryGroup.visible = cur.mode === 'type3';
          biofilm.visible = cur.mode !== 'soak';

          if (cur.mode === 'type2' || cur.mode === 'type3') {
            palateMat.color.setHex(0xb82030);
          } else if (cur.mode === 'type1') {
            palateMat.color.setHex(0xd9737d);
          } else {
            palateMat.color.setHex(0xe59aa3);
            dentureGroup.position.y = 0.9;
          }
        },
        statusReadout: (cur) => {
          if (cur.mode === 'type1') return 'Newton Type I: Localized pinpoint erythematous foci under denture base.';
          if (cur.mode === 'type2') return 'Newton Type II: Diffuse smooth generalized erythema outlining the acrylic denture.';
          if (cur.mode === 'type3') return 'Newton Type III: Granular / papillary hyperplasia of central hard palate beneath chronic biofilm.';
          return 'Nocturnal Removal & Antimicrobial Soak: Restores salivary flow, removes Candida biofilm reservoir.';
        },
      };
    },
  },
];

export const LEC8_SCENES: [ThreeSandboxConfig, ThreeSandboxConfig] = [
  {
    id: 'lec8-3d-olp-osmf',
    title: '3D Subepithelial Pathology Lab (OLP vs OSMF vs Dysplasia)',
    subtitle: 'Compare CD8+ basal cell liquefaction in OLP vs arecoline Collagen Type I fibrosis in OSMF vs multi-focal Field Cancerization',
    objectiveTag: 'Immunopathologic & OPMD Histopath',
    interactionHint: 'Toggle Cross-Section · Switch pathology to see basal T-cell attack, collagen fibrosis, or epithelial atypia',
    modeLabel: 'Micro-Architecture Mode',
    modes: [
      { value: 'olp', label: 'Oral Lichen Planus (CD8+ Band)' },
      { value: 'osmf', label: 'Oral Submucous Fibrosis (OSMF)' },
      { value: 'field', label: 'Field Cancerization / Dysplasia' },
      { value: 'leukoedema', label: 'Leukoedema (Stretch Test)' },
    ],
    defaultMode: 'olp',
    intensityLabel: 'Disease Activity / Stretch Force',
    intensityMin: 0,
    intensityMax: 100,
    intensityUnit: '%',
    defaultIntensity: 75,
    supportsCutaway: true,
    cutawayLabel: 'Reveal Basement Membrane',
    supportsAnimation: true,
    animationLabel: 'Animate T-Cells / Stretch',
    nonWebglSummary:
      'OLP shows CD8+ T-lymphocyte band-like infiltrate triggering basal keratinocyte apoptosis (liquefaction degeneration). OSMF shows arecoline-driven Collagen Type I accumulation, reduced collagenase, and atrophic epithelium causing trismus. Field cancerization explains multi-focal SCC relapse.',
    buildScene: (root) => {
      const pal = createDentalPalette();
      const clickableMeshes: THREE.Object3D[] = [];

      const epiMat = pal.mucosa.clone();
      const epi = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.55, 1.9), epiMat);
      epi.position.y = 0.45;
      tagMesh(epi, 'epithelium', clickableMeshes);
      root.add(epi);

      // Wickham Striae Surface Lattice (OLP)
      const striaeGroup = new THREE.Group();
      for (let i = -3; i <= 3; i++) {
        const line = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.04, 0.05), pal.keratinWhite);
        line.position.set(0, 0.74, i * 0.22);
        line.rotation.y = i % 2 === 0 ? 0.35 : -0.35;
        striaeGroup.add(line);
      }
      tagMesh(striaeGroup, 'striae', clickableMeshes);
      root.add(striaeGroup);

      // Lamina Propria
      const laminaMat = pal.dentin.clone();
      laminaMat.color.setHex(0xe8b4b8);
      const lamina = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.85, 1.9), laminaMat);
      lamina.position.y = -0.25;
      tagMesh(lamina, 'lamina', clickableMeshes);
      root.add(lamina);

      // Band-like CD8+ T-Cell Infiltrate Spheres (OLP)
      const tcellGroup = new THREE.Group();
      for (let i = 0; i < 18; i++) {
        const tc = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), pal.brandBlue);
        tc.position.set(-1.1 + (i % 9) * 0.27, 0.14, i < 9 ? -0.35 : 0.35);
        tcellGroup.add(tc);
      }
      tagMesh(tcellGroup, 'cd8-band', clickableMeshes);
      root.add(tcellGroup);

      // Dense Type I Collagen Bands (OSMF)
      const collagenGroup = new THREE.Group();
      for (let i = 0; i < 7; i++) {
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.75, 10), pal.enamel);
        band.rotation.z = Math.PI / 2;
        band.position.set(0, -0.05 - i * 0.1, (i % 2 === 0 ? 0.3 : -0.3));
        collagenGroup.add(band);
      }
      tagMesh(collagenGroup, 'collagen-bands', clickableMeshes);
      root.add(collagenGroup);

      // Multi-focal Field Cancerization Foci
      const fociGroup = new THREE.Group();
      const fociPos: [number, number][] = [[-0.85, 0.3], [0, -0.15], [0.85, 0.2]];
      fociPos.forEach(([fx, fz]) => {
        const f = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.62, 16), pal.lymphMalignant);
        f.position.set(fx, 0.48, fz);
        fociGroup.add(f);
      });
      tagMesh(fociGroup, 'field-foci', clickableMeshes);
      root.add(fociGroup);

      return {
        parts: [
          {
            id: 'striae',
            label: 'Wickham Striae Surface Network',
            role: 'Clinical Hallmark of OLP',
            clinicalNote: 'Lacy white interlacing striae bilaterally on posterior buccal mucosa; DIF distinguishes OLP from MMP, PV, and Lupus.',
          },
          {
            id: 'cd8-band',
            label: 'Subepithelial CD8+ T-Cell Band',
            role: 'Basal Cell Apoptosis',
            clinicalNote: 'Cytotoxic CD8+ lymphocytes attack basal keratinocytes (liquefaction degeneration), producing saw-tooth rete ridges.',
          },
          {
            id: 'collagen-bands',
            label: 'Dense Collagen Type I Fibrous Bands',
            role: 'OSMF Trismus Mechanism',
            clinicalNote: 'Areca nut arecoline boosts lysyl oxidase & Collagen I while suppressing collagenases → marble-like blanched mucosa & trismus.',
          },
          {
            id: 'field-foci',
            label: 'Multi-Focal Field Cancerization',
            role: 'OPMD Genetic Instability',
            clinicalNote: 'Carcinogen exposure (tobacco/alcohol) mutates broad mucosal fields, causing synchronous or metachronous dysplasia/SCC.',
          },
        ],
        clickableMeshes,
        update: (elapsed, _dt, cur) => {
          const sev = cur.intensity / 100;
          striaeGroup.visible = cur.mode === 'olp';
          tcellGroup.visible = cur.mode === 'olp';
          collagenGroup.visible = cur.mode === 'osmf';
          fociGroup.visible = cur.mode === 'field';

          epi.scale.set(1, 1, cur.cutaway ? 0.55 : 1);
          lamina.scale.set(1, 1, cur.cutaway ? 0.55 : 1);
          epiMat.color.setHex(0xd9737d);
          laminaMat.color.setHex(0xe8b4b8);

          if (cur.mode === 'olp') {
            tcellGroup.children.forEach((tc, idx) => {
              const drift = cur.animateFlow ? Math.sin(elapsed * 2.5 + idx) * 0.04 : 0;
              tc.position.y = 0.08 + sev * 0.08 + drift;
            });
          } else if (cur.mode === 'osmf') {
            epi.scale.y = 1 - sev * 0.45; // epithelial atrophy
            laminaMat.color.lerpColors(new THREE.Color(0xe8b4b8), new THREE.Color(0xf4efe6), sev); // marble pale
            collagenGroup.scale.setScalar(0.8 + sev * 0.25);
          } else if (cur.mode === 'field') {
            fociGroup.scale.setScalar(0.75 + sev * 0.45);
          } else if (cur.mode === 'leukoedema') {
            epi.scale.x = 1 + sev * 0.45; // cheek stretching flattens edema!
            epiMat.color.lerpColors(new THREE.Color(0xebd9de), new THREE.Color(0xd9737d), sev);
          }
        },
        statusReadout: (cur) => {
          if (cur.mode === 'olp') return `Oral Lichen Planus (${cur.intensity}%): Wickham striae + band-like CD8+ infiltrate attacking basal layer.`;
          if (cur.mode === 'osmf') return `OSMF (${cur.intensity}%): Atrophic epithelium over avascular marble-white Type I collagen bands (trismus).`;
          if (cur.mode === 'field') return `Field Cancerization (${cur.intensity}%): Multi-focal genetically altered epithelial clones across mucosa.`;
          return `Leukoedema Stretch Test (${cur.intensity}% stretch): Stretching buccal mucosa flattens intracellular edema so milky hue vanishes.`;
        },
      };
    },
  },
  {
    id: 'lec8-3d-site-risk',
    title: '3D Intraoral High-Risk Site & Contact Reaction Map',
    subtitle: 'Locate high-risk OPMD zones (floor of mouth, lateral tongue), PVL gingiva, OLCR amalgam site & Smoker’s Palate',
    objectiveTag: 'Anatomical Site Stratification',
    interactionHint: 'Orbit jaw/palate · Tap glowing mucosal target to inspect malignant potential & etiology',
    modeLabel: 'Site Pattern',
    modes: [
      { value: 'all', label: 'All Risk & Contact Zones' },
      { value: 'high-risk', label: 'High-Risk Erythro/Leukoplakia' },
      { value: 'olcr', label: 'OLCR Amalgam Contact' },
      { value: 'smokers-palate', label: 'Smoker’s Palate (Nicotine)' },
    ],
    defaultMode: 'all',
    intensityLabel: 'Lesion Prominence',
    intensityMin: 10,
    intensityMax: 100,
    intensityUnit: '%',
    defaultIntensity: 75,
    supportsCutaway: false,
    supportsAnimation: false,
    nonWebglSummary:
      'Floor of mouth and lateral/ventral tongue are high-risk sites for leukoplakia and erythroplakia. Oral lichenoid contact reactions (OLCR) align directly with amalgam/gold restorations (>90% heal 1–2 mo post-replacement). Smoker’s palate shows white palatal keratosis dotted with inflamed red minor salivary duct orifices.',
    buildScene: (root) => {
      const pal = createDentalPalette();
      const clickableMeshes: THREE.Object3D[] = [];

      // Lower Jaw + Tongue Base
      const mandible = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.2, 12, 28, Math.PI), pal.mucosa);
      mandible.rotation.x = Math.PI / 2;
      mandible.position.y = -0.35;
      root.add(mandible);

      // Amalgam Restoration Molar (for OLCR)
      const molar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.3, 0.32), pal.enamel);
      molar.position.set(1.05, -0.08, 0.05);
      const amalgam = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.22), pal.metalChrome);
      amalgam.position.set(1.05, 0.06, 0.05);
      tagMesh(amalgam, 'amalgam', clickableMeshes);
      root.add(molar, amalgam);

      // OLCR Contact Lesion adjacent to amalgam
      const olcrPatch = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 14), pal.keratinWhite);
      olcrPatch.scale.set(0.35, 0.7, 1.3);
      olcrPatch.position.set(1.24, -0.02, 0.05);
      tagMesh(olcrPatch, 'olcr', clickableMeshes);
      root.add(olcrPatch);

      // High-Risk Floor of Mouth / Lateral Tongue Erythroplakia
      const erythro = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 14), pal.erythemaRed);
      erythro.scale.set(0.95, 0.25, 1.35);
      erythro.position.set(-0.55, -0.36, 0.35);
      tagMesh(erythro, 'erythroplakia', clickableMeshes);
      root.add(erythro);

      // Palatal Dome for Smoker's Palate
      const palate = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.2, 0.14, 24), pal.keratinWhite);
      palate.position.set(0, 0.95, -0.1);
      tagMesh(palate, 'smokers-palate', clickableMeshes);
      root.add(palate);

      const ductDots = new THREE.Group();
      for (let i = 0; i < 10; i++) {
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), pal.erythemaRed);
        const a = i * 1.3;
        const r = 0.2 + (i % 3) * 0.24;
        dot.position.set(Math.cos(a) * r, 0.87, Math.sin(a) * r - 0.1);
        ductDots.add(dot);
      }
      tagMesh(ductDots, 'smokers-palate', clickableMeshes);
      root.add(ductDots);

      return {
        parts: [
          {
            id: 'erythroplakia',
            label: 'Floor of Mouth / Lateral Tongue (High-Risk)',
            role: '91% Carcinoma / Severe Dysplasia',
            clinicalNote: 'Fiery red velvety sharply demarcated patch; floor of mouth and ventral/lateral tongue carry highest malignancy risk.',
          },
          {
            id: 'olcr',
            label: 'OLCR Contact Site Adjacent to Amalgam',
            role: 'Delayed Type IV Hypersensitivity',
            clinicalNote: 'Strictly confined to mucosa contacting corroded amalgam; >90% resolve within 1–2 months after replacing the restoration.',
          },
          {
            id: 'smokers-palate',
            label: 'Smoker’s Palate (Nicotine Stomatitis)',
            role: 'Thermal + Chemical Keratosis',
            clinicalNote: 'Diffuse white palate punctuated by red dots (inflamed minor salivary gland duct orifices); benign unless reverse chutta smoking.',
          },
        ],
        clickableMeshes,
        update: (_elapsed, _dt, cur) => {
          const s = 0.65 + (cur.intensity / 100) * 0.55;
          erythro.scale.set(0.95 * s, 0.25, 1.35 * s);
          olcrPatch.scale.set(0.35, 0.7 * s, 1.3 * s);
          palate.visible = cur.mode === 'all' || cur.mode === 'smokers-palate';
          ductDots.visible = palate.visible;
          olcrPatch.visible = cur.mode === 'all' || cur.mode === 'olcr';
          erythro.visible = cur.mode === 'all' || cur.mode === 'high-risk';
        },
        statusReadout: (cur) => {
          if (cur.mode === 'high-risk') return 'High-Risk Zone: Fiery red erythroplakia in floor of mouth / lateral tongue — urgent biopsy mandatory.';
          if (cur.mode === 'olcr') return 'OLCR Zone: Lichenoid reaction touching amalgam restoration — >90% heal 1–2 mo post-replacement.';
          if (cur.mode === 'smokers-palate') return 'Smoker’s Palate: Hyperkeratotic palatal mucosa with red inflamed accessory salivary duct orifices.';
          return 'All Intraoral Risk & Contact Zones: Tap each highlighted site to compare malignant vs reactive etiology.';
        },
      };
    },
  },
];
