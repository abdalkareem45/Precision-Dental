import * as THREE from 'three';
import {
  buildToothMesh,
  createCellularTexture,
  tagInspectable,
} from '../../components/three/anatomyHelpers';
import type { Sandbox3DConfig, Sandbox3DState } from '../../types/lecture';

export const lec27AutoimmuneTarget3D: Sandbox3DConfig = {
  id: 'lec27-3d-autoimmune-targets',
  title: 'SLE Immune Complex & Sjögren’s Acinar Destruction',
  subtitle: 'Visualize anti-dsDNA immune complex complement activation vs SS-A/SS-B salivary periductal infiltrate',
  badgeText: 'Lecture 27 · 3D Immunopathology',
  modeLabel: 'Autoimmune Mechanism',
  modes: [
    {
      id: 'sle',
      label: 'SLE (Immune Complex + C3/C4)',
      summary: 'Anti-dsDNA (95%) forms circulating immune complexes → consumes C3 & C4 → oral/discoid brush-border injury.',
    },
    {
      id: 'sjogren',
      label: "Sjögren's Salivary Acini",
      summary: 'SS-A (Ro) & SS-B (La) autoantibodies + periductal T/B lymphocytes destroy acini → snowstorm sialectasia.',
    },
    {
      id: 'addison-auto',
      label: 'Addison Autoimmune Adrenalitis',
      summary: 'Adrenal cortex destruction → ↓ cortisol → ↑ ACTH/MSH buccal melanosis & acute crisis risk.',
    },
  ],
  sliderALabel: 'Autoantibody / Lymphocytic Burden',
  sliderBLabel: 'Salivary Flow / Tissue Integrity',
  toggleLabel: 'Highlight Complement / Cytokine Cascade',
  cameraPresets: [
    { id: 'iso', label: '3D Micro-Target', position: [4.0, 2.7, 4.5], target: [0, 0.1, 0] },
    { id: 'front', label: 'Ductal / BM Cross', position: [0, 1.4, 4.9], target: [0, 0.1, 0] },
    { id: 'top', label: 'Top Overview', position: [0, 5.2, 1.4], target: [0, 0, 0] },
  ],
  accessibleSummary:
    'Interactive 3D immunopathology diorama contrasting SLE immune complex deposition at the mucosal basement membrane with complement C3/C4 consumption, Sjögren syndrome labial salivary gland acini attacked by periductal lymphocytes producing snowstorm ductal dilation, and autoimmune adrenal cortex suppression.',
  buildScene: (scene) => {
    const root = new THREE.Group();
    scene.add(root);

    const tissueTex = createCellularTexture('#EAB5BC', '#C16272', 190);
    const baseMat = new THREE.MeshStandardMaterial({ map: tissueTex, color: 0xeab5bc, roughness: 0.55 });
    const baseSlab = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.85, 2.2), baseMat);
    baseSlab.position.y = -0.65;
    root.add(baseSlab);

    // 1. SLE Basement Membrane + Immune Complex Clusters
    const sleGroup = new THREE.Group();
    const bmMesh = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.12, 2.0),
      new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.35 })
    );
    bmMesh.position.y = 0.05;
    sleGroup.add(bmMesh);

    const icMat = new THREE.MeshStandardMaterial({
      color: 0x1b3a8c,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.25,
    });
    const icParticles: THREE.Mesh[] = [];
    for (let i = 0; i < 18; i++) {
      const p = new THREE.Mesh(new THREE.OctahedronGeometry(0.11), icMat);
      p.position.set(((i % 6) - 2.5) * 0.52, 0.22 + (i % 2) * 0.06, (Math.floor(i / 6) - 1) * 0.55);
      icParticles.push(p);
      sleGroup.add(p);
    }
    tagInspectable(
      sleGroup,
      'sle-complexes',
      'Lupus Band: Immune Complexes + C3/C4',
      'Anti-dsDNA (95%) · ANA+',
      'Deposition along basement membrane triggers complement cascade (lowering serum C3 and C4) and mucosal ulceration / brush-border striae.'
    );

    // 2. Sjögren's Salivary Acinar Lobules + Duct + Periductal Lymphocytes
    const sjogrenGroup = new THREE.Group();
    const ductMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 });
    const mainDuct = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 2.6, 14), ductMat);
    mainDuct.rotation.z = Math.PI / 2;
    mainDuct.position.y = 0.25;
    sjogrenGroup.add(mainDuct);

    const aciniMat = new THREE.MeshStandardMaterial({ color: 0xf4a2b8, roughness: 0.45 });
    const aciniList: THREE.Mesh[] = [];
    for (let i = 0; i < 8; i++) {
      const ac = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12), aciniMat);
      ac.position.set(-0.9 + (i % 4) * 0.6, 0.25 + (i < 4 ? 0.38 : -0.25), (i % 2 === 0 ? 0.35 : -0.35));
      aciniList.push(ac);
      sjogrenGroup.add(ac);
    }

    const lymphMat = new THREE.MeshStandardMaterial({ color: 0x4f46e5, roughness: 0.38 });
    const lymphNodes: THREE.Mesh[] = [];
    for (let i = 0; i < 16; i++) {
      const ln = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), lymphMat);
      ln.position.set(-0.95 + (i % 8) * 0.27, 0.25 + Math.sin(i) * 0.22, Math.cos(i) * 0.22);
      lymphNodes.push(ln);
      sjogrenGroup.add(ln);
    }
    tagInspectable(
      sjogrenGroup,
      'sjogren-acini',
      'Labial Salivary Acini & Periductal Focus',
      'SS-A (Ro) / SS-B (La) · Unstimulated Flow < 0.5 mL/min',
      'Periductal lymphocytic infiltrate destroys serous/mucinous acini and causes terminal duct ectasia ("snowstorm" sialography).'
    );

    // 3. Addison's Adrenal Gland Cortex + Cortisol/ACTH Axis
    const addisonGroup = new THREE.Group();
    const cortexMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.45 });
    const adrenal = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.1, 6), cortexMat);
    adrenal.position.set(0, 0.28, 0);
    adrenal.scale.set(1.2, 0.7, 0.75);
    addisonGroup.add(adrenal);
    tagInspectable(
      addisonGroup,
      'addison-adrenal',
      'Autoimmune Adrenalitis Target',
      '↓ Cortisol → ↑ ACTH & α-MSH',
      'Loss of cortisol feedback triggers hyperpigmentation and risks acute Addisonian crisis (hypotension, shock, hyponatremia, hyperkalemia → immediate IV hydrocortisone).'
    );

    root.add(sleGroup, sjogrenGroup, addisonGroup);

    let activeMode = 'sle';
    let burden = 0.5;
    let toggle = false;

    const updateState = (state: Sandbox3DState) => {
      activeMode = state.modeId;
      burden = state.sliderA / 100;
      const integrity = state.sliderB / 100;
      toggle = state.toggleFlag;

      sleGroup.visible = activeMode === 'sle';
      sjogrenGroup.visible = activeMode === 'sjogren';
      addisonGroup.visible = activeMode === 'addison-auto';

      if (activeMode === 'sle') {
        const count = Math.max(3, Math.round(icParticles.length * (0.2 + burden * 0.8)));
        icParticles.forEach((p, idx) => {
          p.visible = idx < count;
          p.scale.setScalar(toggle ? 1.25 : 0.95);
        });
        icMat.emissiveIntensity = toggle ? 0.8 : 0.25;
      } else if (activeMode === 'sjogren') {
        const aciniScale = Math.max(0.35, 1.1 - burden * 0.65 + integrity * 0.15);
        aciniList.forEach((a) => a.scale.setScalar(aciniScale));
        const lCount = Math.max(2, Math.round(lymphNodes.length * (0.15 + burden * 0.85)));
        lymphNodes.forEach((ln, idx) => (ln.visible = idx < lCount));
        mainDuct.scale.set(1, 1 + burden * 0.65, 1 + burden * 0.65); // Ductal ectasia
      } else {
        // Addison atrophy
        adrenal.scale.set(1.2 - burden * 0.45, 0.7 - burden * 0.3, 0.75 - burden * 0.25);
        cortexMat.color.lerpColors(new THREE.Color(0xfbbf24), new THREE.Color(0x78350f), burden * 0.8);
      }
    };

    const tick = (_dt: number, elapsed: number) => {
      if (activeMode === 'sle' && toggle) {
        icParticles.forEach((p, i) => {
          p.rotation.y = elapsed * 2 + i;
        });
      }
    };

    return {
      updateState,
      tick,
      dispose: () => {
        tissueTex.dispose();
      },
    };
  },
};

export const lec27SclerodermaPdl3D: Sandbox3DConfig = {
  id: 'lec27-3d-scleroderma-pdl',
  title: 'Scleroderma Oral & Uniform PDL Widening Simulator',
  subtitle: 'Simulate TGF-β1 collagen sclerosis: microstomia, mandibular angle resorption, calcinosis & uniform PDL widening',
  badgeText: 'Lecture 27 · 3D Systemic Sclerosis',
  modeLabel: 'Clinical Manifestation',
  modes: [
    {
      id: 'pdl',
      label: 'Uniform PDL Widening (10–37%)',
      summary: 'Posterior teeth show uniform periodontal ligament widening WITHOUT attachment loss or mobility.',
    },
    {
      id: 'microstomia',
      label: 'Microstomia & Mask Facies',
      summary: 'Perioral dermal collagen fibrosis narrows oral aperture, limiting prosthetic & hygiene access.',
    },
    {
      id: 'resorption',
      label: 'Mandibular Angle / Condyle Resorption',
      summary: 'Pressure atrophy from taut facial/masticatory fascia flattens mandibular angle, coronoid & condyle.',
    },
  ],
  sliderALabel: 'TGF-β1 Collagen Fibrosis Severity',
  sliderBLabel: 'Periodontal Cutaway / Aperture',
  toggleLabel: 'Highlight Calcinosis & Telangiectasia (CREST)',
  cameraPresets: [
    { id: 'iso', label: '3D Jaw & PDL', position: [3.6, 2.3, 4.3], target: [0, 0, 0] },
    { id: 'rad', label: 'Root-PDL Focus', position: [0.3, 0.4, 4.2], target: [0, -0.15, 0] },
    { id: 'aperture', label: 'Oral Aperture', position: [0, 1.1, 4.8], target: [0, 0.2, 0.9] },
  ],
  accessibleSummary:
    'Interactive 3D posterior mandible and perioral ring demonstrating uniform periodontal ligament widening around molar roots, scleroderma microstomia aperture narrowing, mandibular angle resorption, and CREST subcutaneous calcinosis.',
  buildScene: (scene) => {
    const root = new THREE.Group();
    scene.add(root);

    const boneMat = new THREE.MeshPhysicalMaterial({
      color: 0xe6decb,
      roughness: 0.6,
      transparent: true,
      opacity: 0.52,
    });
    const mandible = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.35, 1.1), boneMat);
    mandible.position.set(0, -0.55, 0);
    tagInspectable(
      mandible,
      'ssc-mandible',
      'Posterior Mandibular Alveolus & Angle',
      'Pressure Resorption Site',
      'Tightened perioral and masseteric collagen bands cause characteristic resorption of the mandibular angle, coronoid process, and condyle.'
    );
    root.add(mandible);

    const enamelMat = new THREE.MeshPhysicalMaterial({ color: 0xfbf8ef, roughness: 0.16, clearcoat: 0.7 });
    const rootMat = new THREE.MeshStandardMaterial({ color: 0xe0d2a8, roughness: 0.5 });

    // Posterior Teeth + Uniform PDL Sheaths
    const pdlMat = new THREE.MeshStandardMaterial({
      color: 0x1b3a8c,
      transparent: true,
      opacity: 0.85,
      roughness: 0.4,
    });
    const pdlSheaths: THREE.Mesh[] = [];
    [-0.85, 0.05, 0.95].forEach((tx) => {
      const tooth = buildToothMesh(enamelMat, rootMat, 0.72, true);
      tooth.position.set(tx, 0.25, 0);
      root.add(tooth);

      const sheath = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.19, 0.72, 16), pdlMat);
      sheath.position.set(tx, -0.25, 0);
      pdlSheaths.push(sheath);
      root.add(sheath);
    });
    tagInspectable(
      pdlSheaths[1],
      'uniform-pdl',
      'Uniform PDL Space Widening',
      '10–37% of Scleroderma Patients (Posterior Teeth)',
      'Unlike occlusal trauma or periodontitis, scleroderma PDL widening is uniform around the entire root without pocket deepening or tooth mobility.'
    );

    // Perioral Lip Ring (for Microstomia simulation)
    const lipRingMat = new THREE.MeshStandardMaterial({ color: 0xde7c86, roughness: 0.45 });
    const lipRing = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.16, 16, 36), lipRingMat);
    lipRing.position.set(0, 0.22, 1.35);
    tagInspectable(
      lipRing,
      'lip-ring',
      'Perioral Orbicularis & Dermal Fibrosis',
      'Microstomia Aperture Constriction',
      'Loss of elasticity narrows interincisal opening, requiring sectional prostheses and modified oral hygiene tools.'
    );
    root.add(lipRing);

    // CREST Calcinosis Nodules
    const calcinosisGroup = new THREE.Group();
    const calcMat = new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: 0xc9a24b,
      emissiveIntensity: 0.35,
    });
    [
      [-1.1, -0.45, 0.6],
      [1.1, -0.5, 0.62],
      [0.3, -0.75, 0.58],
    ].forEach(([cx, cy, cz]) => {
      const n = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14), calcMat);
      n.position.set(cx, cy, cz);
      calcinosisGroup.add(n);
    });
    tagInspectable(
      calcinosisGroup,
      'crest-calcinosis',
      'CREST Calcinosis & Telangiectasia',
      'Limited Cutaneous SSc (ACA 90%)',
      'CREST = Calcinosis, Raynaud phenomenon, Esophageal dysmotility, Sclerodactyly, Telangiectasia.'
    );
    root.add(calcinosisGroup);

    const updateState = (state: Sandbox3DState) => {
      const fibrosis = state.sliderA / 100;
      const cutaway = state.sliderB / 100;

      boneMat.opacity = 0.85 - cutaway * 0.58;
      calcinosisGroup.visible = state.toggleFlag;

      // Uniform PDL thickening proportional to fibrosis
      pdlSheaths.forEach((s) => {
        const w = 0.72 + fibrosis * 0.65;
        s.scale.set(w, 1, w);
      });

      // Microstomia narrowing
      lipRing.visible = state.modeId === 'microstomia' || state.modeId === 'resorption';
      const apertureScale = state.modeId === 'microstomia' ? 1.08 - fibrosis * 0.48 : 1.05;
      lipRing.scale.set(apertureScale, apertureScale * 0.72, 1);

      // Mandibular angle resorption
      if (state.modeId === 'resorption') {
        mandible.scale.set(1 - fibrosis * 0.14, 1 - fibrosis * 0.28, 1);
      } else {
        mandible.scale.set(1, 1, 1);
      }
    };

    return {
      updateState,
      dispose: () => {},
    };
  },
};
