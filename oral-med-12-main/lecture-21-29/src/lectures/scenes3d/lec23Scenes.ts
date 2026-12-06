import * as THREE from 'three';
import { createCellularTexture, tagInspectable } from '../../components/three/anatomyHelpers';
import type { Sandbox3DConfig, Sandbox3DState } from '../../types/lecture';

export const lec23Carcinogenesis3D: Sandbox3DConfig = {
  id: 'lec23-3d-carcinogenesis',
  title: 'Multistep Carcinogenesis & Basement Membrane Invasion',
  subtitle: 'Track progression from 3p/9p/17p LOH through dysplasia to invasive squamous cell carcinoma',
  badgeText: 'Lecture 23 · 3D Molecular Pathology',
  modeLabel: 'Pathologic Stage',
  modes: [
    {
      id: 'normal',
      label: 'Normal + Risk Exposure',
      summary: 'Intact stratification and basement membrane; tobacco/alcohol synergy increases carcinogen permeability.',
    },
    {
      id: 'dysplasia',
      label: 'Severe Dysplasia / CIS',
      summary: 'Loss of heterozygosity (3p, 9p, 17p) & p53/Rb loss cause full-thickness atypia above intact BM.',
    },
    {
      id: 'invasion',
      label: 'Invasive OSCC',
      summary: 'MMP-2 degrades basement membrane + ↓ Syndecan-1 enables stromal nests, VEGF angiogenesis & perineural invasion.',
    },
  ],
  sliderALabel: 'Genetic Hit Accumulation (LOH)',
  sliderBLabel: 'Epithelial Stratification Explode',
  toggleLabel: 'Highlight Submucosal Nerve (Paresthesia Red Flag)',
  cameraPresets: [
    { id: 'iso', label: '3D Cutaway', position: [4.2, 2.8, 4.7], target: [0, 0.1, 0] },
    { id: 'bm', label: 'Invasion Front', position: [0.3, 0.6, 4.3], target: [0, -0.05, 0] },
    { id: 'top', label: 'Surface Mucosa', position: [0, 5.2, 1.5], target: [0, 0, 0] },
  ],
  accessibleSummary:
    'Interactive 3D mucosal carcinogenesis slab visualizing basal cell atypia, basement membrane integrity, invasive squamous tumor cords releasing MMP-2, VEGF neo-angiogenesis capillaries, and adjacent neural invasion causing unilateral paresthesia.',
  buildScene: (scene) => {
    const root = new THREE.Group();
    scene.add(root);

    const stromaTex = createCellularTexture('#DF979D', '#B65864', 180);
    const epiMat = new THREE.MeshStandardMaterial({ color: 0xf4b6b8, roughness: 0.45 });
    const bmMat = new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.35 });
    const stromaMat = new THREE.MeshStandardMaterial({ map: stromaTex, color: 0xdf979d, roughness: 0.68 });

    const epiBlock = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.8, 2.2), epiMat);
    epiBlock.position.y = 0.62;
    tagInspectable(
      epiBlock,
      'epi-block',
      'Dysplastic / Stratified Epithelium',
      'Two-Hit TSG & Oncogene Target',
      'Accumulates EGFR amplification, cyclins, and LOH at 3p, 9p (p16INK4A), and 17p (TP53). HPV E6 & E7 downregulate p53 and Rb.'
    );

    const bmPlate = new THREE.Mesh(new THREE.BoxGeometry(3.46, 0.09, 2.26), bmMat);
    bmPlate.position.y = 0.16;
    tagInspectable(
      bmPlate,
      'bm-plate',
      'Basement Membrane Barrier',
      'CIS vs Invasive Threshold',
      'Breach of this barrier by malignant keratinocytes mediated by MMP-2 (vs TIMPs) defines invasive oral squamous cell carcinoma.'
    );

    const stromaBlock = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.15, 2.2), stromaMat);
    stromaBlock.position.y = -0.5;
    root.add(epiBlock, bmPlate, stromaBlock);

    // Invasive Tumor Nests (Cords descending into lamina propria)
    const tumorGroup = new THREE.Group();
    const tumorMat = new THREE.MeshStandardMaterial({
      color: 0x991b1b,
      roughness: 0.38,
      emissive: 0x450a0a,
      emissiveIntensity: 0.2,
    });
    const cords: THREE.Mesh[] = [];
    const cordCoords: [number, number][] = [
      [-0.75, -0.25],
      [0.0, 0.15],
      [0.7, -0.15],
      [-0.2, -0.45],
      [0.45, 0.45],
    ];
    for (const [cx, cz] of cordCoords) {
      const cord = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.05, 12), tumorMat);
      cord.rotation.x = Math.PI;
      cord.position.set(cx, 0.12, cz);
      cords.push(cord);
      tumorGroup.add(cord);
    }
    tagInspectable(
      tumorGroup,
      'tumor-cords',
      'Invasive Squamous Cell Nests',
      'MMP-2 Proteolysis & ↓ Syndecan-1',
      'Loss of cell-cell adhesion (Syndecan-1 reduction) and extracellular matrix degradation allow invasive cords to infiltrate submucosa.'
    );

    // Angiogenesis Vessels (VEGF)
    const vesselGroup = new THREE.Group();
    const vegfMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.32 });
    const v1 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.2, 12), vegfMat);
    v1.rotation.z = Math.PI / 2;
    v1.position.set(0, -0.68, 0.42);
    const v2 = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.9, 10), vegfMat);
    v2.position.set(0.05, -0.3, 0.25);
    v2.rotation.x = -0.35;
    vesselGroup.add(v1, v2);
    tagInspectable(
      vesselGroup,
      'vegf-vessels',
      'VEGF Neo-Angiogenesis',
      'Tumor Vascular Supply',
      'VEGF polymorphisms and hypoxia drive sprouting capillaries toward invasive carcinoma nests.'
    );

    // Submucosal Nerve Bundle
    const nerveMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.3,
      emissive: 0x000000,
    });
    const nerve = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.5, 14), nerveMat);
    nerve.rotation.z = Math.PI / 2;
    nerve.position.set(0, -0.78, -0.45);
    tagInspectable(
      nerve,
      'nerve',
      'Submucosal Peripheral Nerve',
      'Perineural Invasion Red Flag',
      'Unilateral paresthesia or dysesthesia is a critical clinical warning sign of perineural tumor invasion.'
    );

    root.add(tumorGroup, vesselGroup, nerve);

    const updateState = (state: Sandbox3DState) => {
      const hits = state.sliderA / 100;
      const explode = (state.sliderB / 100) * 0.65;

      epiBlock.position.y = 0.62 + explode;
      stromaBlock.position.y = -0.5 - explode * 0.6;
      nerve.position.y = -0.78 - explode * 0.6;
      vesselGroup.position.y = -explode * 0.6;

      nerveMat.emissive.setHex(state.toggleFlag ? 0xf59e0b : 0x000000);
      nerveMat.emissiveIntensity = state.toggleFlag ? 0.6 : 0;

      if (state.modeId === 'normal') {
        epiMat.color.setHex(0xf4b6b8);
        bmMat.color.setHex(0xc9a24b);
        bmPlate.scale.set(1, 1, 1);
        tumorGroup.visible = false;
        v2.visible = false;
      } else if (state.modeId === 'dysplasia') {
        epiMat.color.lerpColors(new THREE.Color(0xf4b6b8), new THREE.Color(0xc2415c), 0.35 + hits * 0.6);
        bmMat.color.setHex(0xc9a24b);
        bmPlate.scale.set(1, 1, 1);
        tumorGroup.visible = true;
        cords.forEach((c) => {
          c.scale.set(0.6, 0.25, 0.6);
          c.position.y = 0.36 + explode;
        });
        v2.visible = false;
      } else {
        // Invasion
        epiMat.color.setHex(0x9f1239);
        bmMat.color.setHex(0x78350f);
        bmPlate.scale.set(0.75, 0.65, 0.75); // Perforated/degraded BM
        tumorGroup.visible = true;
        cords.forEach((c, idx) => {
          const depth = 0.55 + hits * 0.75 + (idx % 2) * 0.15;
          c.scale.set(0.95, depth, 0.95);
          c.position.y = 0.1 - depth * 0.32;
        });
        v2.visible = true;
        v2.scale.y = 0.5 + hits * 0.75;
      }
    };

    return {
      updateState,
      dispose: () => {
        stromaTex.dispose();
      },
    };
  },
};

export const lec23LymphaticTnm3D: Sandbox3DConfig = {
  id: 'lec23-3d-lymphatic-tnm',
  title: '3D Cervical Lymphatic Drainage & AJCC TNM Model',
  subtitle: 'Explore T-size thresholds, unilateral vs bilateral midline node spread & extracapsular fixation',
  badgeText: 'Lecture 23 · 3D Staging & Nodes',
  modeLabel: 'Primary Tumor Site',
  modes: [
    {
      id: 'lateral-tongue',
      label: 'Lateral Border Tongue',
      summary: 'Most common OSCC site; spreads primarily to ipsilateral submandibular & upper cervical nodes.',
    },
    {
      id: 'midline-bot',
      label: 'Base of Tongue / Midline',
      summary: 'Posterior/midline lesions readily metastasize to BILATERAL or contralateral cervical chains.',
    },
    {
      id: 'lip-vermilion',
      label: 'Lower Lip Vermilion',
      summary: 'Linked to UV exposure & pipe smoking (NOT recurrent HSV); slow submental/submandibular spread.',
    },
  ],
  sliderALabel: 'Primary Tumor Size (T1 → T4)',
  sliderBLabel: 'Nodal Involvement / Extracapsular Fixation',
  toggleLabel: 'Highlight Bilateral Spread Pathway',
  cameraPresets: [
    { id: 'iso', label: '3/4 Neck & Jaw', position: [4.0, 2.2, 4.8], target: [0, -0.35, 0] },
    { id: 'front', label: 'Anterior Neck', position: [0, 1.2, 5.5], target: [0, -0.45, 0] },
    { id: 'oral', label: 'Intraoral Site', position: [0, 4.2, 2.4], target: [0, 0.35, 0] },
  ],
  accessibleSummary:
    'Interactive 3D head-and-neck staging visualizer displaying primary OSCC size scaling (T1 <= 2cm to T4 bone invasion), submandibular/digastric/upper cervical lymph node chains, bilateral midline drainage, and clinical rule to examine lymph nodes BEFORE biopsy.',
  buildScene: (scene) => {
    const root = new THREE.Group();
    scene.add(root);

    // Translucent Jaw + Neck Cylinder Frame
    const mandibleMat = new THREE.MeshStandardMaterial({
      color: 0xe6decb,
      roughness: 0.55,
      transparent: true,
      opacity: 0.72,
    });
    const mandible = new THREE.Mesh(
      new THREE.TorusGeometry(1.35, 0.2, 12, 28, Math.PI * 1.15),
      mandibleMat
    );
    mandible.rotation.x = Math.PI / 2;
    mandible.rotation.z = -Math.PI * 0.08;
    mandible.position.set(0, 0.55, 0.25);

    const tongue = new THREE.Mesh(
      new THREE.SphereGeometry(0.85, 20, 14),
      new THREE.MeshStandardMaterial({ color: 0xdd7b86, roughness: 0.6 })
    );
    tongue.scale.set(0.82, 0.35, 1.25);
    tongue.position.set(0, 0.6, -0.05);

    // Primary Tumor Sphere
    const tumor = new THREE.Mesh(
      new THREE.SphereGeometry(0.26, 18, 16),
      new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.35 })
    );
    tagInspectable(
      tumor,
      'primary-tumor',
      'Primary OSCC Tumor (T Stage)',
      'T1 (≤2 cm) → T2 (2–4 cm) → T3 (>4 cm) → T4 (Adjacent Structure Invasion)',
      'Evaluate size and deep infiltration prior to biopsy.'
    );

    // Neck Chain Conduit Tubes
    const channelMatR = new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.55 });
    const channelMatL = new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.2 });

    const rChain = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.0, 10), channelMatR);
    rChain.position.set(1.05, -0.55, -0.2);
    rChain.rotation.z = -0.1;

    const lChain = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.0, 10), channelMatL);
    lChain.position.set(-1.05, -0.55, -0.2);
    lChain.rotation.z = 0.1;

    // Lymph Nodes (Right: Submandibular, Digastric, Upper Cervical; Left: Contralateral)
    const createNode = (x: number, y: number, z: number, id: string, label: string) => {
      const mat = new THREE.MeshStandardMaterial({ color: 0x60a5fa, roughness: 0.38 });
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), mat);
      mesh.position.set(x, y, z);
      tagInspectable(
        mesh,
        id,
        label,
        'AJCC Regional Node (N Stage)',
        'Progresses from soft/normal → firm/enlarged → hard/fixed to deep tissues (extracapsular spread). Always palpate nodes BEFORE biopsy to prevent reactive overstaging.'
      );
      return { mesh, mat };
    };

    const rSubmand = createNode(0.92, 0.15, 0.18, 'r-submand', 'Ipsilateral Submandibular Node');
    const rDigastric = createNode(1.08, -0.45, -0.15, 'r-dig', 'Ipsilateral Jugulodigastric Node');
    const rUpper = createNode(1.12, -1.1, -0.25, 'r-upper', 'Ipsilateral Upper Cervical Node');
    const lSubmand = createNode(-0.92, 0.15, 0.18, 'l-submand', 'Contralateral Submandibular Node');
    const lDigastric = createNode(-1.08, -0.45, -0.15, 'l-dig', 'Contralateral Jugulodigastric Node');

    root.add(
      mandible,
      tongue,
      tumor,
      rChain,
      lChain,
      rSubmand.mesh,
      rDigastric.mesh,
      rUpper.mesh,
      lSubmand.mesh,
      lDigastric.mesh
    );

    let modeId = 'lateral-tongue';
    let nodalLoad = 0.5;

    const updateState = (state: Sandbox3DState) => {
      modeId = state.modeId;
      const tSize = 0.55 + (state.sliderA / 100) * 1.25;
      nodalLoad = state.sliderB / 100;
      tumor.scale.setScalar(tSize);

      if (state.modeId === 'lateral-tongue') {
        tumor.position.set(0.62, 0.68, -0.05);
      } else if (state.modeId === 'midline-bot') {
        tumor.position.set(0, 0.72, -0.78);
      } else {
        tumor.position.set(0.32, 0.52, 1.48); // Lower lip vermilion
      }

      const bilateral = state.modeId === 'midline-bot' || state.toggleFlag;
      channelMatL.opacity = bilateral ? 0.6 : 0.15;

      const nodeColor = new THREE.Color().lerpColors(
        new THREE.Color(0x60a5fa),
        new THREE.Color(0xdc2626),
        nodalLoad
      );
      [rSubmand, rDigastric, rUpper].forEach((n, i) => {
        const threshold = i * 0.25;
        const active = Math.max(0, nodalLoad - threshold);
        n.mesh.scale.setScalar(0.85 + active * 0.95);
        n.mat.color.copy(active > 0.1 ? nodeColor : new THREE.Color(0x60a5fa));
      });

      [lSubmand, lDigastric].forEach((n) => {
        const active = bilateral ? nodalLoad : nodalLoad * 0.15;
        n.mesh.scale.setScalar(0.8 + active * 0.9);
        n.mat.color.lerpColors(new THREE.Color(0x60a5fa), new THREE.Color(0xdc2626), active);
      });
    };

    const tick = (_dt: number, elapsed: number) => {
      if (modeId === 'midline-bot') {
        channelMatL.opacity = 0.45 + Math.sin(elapsed * 3) * 0.2;
      }
      channelMatR.opacity = 0.45 + Math.sin(elapsed * 3) * 0.2;
    };

    return {
      updateState,
      tick,
      dispose: () => {},
    };
  },
};
