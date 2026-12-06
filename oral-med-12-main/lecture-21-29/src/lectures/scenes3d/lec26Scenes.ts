import * as THREE from 'three';
import {
  buildToothMesh,
  createTrabecularTexture,
  tagInspectable,
} from '../../components/three/anatomyHelpers';
import type { Sandbox3DConfig, Sandbox3DState } from '../../types/lecture';

export const lec26JawCystTumor3D: Sandbox3DConfig = {
  id: 'lec26-3d-jaw-cyst-tumor',
  title: 'Transparent Mandible: Odontogenic Cysts & Tumors',
  subtitle: 'Contrast Dentigerous, OKC anteroposterior medullary spread, Radicular, Ameloblastoma & Cementoblastoma',
  badgeText: 'Lecture 26 · 3D Odontogenic Pathology',
  modeLabel: 'Pathologic Entity',
  modes: [
    {
      id: 'dentigerous',
      label: 'Dentigerous Cyst',
      summary: 'Surrounds crown of impacted 3rd molar/canine, attached symmetrically at the CEJ.',
    },
    {
      id: 'okc',
      label: 'Odontogenic Keratocyst (OKC)',
      summary: 'Grows anteroposteriorly through medullary bone with minimal cortical expansion (Gorlin-Goltz link).',
    },
    {
      id: 'radicular',
      label: 'Radicular Cyst',
      summary: 'Periapical inflammatory cyst at apex of a nonvital tooth (epithelial rests of Malassez).',
    },
    {
      id: 'ameloblastoma',
      label: 'Ameloblastoma (Multilocular)',
      summary: 'Posterior mandible multilocular "soap-bubble" cortical expansion with root resorption.',
    },
    {
      id: 'cementoblastoma',
      label: 'Cementoblastoma',
      summary: 'Radiopaque calcified mass fused to vital molar root surrounded by thin radiolucent halo.',
    },
  ],
  sliderALabel: 'Lesion Growth / Expansion',
  sliderBLabel: 'Cortical Bone Transparency',
  toggleLabel: 'Radiograph / Halo Accent Mode',
  cameraPresets: [
    { id: 'iso', label: '3D Mandible', position: [3.8, 2.3, 4.4], target: [0, 0, 0] },
    { id: 'buccal', label: 'Buccal Cortex', position: [0.1, 0.8, 4.9], target: [0, 0, 0] },
    { id: 'occlusal', label: 'Occlusal Expansion', position: [0, 5.0, 1.4], target: [0, 0, 0] },
  ],
  accessibleSummary:
    'Interactive transparent posterior mandibular segment with erupted first/second molars and an impacted third molar, dynamically illustrating dentigerous pericoronal attachment, anteroposterior medullary OKC tunneling, periapical radicular cyst, multilocular ameloblastoma cortical expansion, and cementoblastoma root fusion.',
  buildScene: (scene) => {
    const root = new THREE.Group();
    scene.add(root);

    const boneTex = createTrabecularTexture('#E5DEC9', '#8D6E63', false);
    const cortexMat = new THREE.MeshPhysicalMaterial({
      map: boneTex,
      color: 0xe5dec9,
      roughness: 0.55,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });

    // Posterior Mandible Body Segment
    const mandibleBody = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.65, 1.15), cortexMat);
    mandibleBody.position.set(0, -0.35, 0);
    tagInspectable(
      mandibleBody,
      'mandible-cortex',
      'Mandibular Cortical Plates',
      'Expansion vs Medullary Tunneling',
      'Ameloblastomas expand buccal/lingual cortices markedly; OKCs preferentially travel anteroposteriorly in the medullary space before expanding cortex.'
    );
    root.add(mandibleBody);

    const enamelMat = new THREE.MeshPhysicalMaterial({ color: 0xfbf8ef, roughness: 0.16, clearcoat: 0.75 });
    const rootMat = new THREE.MeshStandardMaterial({ color: 0xdecda0, roughness: 0.5 });

    // Erupted Molar 1 (nonvital option for radicular) & Molar 2
    const m1 = buildToothMesh(enamelMat, rootMat, 0.75, true);
    m1.position.set(-1.05, 0.45, 0);
    tagInspectable(
      m1,
      'molar-1',
      'Mandibular First Molar',
      'Vital vs Nonvital Pulp Status',
      'Radicular cysts arise at the apex of nonvital teeth; cementoblastomas fuse to the root of a VITAL mandibular molar.'
    );

    const m2 = buildToothMesh(enamelMat, rootMat, 0.75, true);
    m2.position.set(-0.05, 0.45, 0);

    // Impacted 3rd Molar
    const m3 = buildToothMesh(enamelMat, rootMat, 0.72, true);
    m3.position.set(1.02, -0.05, 0);
    m3.rotation.z = 0.58; // Mesioangular impaction
    tagInspectable(
      m3,
      'impacted-m3',
      'Impacted Mandibular Third Molar',
      'Dentigerous & OKC Site',
      'Most common impacted site for dentigerous cyst attachment at the CEJ and posterior mandibular OKCs.'
    );

    root.add(m1, m2, m3);

    // Cyst / Tumor Cavities
    const singleCavityMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      roughness: 0.35,
      transparent: true,
      opacity: 0.85,
    });
    const singleCavity = new THREE.Mesh(new THREE.SphereGeometry(0.5, 22, 18), singleCavityMat);
    tagInspectable(
      singleCavity,
      'primary-lesion',
      'Odontogenic Cyst / Tumor Mass',
      'Radiolucent vs Radiopaque-Halo Matrix',
      'Observe relationship to tooth crown (CEJ), root apex, or medullary bone.'
    );
    root.add(singleCavity);

    // Multilocular Bubbles (for Ameloblastoma / OKC)
    const multiGroup = new THREE.Group();
    const locMat = new THREE.MeshStandardMaterial({
      color: 0xe11d48,
      roughness: 0.35,
      transparent: true,
      opacity: 0.82,
    });
    const locOffsets: [number, number, number, number][] = [
      [0.35, -0.35, 0.12, 0.44],
      [0.85, -0.3, -0.1, 0.38],
      [-0.1, -0.45, 0, 0.36],
      [0.55, -0.65, 0.08, 0.34],
      [1.15, -0.5, 0, 0.32],
    ];
    for (const [lx, ly, lz, lr] of locOffsets) {
      const bubble = new THREE.Mesh(new THREE.SphereGeometry(lr, 16, 14), locMat);
      bubble.position.set(lx, ly, lz);
      multiGroup.add(bubble);
    }
    tagInspectable(
      multiGroup,
      'multilocular',
      'Multilocular Soap-Bubble Compartments',
      'Ameloblastoma Expansion Pattern',
      'Causes buccolingual cortical expansion and knife-edge root resorption in posterior mandible.'
    );
    root.add(multiGroup);

    // Radiolucent Halo Rim (for Cementoblastoma)
    const haloMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.56, 20, 16),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        wireframe: true,
        transparent: true,
        opacity: 0.85,
      })
    );
    root.add(haloMesh);

    const updateState = (state: Sandbox3DState) => {
      const growth = 0.6 + (state.sliderA / 100) * 0.85;
      cortexMat.opacity = 0.78 - (state.sliderB / 100) * 0.58;

      singleCavity.visible = state.modeId !== 'ameloblastoma';
      multiGroup.visible = state.modeId === 'ameloblastoma';
      haloMesh.visible = state.modeId === 'cementoblastoma';

      if (state.modeId === 'dentigerous') {
        singleCavity.position.set(0.85, 0.16, 0); // Surrounds crown of impacted M3
        singleCavity.scale.setScalar(growth);
        singleCavityMat.color.setHex(state.toggleFlag ? 0x1e293b : 0x3b82f6);
      } else if (state.modeId === 'okc') {
        singleCavity.position.set(0.55, -0.35, 0);
        // Elongated anteroposteriorly with narrow buccolingual width
        singleCavity.scale.set(growth * 1.65, growth * 0.72, 0.65);
        singleCavityMat.color.setHex(state.toggleFlag ? 0x0f172a : 0x8b5cf6);
      } else if (state.modeId === 'radicular') {
        singleCavity.position.set(-1.05, -0.45, 0); // Apex of Molar 1
        singleCavity.scale.setScalar(growth * 0.82);
        singleCavityMat.color.setHex(state.toggleFlag ? 0x1e293b : 0x0ea5e9);
      } else if (state.modeId === 'ameloblastoma') {
        multiGroup.scale.set(1, 0.9 + (growth - 0.6) * 0.4, 0.85 + (growth - 0.6) * 0.75);
        locMat.color.setHex(state.toggleFlag ? 0x1e293b : 0xe11d48);
      } else {
        // Cementoblastoma fused to M1 root
        singleCavity.position.set(-1.05, -0.35, 0);
        singleCavity.scale.setScalar(growth * 0.85);
        singleCavityMat.color.setHex(0xfef9c3); // Radiopaque calcified mass
        haloMesh.position.copy(singleCavity.position);
        haloMesh.scale.setScalar(growth * 0.96);
      }
    };

    return {
      updateState,
      dispose: () => {
        boneTex.dispose();
      },
    };
  },
};

export const lec26BoneRemodeling3D: Sandbox3DConfig = {
  id: 'lec26-3d-bone-remodeling',
  title: 'Fibro-Osseous, Paget’s, Cherubism & LCH Bone Matrix',
  subtitle: 'Compare Ground-Glass FD, 3-Stage COD, Cotton-Wool Paget’s, Cherubism & Mid-Root LCH Floating Teeth',
  badgeText: 'Lecture 26 · 3D Bone Pathology',
  modeLabel: 'Bone Disorder',
  modes: [
    {
      id: 'fd',
      label: 'Fibrous Dysplasia (GNAS)',
      summary: 'Ill-defined "ground-glass" trabeculae blending seamlessly into normal bone; ceases at puberty.',
    },
    {
      id: 'cod',
      label: 'Cemento-Osseous Dysplasia',
      summary: 'Stage 1 radiolucent → Stage 2 mixed → Stage 3 dense avascular sclerotic mass (AVOID surgery/implants!).',
    },
    {
      id: 'paget',
      label: "Paget's Disease (>45 yrs)",
      summary: '"Cotton-wool" radiopacities, loss of lamina dura, hypercementosis & ↑↑ serum ALP.',
    },
    {
      id: 'cherubism',
      label: 'Cherubism (AD)',
      summary: 'Bilateral symmetrical multilocular jaw expansion displacing teeth; normal Ca/P, ↑ ALP.',
    },
    {
      id: 'lch',
      label: 'LCH ("Floating Teeth")',
      summary: 'Mid-root osteolytic destruction around molar roots creating "teeth floating in air" appearance.',
    },
  ],
  sliderALabel: 'Stage / Maturation Progression',
  sliderBLabel: 'Cortical Matrix Cutaway',
  toggleLabel: 'Clinical Caution / Lab Overlay',
  cameraPresets: [
    { id: 'iso', label: '3D Jaw Matrix', position: [3.9, 2.5, 4.5], target: [0, 0, 0] },
    { id: 'anterior', label: 'Frontal Symmetry', position: [0, 1.4, 5.0], target: [0, 0, 0] },
    { id: 'molar', label: 'Root-Bone Zone', position: [3.2, 1.1, 3.0], target: [0.4, -0.2, 0] },
  ],
  accessibleSummary:
    'Interactive 3D alveolar bone block with teeth demonstrating ground-glass fibrous dysplasia, 3-stage avascular cemento-osseous dysplasia, cotton-wool Paget disease with hypercementosis, bilateral cherubism displacement, and Langerhans cell histiocytosis mid-root alveolar bone loss.',
  buildScene: (scene) => {
    const root = new THREE.Group();
    scene.add(root);

    const normalBoneTex = createTrabecularTexture('#E5DEC9', '#8D6E63', false);
    const groundGlassTex = createTrabecularTexture('#D7CEB2', '#A89F81', true);

    const boneMat = new THREE.MeshPhysicalMaterial({
      map: normalBoneTex,
      color: 0xe5dec9,
      roughness: 0.62,
      transparent: true,
      opacity: 0.62,
    });

    const boneBlock = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.45, 1.45), boneMat);
    boneBlock.position.set(0, -0.45, 0);
    tagInspectable(
      boneBlock,
      'bone-matrix',
      'Alveolar & Medullary Jawbone',
      'BFOL / Metabolic Bone Target',
      'Because many fibro-osseous lesions share overlapping histology, radiographic borders and clinical stage are essential for diagnosis.'
    );
    root.add(boneBlock);

    const enamelMat = new THREE.MeshPhysicalMaterial({ color: 0xfbf8ef, roughness: 0.16, clearcoat: 0.7 });
    const rootMat = new THREE.MeshStandardMaterial({ color: 0xe0d2a8, roughness: 0.5 });

    const teeth: THREE.Group[] = [];
    [-1.0, 0, 1.0].forEach((tx, idx) => {
      const t = buildToothMesh(enamelMat, rootMat, 0.72, idx !== 0);
      t.position.set(tx, 0.32, 0);
      teeth.push(t);
      root.add(t);
    });

    // Dynamic Matrix Mass (Calcified COD / Cotton-wool Paget / Cherubism / LCH defect)
    const matrixGroup = new THREE.Group();
    const massMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.4 });
    const nodules: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), massMat);
      m.position.set(-1.05 + i * 0.42, -0.42 + (i % 2) * 0.16, (i % 3 - 1) * 0.12);
      nodules.push(m);
      matrixGroup.add(m);
    }
    tagInspectable(
      matrixGroup,
      'path-matrix',
      'Calcified / Lytic Lesional Matrix',
      'Stage-Dependent Radio-Density',
      'COD matures into dense hypovascular cementum masses (high osteomyelitis risk if biopsied/extracted in Florid stage). Paget develops cotton-wool patches + hypercementosis.'
    );
    root.add(matrixGroup);

    const updateState = (state: Sandbox3DState) => {
      const prog = state.sliderA / 100;
      boneMat.opacity = 0.85 - (state.sliderB / 100) * 0.52;

      // Reset teeth transforms
      teeth.forEach((t, idx) => {
        t.position.set(-1.0 + idx * 1.0, 0.32, 0);
        t.rotation.set(0, 0, 0);
        t.scale.setScalar(1);
      });
      boneBlock.scale.set(1, 1, 1);

      if (state.modeId === 'fd') {
        boneMat.map = groundGlassTex;
        boneMat.color.setHex(0xd6cbb0);
        boneBlock.scale.set(1, 1 + prog * 0.25, 1 + prog * 0.45);
        matrixGroup.visible = false;
      } else if (state.modeId === 'cod') {
        boneMat.map = normalBoneTex;
        matrixGroup.visible = true;
        // Stage 1 radiolucent blue-dark -> Stage 2 mixed -> Stage 3 dense radiopaque white-gold
        massMat.color.lerpColors(new THREE.Color(0x334155), new THREE.Color(0xfef9c3), prog);
        nodules.forEach((n) => n.scale.setScalar(0.55 + prog * 0.55));
      } else if (state.modeId === 'paget') {
        boneMat.map = normalBoneTex;
        matrixGroup.visible = true;
        massMat.color.setHex(0xf8fafc); // Cotton wool tufts
        nodules.forEach((n, idx) => n.scale.setScalar(0.6 + (idx % 2) * 0.3 + prog * 0.4));
        boneBlock.scale.set(1 + prog * 0.2, 1 + prog * 0.22, 1 + prog * 0.3);
        // Hypercementosis bulbous roots
        teeth.forEach((t) => t.scale.set(1 + prog * 0.22, 1, 1 + prog * 0.22));
      } else if (state.modeId === 'cherubism') {
        matrixGroup.visible = true;
        massMat.color.setHex(0x64748b); // Bilateral multilocular lytic
        boneBlock.scale.set(1.05 + prog * 0.35, 1 + prog * 0.15, 1.1 + prog * 0.65);
        teeth[0].rotation.z = 0.28 * prog;
        teeth[2].rotation.z = -0.28 * prog;
      } else {
        // LCH floating teeth (mid-root bone loss + elevated/tilted crowns)
        matrixGroup.visible = true;
        massMat.color.setHex(0x991b1b); // Eosinophilic Langerhans granuloma defect
        nodules.forEach((n, i) => {
          n.position.y = -0.18; // Mid-root level!
          n.scale.setScalar(0.55 + prog * 0.6 + (i % 2) * 0.1);
        });
        teeth[1].position.y = 0.32 + prog * 0.34;
        teeth[1].rotation.z = 0.18 * prog;
      }

      if (state.toggleFlag && state.modeId === 'cod') {
        massMat.emissive.setHex(0xdc2626);
        massMat.emissiveIntensity = 0.35; // Warning: Avascular osteomyelitis risk!
      } else {
        massMat.emissive.setHex(0x000000);
      }
    };

    return {
      updateState,
      dispose: () => {
        normalBoneTex.dispose();
        groundGlassTex.dispose();
      },
    };
  },
};
