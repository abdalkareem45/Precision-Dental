import * as THREE from 'three';
import { createCellularTexture, tagInspectable } from '../../components/three/anatomyHelpers';
import type { Sandbox3DConfig, Sandbox3DState } from '../../types/lecture';

export const lec22ScreeningAids3D: Sandbox3DConfig = {
  id: 'lec22-3d-screening-aids',
  title: 'VELscope Fluorescence & Toluidine Blue Probe',
  subtitle: 'Visualize optical light penetration, stromal collagen fluorescence & nuclear DNA dye retention',
  badgeText: 'Lecture 22 · 3D Detection Physics',
  modeLabel: 'Adjunctive Modality',
  modes: [
    {
      id: 'velscope',
      label: 'VELscope (400–460 nm)',
      summary: 'Normal tissue emits apple-green autofluorescence; dysplastic/stromal breakdown shows dark loss of fluorescence.',
    },
    {
      id: 'toluidine',
      label: 'Toluidine Blue Dye',
      summary: 'Metachromatic dye binds increased DNA/LOH in dysplastic cells; 14-day wait reduces inflammatory false-positives.',
    },
    {
      id: 'vizilite',
      label: 'ViziLite Chemiluminescence',
      summary: 'Acetic acid wash + blue-white light makes hyperkeratinized/abnormal nuclei appear acetowhite.',
    },
    {
      id: 'oralcdx',
      label: 'OralCDx Transepithelial Brush',
      summary: 'Full-thickness brush harvests superficial, intermediate & basal epithelial cells for morphology analysis.',
    },
  ],
  sliderALabel: 'Dysplasia / Lesion Severity',
  sliderBLabel: 'Probe Scan Position',
  toggleLabel: 'Show Subepithelial Stromal Fluorophores',
  cameraPresets: [
    { id: 'iso', label: '3D Block', position: [4.1, 2.9, 4.6], target: [0, 0.2, 0] },
    { id: 'surface', label: 'Clinical Top', position: [0, 5.2, 1.8], target: [0, 0.2, 0] },
    { id: 'side', label: 'Cross-Section', position: [0.2, 1.2, 5.1], target: [0, 0.2, 0] },
  ],
  accessibleSummary:
    'Interactive 3D oral mucosal optical probe demonstrating VELscope blue excitation light interacting with epithelial and stromal collagen FAD/collagen fluorophores, Toluidine Blue metachromatic nuclear binding, ViziLite acetowhite reflection, and OralCDx transepithelial brush sampling.',
  buildScene: (scene) => {
    const root = new THREE.Group();
    scene.add(root);

    const epiTex = createCellularTexture('#EEB1B7', '#CA6B78', 200);
    const normalEpiMat = new THREE.MeshStandardMaterial({
      map: epiTex,
      color: 0xeeb1b7,
      roughness: 0.45,
      emissive: 0x000000,
    });
    const lesionMat = new THREE.MeshStandardMaterial({
      color: 0xd94858,
      roughness: 0.42,
      emissive: 0x000000,
    });
    const stromaMat = new THREE.MeshStandardMaterial({
      color: 0xe5989b,
      roughness: 0.65,
      emissive: 0x000000,
    });

    // Normal mucosal base
    const stromaBlock = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.9, 2.4), stromaMat);
    stromaBlock.position.y = -0.45;
    tagInspectable(
      stromaBlock,
      'stroma',
      'Subepithelial Stroma (Collagen & Elastin)',
      'Primary Autofluorescence Source',
      'Intact collagen cross-links and FAD emit green autofluorescence under 400–460 nm excitation. Neoplastic invasion degrades collagen, causing dark loss of fluorescence (LOF).'
    );

    const epiBlock = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.55, 2.4), normalEpiMat);
    epiBlock.position.y = 0.28;
    tagInspectable(
      epiBlock,
      'normal-epi',
      'Normal Stratified Epithelium',
      'Apple-Green Fluorescence Control',
      'Allows excitation light penetration and clean fluorescence return without excessive hemoglobin absorption.'
    );

    // Central Suspicious Lesion Patch
    const lesionPatch = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.82, 0.58, 24), lesionMat);
    lesionPatch.position.set(0.25, 0.3, 0);
    tagInspectable(
      lesionPatch,
      'lesion',
      'Suspicious Oral Lesion / Dysplasia Zone',
      'Biopsy Target Site',
      'Increased nuclear density, loss of heterozygosity (LOH), and altered epithelial thickness modify light scatter and Toluidine Blue uptake.',
      'Definitive diagnosis still ALWAYS requires tissue biopsy; these modalities are adjunctive screening/marking aids.'
    );

    // Overhead Handpiece / Brush Probe
    const probeGroup = new THREE.Group();
    const handleMat = new THREE.MeshStandardMaterial({
      color: 0x1b3a8c,
      metalness: 0.35,
      roughness: 0.28,
    });
    const probeHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 1.35, 18), handleMat);
    probeHandle.rotation.z = -0.22;
    probeHandle.position.set(0, 1.85, 0);

    const beamGeo = new THREE.ConeGeometry(1.05, 1.45, 24, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const lightCone = new THREE.Mesh(beamGeo, beamMat);
    lightCone.position.set(0, 0.95, 0);

    const brushHead = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.14, 0.36, 16),
      new THREE.MeshStandardMaterial({ color: 0xfaf8f3, roughness: 0.9 })
    );
    brushHead.position.set(0, 0.72, 0);
    probeGroup.add(probeHandle, lightCone, brushHead);
    tagInspectable(
      probeGroup,
      'probe',
      'Diagnostic Probe / Optical Handpiece',
      'Move via Probe Scan Slider',
      'Compare optical or staining response between normal peripheral mucosa and the central dysplastic lesion.'
    );

    // Stromal Fluorophore Spheres
    const fluoroGroup = new THREE.Group();
    const fGeo = new THREE.SphereGeometry(0.08, 10, 8);
    const fMat = new THREE.MeshStandardMaterial({
      color: 0x4ade80,
      emissive: 0x22c55e,
      emissiveIntensity: 0.75,
    });
    for (let i = 0; i < 16; i++) {
      const fx = ((i % 4) - 1.5) * 0.85;
      const fz = (Math.floor(i / 4) - 1.5) * 0.5;
      if (Math.hypot(fx - 0.25, fz) < 0.72) continue; // Disrupted directly beneath tumor
      const fm = new THREE.Mesh(fGeo, fMat);
      fm.position.set(fx, -0.2, fz);
      fluoroGroup.add(fm);
    }

    root.add(stromaBlock, epiBlock, lesionPatch, probeGroup, fluoroGroup);

    let activeState: Sandbox3DState = {
      modeId: 'velscope',
      sliderA: 45,
      sliderB: 50,
      toggleFlag: false,
    };

    const updateState = (state: Sandbox3DState) => {
      activeState = state;
      const severity = state.sliderA / 100;
      const scanX = ((state.sliderB - 50) / 50) * 1.15;
      probeGroup.position.x = scanX;
      lesionPatch.scale.set(0.75 + severity * 0.5, 1, 0.75 + severity * 0.5);
      fluoroGroup.visible = state.toggleFlag;

      brushHead.visible = state.modeId === 'oralcdx';
      lightCone.visible = state.modeId === 'velscope' || state.modeId === 'vizilite';

      if (state.modeId === 'velscope') {
        beamMat.color.setHex(0x2563eb); // Blue excitation light
        normalEpiMat.color.setHex(0x4ade80); // Apple-green normal fluorescence
        normalEpiMat.emissive.setHex(0x16a34a);
        normalEpiMat.emissiveIntensity = 0.42;
        lesionMat.color.setHex(0x111827); // Dark velvety loss of fluorescence
        lesionMat.emissive.setHex(0x000000);
        stromaMat.color.setHex(0x166534);
      } else if (state.modeId === 'toluidine') {
        normalEpiMat.color.setHex(0xecb4ba);
        normalEpiMat.emissive.setHex(0x000000);
        // Dark royal blue nuclear staining proportional to dysplasia/DNA
        lesionMat.color.lerpColors(new THREE.Color(0x93c5fd), new THREE.Color(0x1e3a8a), 0.35 + severity * 0.65);
        lesionMat.emissive.setHex(0x000000);
        stromaMat.color.setHex(0xe5989b);
      } else if (state.modeId === 'vizilite') {
        beamMat.color.setHex(0xe0f2fe); // Chemiluminescent blue-white light
        normalEpiMat.color.setHex(0x475569); // Normal tissue absorbs light (dark blue)
        normalEpiMat.emissive.setHex(0x000000);
        lesionMat.color.setHex(0xf8fafc); // Acetowhite brightness
        lesionMat.emissive.setHex(0xcbd5e1);
        lesionMat.emissiveIntensity = 0.45 + severity * 0.35;
        stromaMat.color.setHex(0x64748b);
      } else {
        // OralCDx
        normalEpiMat.color.setHex(0xeeb1b7);
        normalEpiMat.emissive.setHex(0x000000);
        lesionMat.color.setHex(0xd94858);
        lesionMat.emissive.setHex(0x000000);
        stromaMat.color.setHex(0xe5989b);
      }
    };

    const tick = (_dt: number, elapsed: number) => {
      if (activeState.modeId === 'oralcdx') {
        brushHead.rotation.y = elapsed * 4.5;
        brushHead.position.y = 0.62 + Math.sin(elapsed * 3) * 0.08;
      } else if (lightCone.visible) {
        beamMat.opacity = 0.24 + Math.sin(elapsed * 3.5) * 0.06;
      }
    };

    return {
      updateState,
      tick,
      dispose: () => {
        epiTex.dispose();
      },
    };
  },
};

export const lec22TorsTreatment3D: Sandbox3DConfig = {
  id: 'lec22-3d-tors-treatment',
  title: 'Transoral Robotic Surgery & Brachytherapy Stage',
  subtitle: 'Compare 7-DOF robotic articulation in the oropharynx vs interstitial brachytherapy & PET-CT target',
  badgeText: 'Lecture 22 · 3D Therapeutics',
  modeLabel: 'Therapeutic Modality',
  modes: [
    {
      id: 'tors',
      label: 'TORS (7-DOF Wrist)',
      summary: 'EndoWrist arms provide 7 degrees of freedom & 90° articulation for posterior base-of-tongue access.',
    },
    {
      id: 'brachy',
      label: 'Interstitial Brachytherapy',
      summary: 'Radioactive seeds/catheters placed directly into T1/T2 tongue base sparing adjacent mandible.',
    },
    {
      id: 'pet',
      label: '18-FDG PET Metabolic Map',
      summary: 'High glucose uptake highlights metabolically active primary lesion and ipsilateral cervical node.',
    },
  ],
  sliderALabel: 'Articulation / Dose Radius',
  sliderBLabel: 'Surgical Access Depth',
  toggleLabel: 'Show Safe Resection Margin',
  cameraPresets: [
    { id: 'iso', label: 'Oropharynx', position: [3.9, 2.7, 4.4], target: [0, 0.2, 0] },
    { id: 'bot', label: 'Tongue Base', position: [0.3, 3.8, 3.6], target: [0, 0.1, -0.5] },
    { id: 'side', label: 'Sagittal Profile', position: [4.8, 1.3, 0.2], target: [0, 0.1, -0.3] },
  ],
  accessibleSummary:
    'Interactive 3D oropharyngeal model illustrating a posterior tongue-base neoplasm, an articulated 7-degree-of-freedom Transoral Robotic Surgery instrument, brachytherapy dose-delivery catheters, and 18-FDG PET metabolic signal highlighting.',
  buildScene: (scene) => {
    const root = new THREE.Group();
    scene.add(root);

    // Jaw & Oropharyngeal Corridor
    const jawMat = new THREE.MeshStandardMaterial({
      color: 0xe6decb,
      roughness: 0.6,
      transparent: true,
      opacity: 0.45,
    });
    const mandibleArc = new THREE.Mesh(
      new THREE.TorusGeometry(1.55, 0.22, 12, 28, Math.PI * 1.15),
      jawMat
    );
    mandibleArc.rotation.x = Math.PI / 2;
    mandibleArc.rotation.z = -Math.PI * 0.08;
    mandibleArc.position.set(0, -0.35, 0.35);
    tagInspectable(
      mandibleArc,
      'mandible',
      'Mandibular Corridor',
      'Anatomic Access Constraint',
      'Traditional open surgery sometimes required mandibulotomy for posterior tongue base access; TORS avoids jaw splitting.'
    );

    const tongueMat = new THREE.MeshStandardMaterial({ color: 0xd9737e, roughness: 0.65 });
    const tongue = new THREE.Mesh(new THREE.SphereGeometry(1.1, 22, 16), tongueMat);
    tongue.scale.set(0.9, 0.42, 1.35);
    tongue.position.set(0, -0.1, -0.15);
    tagInspectable(
      tongue,
      'bot-tongue',
      'Anterior 2/3 & Posterior 1/3 Base of Tongue',
      'Oropharyngeal Subsite',
      'HPV-16+ tumors frequently arise in the posterior tongue base and palatine tonsillar crypts, carrying a more favorable prognosis than HPV-negative disease.'
    );

    const tumorMat = new THREE.MeshStandardMaterial({
      color: 0xc81e1e,
      roughness: 0.38,
      emissive: 0x000000,
    });
    const tumor = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 16), tumorMat);
    tumor.position.set(0.38, 0.22, -0.85);
    tagInspectable(
      tumor,
      'bot-tumor',
      'T1/T2 Oropharyngeal Lesion',
      'Target Volume',
      'Resectable with TORS or treated definitively with radiation / brachytherapy. Note: laser excision can char edges and hinder histologic margin assessment.'
    );

    const marginRing = new THREE.Mesh(
      new THREE.SphereGeometry(0.56, 20, 16),
      new THREE.MeshBasicMaterial({
        color: 0xc9a24b,
        wireframe: true,
        transparent: true,
        opacity: 0.75,
      })
    );
    marginRing.position.copy(tumor.position);

    // Robotic Arm (7-DOF articulated wrist)
    const armGroup = new THREE.Group();
    const metalMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.85,
      roughness: 0.2,
    });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.2, 14), metalMat);
    shaft.rotation.x = Math.PI / 2;
    shaft.position.set(0.38, 0.95, 0.75);

    const wristPivot = new THREE.Group();
    wristPivot.position.set(0.38, 0.95, -0.35);
    const wristSegment = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.65, 12), metalMat);
    wristSegment.position.set(0, -0.32, -0.2);
    wristSegment.rotation.x = 0.45;
    const tipJaw = new THREE.Mesh(
      new THREE.ConeGeometry(0.08, 0.24, 10),
      new THREE.MeshStandardMaterial({ color: 0xc9a24b, metalness: 0.8, roughness: 0.2 })
    );
    tipJaw.position.set(0, -0.62, -0.34);
    tipJaw.rotation.x = Math.PI * 0.85;
    wristPivot.add(wristSegment, tipJaw);
    armGroup.add(shaft, wristPivot);
    tagInspectable(
      armGroup,
      'tors-arm',
      'TORS EndoWrist Instrument',
      '7 Degrees of Freedom · 90° Articulation',
      'Transoral Robotic Surgery provides stereoscopic visualization and wristed motion deep within the oropharynx.'
    );

    // Brachytherapy Catheters
    const brachyGroup = new THREE.Group();
    const seedMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.9,
    });
    for (let i = -1; i <= 1; i++) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 10), seedMat);
      rod.position.set(0.38 + i * 0.16, 0.28, -0.85);
      rod.rotation.x = Math.PI / 3;
      brachyGroup.add(rod);
    }

    // Cervical Node for PET mode
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xea580c,
      emissiveIntensity: 0.95,
    });
    const petNode = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), nodeMat);
    petNode.position.set(1.25, -0.75, -0.75);
    tagInspectable(
      petNode,
      'pet-node',
      'Ipsilateral Cervical Lymph Node',
      'FNA / 18-FDG PET Evaluation',
      'Enlarged nodes are sampled with FNA or Core Needle Biopsy (open biopsy is NOT recommended).'
    );

    root.add(mandibleArc, tongue, tumor, marginRing, armGroup, brachyGroup, petNode);

    let activeMode = 'tors';
    let articulation = 0.5;

    const updateState = (state: Sandbox3DState) => {
      activeMode = state.modeId;
      articulation = state.sliderA / 100;
      const depth = (state.sliderB / 100) * 0.6;

      marginRing.visible = state.toggleFlag;
      armGroup.visible = state.modeId === 'tors';
      brachyGroup.visible = state.modeId === 'brachy';
      petNode.visible = state.modeId === 'pet';

      armGroup.position.z = -depth;
      wristPivot.rotation.x = articulation * 0.9;
      wristPivot.rotation.z = (articulation - 0.5) * 0.65;

      if (state.modeId === 'pet') {
        tumorMat.color.setHex(0xfacc15);
        tumorMat.emissive.setHex(0xf97316);
        tumorMat.emissiveIntensity = 0.55 + articulation * 0.65;
        tongueMat.color.setHex(0x64748b);
      } else {
        tumorMat.color.setHex(0xc81e1e);
        tumorMat.emissive.setHex(0x000000);
        tongueMat.color.setHex(0xd9737e);
      }

      brachyGroup.scale.setScalar(0.8 + articulation * 0.45);
    };

    const tick = (_dt: number, elapsed: number) => {
      if (activeMode === 'tors') {
        wristPivot.rotation.y = Math.sin(elapsed * 2.0) * 0.35 * (0.3 + articulation);
      } else if (activeMode === 'pet') {
        tumorMat.emissiveIntensity = 0.65 + Math.sin(elapsed * 3.2) * 0.25;
        nodeMat.emissiveIntensity = 0.75 + Math.cos(elapsed * 3.2) * 0.25;
      }
    };

    return {
      updateState,
      tick,
      dispose: () => {},
    };
  },
};
