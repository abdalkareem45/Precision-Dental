import * as THREE from 'three';
import type { ThreeSandboxConfig } from '../../../types/lecture';
import { createDentalPalette, makeDentalTooth, tagMesh } from '../dentalMaterials';

export const LEC1_SCENES: [ThreeSandboxConfig, ThreeSandboxConfig] = [
  {
    id: 'lec1-3d-aging',
    title: '3D Aging Orofacial & Immunological Atlas',
    subtitle: 'Compare young vs elderly TMJ articular disc, alveolar bone, tongue papillae & thymic involution',
    objectiveTag: 'Aging & Host Immunity',
    interactionHint: 'Drag to orbit · Pinch/scroll to zoom · Tap TMJ, mucosa, tongue, or thymus',
    modeLabel: 'Focus System',
    modes: [
      { value: 'overview', label: 'All Aging Systems' },
      { value: 'tmj', label: 'TMJ & Bone Density' },
      { value: 'mucosa', label: 'Mucosa & Taste Papillae' },
      { value: 'immune', label: 'Thymus & IgA Immunity' },
    ],
    defaultMode: 'overview',
    intensityLabel: 'Patient Age Progression',
    intensityMin: 20,
    intensityMax: 85,
    intensityUnit: ' yrs',
    defaultIntensity: 25,
    supportsCutaway: true,
    cutawayLabel: 'Sagittal Joint Cut',
    supportsAnimation: true,
    animationLabel: 'Animate Jaw Hinge',
    nonWebglSummary:
      'Aging leads to TMJ cartilage erosion, increased calcium deposition and reduced water content, bone fracture risk, mucosal thinning with higher infection/HZV risk, reduced salivary flow and taste papillae, thymic involution, decreased thymopoietin/T-cells, and lower secretory IgA.',
    buildScene: (root, state) => {
      const pal = createDentalPalette();
      const clickableMeshes: THREE.Object3D[] = [];

      // Mandible Condyle + Ramus
      const mandibleGroup = new THREE.Group();
      const bodyGeo = new THREE.BoxGeometry(2.1, 0.55, 0.72);
      const mandibleBody = new THREE.Mesh(bodyGeo, pal.bone.clone());
      mandibleBody.position.set(0.25, -0.55, 0);
      mandibleGroup.add(mandibleBody);

      const ramusGeo = new THREE.CylinderGeometry(0.24, 0.34, 1.35, 16);
      const ramus = new THREE.Mesh(ramusGeo, mandibleBody.material);
      ramus.position.set(-0.95, 0.05, 0);
      ramus.rotation.z = 0.16;
      mandibleGroup.add(ramus);

      const condyleGeo = new THREE.SphereGeometry(0.29, 20, 16);
      const condyle = new THREE.Mesh(condyleGeo, mandibleBody.material);
      condyle.scale.set(1.15, 0.85, 1.35);
      condyle.position.set(-1.05, 0.74, 0);
      mandibleGroup.add(condyle);
      tagMesh(mandibleGroup, 'tmj', clickableMeshes);
      root.add(mandibleGroup);

      // Temporal Glenoid Fossa + Articular Disc
      const fossaGeo = new THREE.TorusGeometry(0.42, 0.12, 14, 28, Math.PI);
      const fossa = new THREE.Mesh(fossaGeo, pal.bone);
      fossa.position.set(-1.05, 1.06, 0);
      fossa.rotation.z = Math.PI * 0.06;
      tagMesh(fossa, 'tmj', clickableMeshes);
      root.add(fossa);

      const discMat = pal.cartilage.clone();
      const discGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.09, 20);
      const disc = new THREE.Mesh(discGeo, discMat);
      disc.position.set(-1.05, 0.96, 0);
      tagMesh(disc, 'tmj', clickableMeshes);
      root.add(disc);

      // Calcium crystal deposits inside disc (appear with age)
      const calcGroup = new THREE.Group();
      for (let i = 0; i < 6; i++) {
        const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), pal.enamel);
        c.position.set(-1.14 + (i % 3) * 0.09, 0.96, (i < 3 ? -0.1 : 0.1));
        calcGroup.add(c);
      }
      root.add(calcGroup);

      // Teeth row on mandible
      for (let i = 0; i < 4; i++) {
        const tooth = makeDentalTooth(pal.enamel, pal.dentin, 0.78);
        tooth.position.set(-0.2 + i * 0.48, -0.12, 0);
        tagMesh(tooth, 'mucosa', clickableMeshes);
        root.add(tooth);
      }

      // Oral Mucosa Cushion + Taste Papillae Platform
      const mucosaMat = pal.mucosa.clone();
      const mucosaStrip = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.2, 0.85), mucosaMat);
      mucosaStrip.position.set(0.32, -0.26, 0);
      tagMesh(mucosaStrip, 'mucosa', clickableMeshes);
      root.add(mucosaStrip);

      const papillaeGroup = new THREE.Group();
      for (let i = 0; i < 10; i++) {
        const p = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.11, 10), pal.erythemaRed);
        p.position.set(-0.25 + i * 0.16, -0.13, (i % 2 === 0 ? 0.25 : -0.25));
        papillaeGroup.add(p);
      }
      tagMesh(papillaeGroup, 'mucosa', clickableMeshes);
      root.add(papillaeGroup);

      // Thymus & Secretory IgA Indicator Complex (Right side pedestal)
      const thymusGroup = new THREE.Group();
      thymusGroup.position.set(1.75, 0.2, 0);
      const lobeMat = pal.brandBlue.clone();
      const lobeL = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 16), lobeMat);
      lobeL.scale.set(0.75, 1.35, 0.65);
      lobeL.position.x = -0.14;
      const lobeR = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 16), lobeMat);
      lobeR.scale.set(0.75, 1.25, 0.65);
      lobeR.position.x = 0.14;
      thymusGroup.add(lobeL, lobeR);

      // IgA Y-shaped antibodies orbiting
      const igaRing = new THREE.Group();
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), pal.brandGold);
        orb.position.set(Math.cos(ang) * 0.56, Math.sin(ang) * 0.45, 0);
        igaRing.add(orb);
      }
      thymusGroup.add(igaRing);
      tagMesh(thymusGroup, 'immune', clickableMeshes);
      root.add(thymusGroup);

      return {
        parts: [
          {
            id: 'tmj',
            label: 'TMJ Condyle, Disc & Alveolar Bone',
            role: 'Joint & Mineral Matrix',
            clinicalNote: 'With advancing age: articular cartilage thins/erodes, calcium deposits rise while water drops (↑osteoarthritis), and skeletal fracture risk increases.',
          },
          {
            id: 'mucosa',
            label: 'Oral Mucosa, Taste Papillae & Saliva',
            role: 'Barrier & Sensory Surface',
            clinicalNote: 'Mucosa becomes thinner/friable (↑infection, HZV recurrence, malignancy); taste papillae and salivary flow decline (higher salt/sugar threshold).',
          },
          {
            id: 'immune',
            label: 'Thymus Gland & Secretory IgA',
            role: 'Adaptive Mucosal Immunity',
            clinicalNote: 'Thymic involution lowers thymopoietin and circulating T-lymphocytes, reduces mucosal IgA, and increases autoantibody prevalence.',
          },
        ],
        clickableMeshes,
        update: (elapsed, _dt, cur) => {
          const ageFactor = Math.max(0, Math.min(1, (cur.intensity - 20) / 65));
          // TMJ wear & calcification
          disc.scale.y = 1 - ageFactor * 0.58;
          discMat.opacity = 0.92 - ageFactor * 0.32;
          calcGroup.visible = ageFactor > 0.25;
          calcGroup.scale.setScalar(0.4 + ageFactor * 0.85);
          (mandibleBody.material as THREE.MeshStandardMaterial).color.setHex(
            ageFactor > 0.6 ? 0xd2c3a4 : 0xe6decb,
          );

          // Mucosa thinning & papillae atrophy
          mucosaStrip.scale.y = 1 - ageFactor * 0.48;
          mucosaMat.color.lerpColors(new THREE.Color(0xd9737d), new THREE.Color(0xc4959c), ageFactor);
          papillaeGroup.children.forEach((child, idx) => {
            const visibleThreshold = (idx + 1) / 11;
            child.scale.setScalar(ageFactor > visibleThreshold ? 0.35 : 1.0);
          });

          // Thymus involution & IgA reduction
          const thymusScale = 1.05 - ageFactor * 0.65;
          lobeL.scale.set(0.75 * thymusScale, 1.35 * thymusScale, 0.65 * thymusScale);
          lobeR.scale.set(0.75 * thymusScale, 1.25 * thymusScale, 0.65 * thymusScale);
          lobeMat.color.lerpColors(new THREE.Color(0x1b3a8c), new THREE.Color(0x8a8f99), ageFactor);
          igaRing.children.forEach((orb, idx) => {
            orb.visible = idx < Math.max(1, Math.round(6 * (1 - ageFactor * 0.72)));
          });
          igaRing.rotation.z = elapsed * 0.55;

          // Jaw hinge animation
          mandibleGroup.rotation.z = cur.animateFlow ? Math.sin(elapsed * 1.4) * 0.05 : 0;

          // Cutaway hides buccal mucosa wall
          mucosaStrip.scale.z = cur.cutaway ? 0.45 : 1.0;

          // Mode focus emphasis
          thymusGroup.position.y = cur.mode === 'immune' ? 0.42 : 0.2;
          fossa.position.y = cur.mode === 'tmj' ? 1.18 : 1.06;
        },
        statusReadout: (cur) => {
          const age = cur.intensity;
          if (age < 35) return `Age ${age} yrs: Hydrated TMJ cartilage, robust thymic T-cell output, dense taste papillae, and intact mucosal barrier.`;
          if (age < 65) return `Age ${age} yrs: Progressive thymic involution, early TMJ water loss, and mild medication PK/PD sensitivity.`;
          return `Age ${age} yrs: Marked TMJ cartilage erosion + calcification, mucosal thinning, ↓IgA, ↓taste papillae, and ↑autoantibody/HZV risk.`;
        },
      };
    },
  },
  {
    id: 'lec1-3d-scope',
    title: '3D Oral Medicine Diagnostic Scope & Biopsy Lab',
    subtitle: 'Inspect diagnostic modalities: soft-tissue biopsy margins, CT/MRI/X-ray planes, and therapeutic injections',
    objectiveTag: 'Clinical Scope & Procedures',
    interactionHint: 'Orbit around lesion · Switch modality to inspect biopsy vs specialized injection depth',
    modeLabel: 'Diagnostic Modality',
    modes: [
      { value: 'biopsy', label: 'Incisional Biopsy' },
      { value: 'injection', label: 'Intralesional Injection' },
      { value: 'imaging', label: 'X-Ray / CT / MRI Planes' },
      { value: 'salivary', label: 'Salivary & Micro Swab' },
    ],
    defaultMode: 'biopsy',
    intensityLabel: 'Tissue Depth / Margin',
    intensityMin: 1,
    intensityMax: 10,
    intensityUnit: ' mm',
    defaultIntensity: 4,
    supportsCutaway: true,
    cutawayLabel: 'Slice Tissue Layers',
    supportsAnimation: true,
    animationLabel: 'Animate Tool Path',
    nonWebglSummary:
      'Oral medicine specialists bridge medicine and dentistry by performing diagnostic soft-tissue biopsies, ordering/interpreting X-ray, CT, MRI, blood, microbiology, and salivary tests, and administering specialized therapeutic injections.',
    buildScene: (root) => {
      const pal = createDentalPalette();
      const clickableMeshes: THREE.Object3D[] = [];

      // Layered mucosal tissue block (Epithelium, Lamina Propria, Submucosa/Bone)
      const epi = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.28, 2.0), pal.mucosa);
      epi.position.y = 0.38;
      tagMesh(epi, 'epithelium', clickableMeshes);
      root.add(epi);

      const lamina = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.45, 2.0), pal.erythemaRed);
      lamina.position.y = 0.01;
      tagMesh(lamina, 'lamina', clickableMeshes);
      root.add(lamina);

      const submucosa = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.55, 2.0), pal.bone);
      submucosa.position.y = -0.49;
      tagMesh(submucosa, 'bone-base', clickableMeshes);
      root.add(submucosa);

      // Target Oral Lesion on Epithelium
      const lesion = new THREE.Mesh(
        new THREE.CylinderGeometry(0.46, 0.52, 0.14, 24),
        pal.keratinWhite,
      );
      lesion.position.set(0, 0.55, 0);
      tagMesh(lesion, 'lesion', clickableMeshes);
      root.add(lesion);

      // Elliptical Biopsy Scalpel Guide Ring
      const ellipsePoints: THREE.Vector3[] = [];
      for (let i = 0; i <= 40; i++) {
        const a = (i / 40) * Math.PI * 2;
        ellipsePoints.push(new THREE.Vector3(Math.cos(a) * 0.72, 0.56, Math.sin(a) * 0.36));
      }
      const biopsyLoop = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ellipsePoints, true), 48, 0.025, 8, true),
        pal.brandGold,
      );
      tagMesh(biopsyLoop, 'biopsy-tool', clickableMeshes);
      root.add(biopsyLoop);

      // Specialized Injection Syringe
      const syringeGroup = new THREE.Group();
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.1, 16), pal.salivaClear);
      barrel.position.y = 1.65;
      const plunger = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 12), pal.brandBlue);
      plunger.position.y = 2.25;
      const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.008, 0.85, 8), pal.metalChrome);
      needle.position.y = 0.78;
      syringeGroup.add(barrel, plunger, needle);
      syringeGroup.rotation.z = -0.25;
      syringeGroup.position.set(0.35, 0.25, 0);
      tagMesh(syringeGroup, 'injection-tool', clickableMeshes);
      root.add(syringeGroup);

      // Diagnostic Imaging Plane (CT/MRI Slice)
      const slicePlane = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, 2.1),
        new THREE.MeshBasicMaterial({
          color: 0x3b82f6,
          transparent: true,
          opacity: 0.28,
          side: THREE.DoubleSide,
        }),
      );
      slicePlane.position.set(0, 0.1, 0);
      tagMesh(slicePlane, 'imaging-plane', clickableMeshes);
      root.add(slicePlane);

      // Salivary / Microbiology Swab
      const swabGroup = new THREE.Group();
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.4, 10), pal.metalChrome);
      stick.position.y = 1.35;
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 14), pal.enamel);
      tip.scale.set(0.85, 1.4, 0.85);
      tip.position.y = 0.68;
      swabGroup.add(stick, tip);
      swabGroup.rotation.z = 0.45;
      swabGroup.position.set(-0.55, 0.35, 0.25);
      tagMesh(swabGroup, 'swab-tool', clickableMeshes);
      root.add(swabGroup);

      return {
        parts: [
          {
            id: 'lesion',
            label: 'Suspicious Mucosal Lesion',
            role: 'Target Specimen',
            clinicalNote: 'Oral medicine specialists biopsy suspicious mucosal patches/ulcers, sampling both abnormal tissue and adjacent normal margin.',
          },
          {
            id: 'biopsy-tool',
            label: 'Incisional Biopsy Margin',
            role: 'Histopathology Sampling',
            clinicalNote: 'Elliptical wedge includes epithelium + underlying lamina propria/connective tissue for definitive microscopic & DIF evaluation.',
          },
          {
            id: 'injection-tool',
            label: 'Specialized Intralesional Injection',
            role: 'Targeted Medical Therapy',
            clinicalNote: 'Used in oral medicine for localized corticosteroid therapy, nerve blocks, or recalcitrant immune-mediated lesions.',
          },
          {
            id: 'imaging-plane',
            label: 'X-Ray / CT / MRI Diagnostic Plane',
            role: 'Non-Invasive Visualization',
            clinicalNote: 'Supports staging of bone invasion, salivary stones/glands, TMJ internal derangement, and deep neck spaces.',
          },
          {
            id: 'swab-tool',
            label: 'Salivary & Microbiology Collection',
            role: 'CFU & Culture Diagnostics',
            clinicalNote: 'Quantifies salivary flow, bacterial/fungal load (e.g., Candida CFU/mL), and PCR viral detection.',
          },
        ],
        clickableMeshes,
        update: (elapsed, _dt, cur) => {
          const depthScale = 0.6 + (cur.intensity / 10) * 0.8;
          biopsyLoop.visible = cur.mode === 'biopsy';
          biopsyLoop.scale.set(0.85 + cur.intensity * 0.03, 1, 0.85 + cur.intensity * 0.03);

          syringeGroup.visible = cur.mode === 'injection';
          if (cur.mode === 'injection') {
            const bob = cur.animateFlow ? Math.sin(elapsed * 2.2) * 0.12 : 0;
            syringeGroup.position.y = 0.45 - (cur.intensity / 10) * 0.35 + bob;
          }

          slicePlane.visible = cur.mode === 'imaging';
          if (cur.mode === 'imaging') {
            slicePlane.position.z = cur.animateFlow ? Math.sin(elapsed * 1.4) * 0.85 : (cur.intensity - 5) * 0.18;
          }

          swabGroup.visible = cur.mode === 'salivary';
          if (cur.mode === 'salivary') {
            swabGroup.rotation.z = 0.45 + (cur.animateFlow ? Math.sin(elapsed * 2.5) * 0.15 : 0);
          }

          epi.scale.z = cur.cutaway ? 0.55 : 1;
          lamina.scale.z = cur.cutaway ? 0.55 : 1;
          submucosa.scale.z = cur.cutaway ? 0.55 : 1;
          lamina.scale.y = depthScale * 0.7;
        },
        statusReadout: (cur) => {
          if (cur.mode === 'biopsy') return `Incisional Biopsy: ${cur.intensity} mm specimen depth capturing lesion border + normal lamina propria.`;
          if (cur.mode === 'injection') return `Specialized Injection: Needle positioned at ${cur.intensity} mm subepithelial depth.`;
          if (cur.mode === 'imaging') return `Cross-Sectional Imaging Plane: Inspecting osseous & soft-tissue margins (X-ray / CT / MRI).`;
          return `Microbiology & Salivary Workup: Swabbing mucosal surface for culture, PCR, or salivary testing.`;
        },
      };
    },
  },
];

export const LEC2_SCENES: [ThreeSandboxConfig, ThreeSandboxConfig] = [
  {
    id: 'lec2-3d-facies',
    title: '3D Craniofacial Morphology & Systemic Facies Sculptor',
    subtitle: 'Morph craniofacial landmarks between Normal, Cushing Moon Facies, Hypotonic Facies, Down Syndrome & Malar Rash',
    objectiveTag: 'Extra-Oral Facial Features',
    interactionHint: 'Orbit 360° around head · Check ear visibility from front in Moon Facies · Tap facial landmarks',
    modeLabel: 'Systemic Facies Profile',
    modes: [
      { value: 'normal', label: 'Normal WNL' },
      { value: 'moon', label: 'Moon Facies (Cushing)' },
      { value: 'hypotonic', label: 'Hypotonic Facies' },
      { value: 'down', label: 'Down Syndrome' },
      { value: 'malar', label: 'Malar Butterfly Rash' },
    ],
    defaultMode: 'moon',
    intensityLabel: 'Feature Expression',
    intensityMin: 0,
    intensityMax: 100,
    intensityUnit: '%',
    defaultIntensity: 85,
    supportsCutaway: false,
    supportsAnimation: true,
    animationLabel: 'Gentle Head Turn',
    nonWebglSummary:
      'Moon facies (hypercortisolism/ACTH/chronic steroids) hides the ears from the front view; Hypotonic facies shows narrow nostrils, malar flatness, long featureless philtrum, and thin upper lip; Down syndrome features brachycephaly, upslanting palpebral fissures, and protruding tongue; Malar rash forms a butterfly distribution across nasal bridge and cheeks.',
    buildScene: (root) => {
      const pal = createDentalPalette();
      const clickableMeshes: THREE.Object3D[] = [];

      const headGroup = new THREE.Group();
      root.add(headGroup);

      // Cranium + Face
      const craniumMat = pal.skinLight.clone();
      const cranium = new THREE.Mesh(new THREE.SphereGeometry(1.05, 32, 24), craniumMat);
      cranium.scale.set(0.86, 1.12, 0.94);
      tagMesh(cranium, 'cranium', clickableMeshes);
      headGroup.add(cranium);

      // Buccal Cheek Fat Pads (enlarge in Moon Facies)
      const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 16), craniumMat);
      cheekL.position.set(-0.56, -0.18, 0.56);
      const cheekR = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 16), craniumMat);
      cheekR.position.set(0.56, -0.18, 0.56);
      tagMesh(cheekL, 'cheeks', clickableMeshes);
      tagMesh(cheekR, 'cheeks', clickableMeshes);
      headGroup.add(cheekL, cheekR);

      // Ears (clinical test: obscured from front view in Moon Facies!)
      const earGeo = new THREE.SphereGeometry(0.24, 16, 14);
      const earL = new THREE.Mesh(earGeo, craniumMat);
      earL.scale.set(0.32, 1.0, 0.65);
      earL.position.set(-0.92, 0.0, -0.05);
      const earR = new THREE.Mesh(earGeo, craniumMat);
      earR.scale.set(0.32, 1.0, 0.65);
      earR.position.set(0.92, 0.0, -0.05);
      tagMesh(earL, 'ears', clickableMeshes);
      tagMesh(earR, 'ears', clickableMeshes);
      headGroup.add(earL, earR);

      // Eyes (palpebral fissures slant up in Down syndrome)
      const eyeGroupL = new THREE.Group();
      eyeGroupL.position.set(-0.34, 0.24, 0.85);
      const scleraL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 14), pal.enamel);
      scleraL.scale.set(1.2, 0.65, 0.5);
      const irisL = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), pal.brandBlue);
      irisL.position.z = 0.05;
      eyeGroupL.add(scleraL, irisL);
      tagMesh(eyeGroupL, 'eyes', clickableMeshes);

      const eyeGroupR = eyeGroupL.clone();
      eyeGroupR.position.set(0.34, 0.24, 0.85);
      tagMesh(eyeGroupR, 'eyes', clickableMeshes);
      headGroup.add(eyeGroupL, eyeGroupR);

      // Nose bridge & nostrils
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.45, 16), craniumMat);
      nose.rotation.x = 0.45;
      nose.position.set(0, 0.02, 1.0);
      tagMesh(nose, 'nose-philtrum', clickableMeshes);
      headGroup.add(nose);

      // Upper lip & Protruding Tongue (Down syndrome)
      const upperLip = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.14), pal.mucosa);
      upperLip.position.set(0, -0.36, 0.92);
      tagMesh(upperLip, 'nose-philtrum', clickableMeshes);
      headGroup.add(upperLip);

      const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 14), pal.erythemaRed);
      tongue.scale.set(1.1, 0.48, 1.5);
      tongue.position.set(0, -0.47, 0.92);
      tagMesh(tongue, 'tongue', clickableMeshes);
      headGroup.add(tongue);

      // Malar Butterfly Rash Overlay
      const rashGroup = new THREE.Group();
      const rashMat = pal.erythemaRed.clone();
      rashMat.roughness = 0.65;
      const bridgePatch = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.08), rashMat);
      bridgePatch.position.set(0, 0.12, 0.99);
      const wingL = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 14), rashMat);
      wingL.scale.set(1.2, 0.72, 0.25);
      wingL.position.set(-0.42, -0.02, 0.86);
      const wingR = wingL.clone();
      wingR.position.set(0.42, -0.02, 0.86);
      rashGroup.add(bridgePatch, wingL, wingR);
      tagMesh(rashGroup, 'malar-rash', clickableMeshes);
      headGroup.add(rashGroup);

      return {
        parts: [
          {
            id: 'cheeks',
            label: 'Cheek / Buccal Fat Contour',
            role: 'Facial Proportion Marker',
            clinicalNote: 'Moon facies (Cushing’s syndrome / chronic glucocorticoids) rounds the cheeks so the ears cannot be seen directly from the front.',
          },
          {
            id: 'ears',
            label: 'Auricular Visibility Sign',
            role: 'Frontal Asymmetry Cue',
            clinicalNote: 'Stand directly in front of the patient: obscured ears confirm marked lateral cheek fullness.',
          },
          {
            id: 'eyes',
            label: 'Palpebral Fissures & Epicanthic Fold',
            role: 'Syndrome Screening',
            clinicalNote: 'Upslanting palpebral fissures and epicanthic folds are classic extra-oral signs in Down syndrome.',
          },
          {
            id: 'nose-philtrum',
            label: 'Nostrils, Philtrum & Upper Lip',
            role: 'Hypotonic Facies Triad',
            clinicalNote: 'Hypotonic facies presents with narrow nostrils, malar flatness, long featureless philtrum, and thin straight upper lip.',
          },
          {
            id: 'tongue',
            label: 'Relative Macroglossia / Protrusion',
            role: 'Oral-Facial Overlap',
            clinicalNote: 'Tongue protrusion is common in Down syndrome alongside brachycephaly and small oral cavity volume.',
          },
          {
            id: 'malar-rash',
            label: 'Malar "Butterfly" Rash',
            role: 'Cutaneous Erythema',
            clinicalNote: 'Spreads across the nasal bridge and cheeks; differential spans sunburn and photosensitivity to systemic lupus erythematosus (SLE).',
          },
        ],
        clickableMeshes,
        update: (elapsed, _dt, cur) => {
          const f = cur.intensity / 100;
          // Reset defaults
          cranium.scale.set(0.86, 1.12, 0.94);
          cheekL.scale.set(0.75, 0.75, 0.75);
          cheekR.scale.set(0.75, 0.75, 0.75);
          eyeGroupL.rotation.z = 0;
          eyeGroupR.rotation.z = 0;
          nose.scale.set(1, 1, 1);
          upperLip.scale.y = 1;
          upperLip.position.y = -0.36;
          tongue.visible = false;
          rashGroup.visible = false;

          if (cur.mode === 'moon') {
            const s = 0.75 + f * 0.65;
            cheekL.scale.set(s, s * 1.05, s * 0.9);
            cheekR.scale.set(s, s * 1.05, s * 0.9);
            cranium.scale.set(0.86 + f * 0.24, 1.12, 0.94 + f * 0.08);
          } else if (cur.mode === 'hypotonic') {
            nose.scale.set(1 - f * 0.35, 1, 1);
            cheekL.scale.set(0.65 - f * 0.15, 0.7, 0.55);
            cheekR.scale.set(0.65 - f * 0.15, 0.7, 0.55);
            upperLip.scale.y = 1 - f * 0.45;
            upperLip.position.y = -0.36 - f * 0.1;
          } else if (cur.mode === 'down') {
            cranium.scale.set(0.92 + f * 0.1, 1.02 - f * 0.08, 0.85); // brachycephaly
            eyeGroupL.rotation.z = -0.28 * f;
            eyeGroupR.rotation.z = 0.28 * f;
            tongue.visible = f > 0.2;
            tongue.position.z = 0.88 + f * 0.18;
          } else if (cur.mode === 'malar') {
            rashGroup.visible = f > 0.05;
            rashGroup.scale.setScalar(0.75 + f * 0.3);
          }

          headGroup.rotation.y = cur.animateFlow ? Math.sin(elapsed * 0.75) * 0.18 : 0;
        },
        statusReadout: (cur) => {
          const map: Record<string, string> = {
            normal: 'WNL Facial Symmetry: Ears clearly visible bilaterally from frontal axis; balanced malar contour.',
            moon: `Moon Facies (${cur.intensity}%): Cheek adipose expansion obscures ears from frontal inspection (Cushing/steroid effect).`,
            hypotonic: `Hypotonic Facies (${cur.intensity}%): Narrow nostrils, malar flatness, elongated featureless philtrum, thin upper lip.`,
            down: `Down Syndrome (${cur.intensity}%): Brachycephaly, upslanting palpebral fissures, and protruding tongue.`,
            malar: `Malar Rash (${cur.intensity}%): Symmetric erythematous butterfly distribution sparing nasolabial folds.`,
          };
          return map[cur.mode] ?? '';
        },
      };
    },
  },
  {
    id: 'lec2-3d-skin-depth',
    title: '3D Facial Pigmentation & Blue Nevus Depth Explorer',
    subtitle: 'Visualize epidermal vs dermal origin of Vitiligo, Melasma, Jaundice, Uremic Frost & Common vs Cellular Blue Nevi',
    objectiveTag: '10 Skin Color Abnormalities',
    interactionHint: 'Orbit tissue cube · Toggle Cross-Section to inspect dermal melanocytes vs epidermal pigment',
    modeLabel: 'Skin Color Condition',
    modes: [
      { value: 'common-nevus', label: 'Common Blue Nevus (2–10mm)' },
      { value: 'cellular-nevus', label: 'Cellular Blue Nevus (>1cm)' },
      { value: 'melasma', label: 'Melasma / Chloasma' },
      { value: 'vitiligo', label: 'Vitiligo (Loss of Melanocytes)' },
      { value: 'jaundice', label: 'Jaundice (Bilirubin)' },
      { value: 'uremia', label: 'Uremic Frost (Renal)' },
    ],
    defaultMode: 'common-nevus',
    intensityLabel: 'Severity / Lesion Diameter',
    intensityMin: 2,
    intensityMax: 25,
    intensityUnit: ' mm',
    defaultIntensity: 7,
    supportsCutaway: true,
    cutawayLabel: 'Slice Epidermis/Dermis',
    supportsAnimation: false,
    nonWebglSummary:
      'Tyndall light scattering through deep dermal melanocytes makes blue nevi appear blue; cellular blue nevi exceed 1 cm and mimic nodular melanoma. Jaundice accumulates bilirubin in skin and sclera, whereas uremic frost deposits whitish urea crystals on the skin surface.',
    buildScene: (root) => {
      const pal = createDentalPalette();
      const clickableMeshes: THREE.Object3D[] = [];

      const epiMat = pal.skinLight.clone();
      const epidermis = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.24, 2.2), epiMat);
      epidermis.position.y = 0.45;
      tagMesh(epidermis, 'epidermis', clickableMeshes);
      root.add(epidermis);

      const dermisMat = pal.mucosa.clone();
      dermisMat.color.setHex(0xe8a99e);
      const dermis = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.72, 2.2), dermisMat);
      dermis.position.y = -0.05;
      tagMesh(dermis, 'dermis', clickableMeshes);
      root.add(dermis);

      const subcutis = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.45, 2.2), pal.ulcerFibrin);
      subcutis.position.y = -0.64;
      tagMesh(subcutis, 'subcutis', clickableMeshes);
      root.add(subcutis);

      // Dermal Nevus Nest
      const nevusNest = new THREE.Mesh(
        new THREE.SphereGeometry(0.38, 22, 18),
        new THREE.MeshPhysicalMaterial({ color: 0x1b3a8c, roughness: 0.35, clearcoat: 0.4 }),
      );
      nevusNest.scale.set(1.2, 0.75, 1.2);
      nevusNest.position.set(0, 0.05, 0);
      tagMesh(nevusNest, 'nevus-nest', clickableMeshes);
      root.add(nevusNest);

      // Epidermal Surface Pigment / Frost Crystals
      const surfacePatch = new THREE.Mesh(
        new THREE.CylinderGeometry(0.75, 0.75, 0.05, 24),
        pal.skinPigment.clone(),
      );
      surfacePatch.position.set(0, 0.59, 0);
      tagMesh(surfacePatch, 'surface-change', clickableMeshes);
      root.add(surfacePatch);

      const frostGroup = new THREE.Group();
      for (let i = 0; i < 24; i++) {
        const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.04, 0), pal.enamel);
        const angle = i * 1.1;
        const r = 0.18 + (i % 5) * 0.19;
        crystal.position.set(Math.cos(angle) * r, 0.6, Math.sin(angle) * r);
        frostGroup.add(crystal);
      }
      tagMesh(frostGroup, 'surface-change', clickableMeshes);
      root.add(frostGroup);

      return {
        parts: [
          {
            id: 'epidermis',
            label: 'Epidermal Layer & Melanocytes',
            role: 'Superficial Pigment Zone',
            clinicalNote: 'Vitiligo shows absent functional melanocytes (chalk-white depigmentation); Melasma shows patchy brown-gray facial hyperpigmentation.',
          },
          {
            id: 'dermis',
            label: 'Dermal Collagen & Vessels',
            role: 'Tyndall Light-Scattering Layer',
            clinicalNote: 'Deeper melanin absorbs long wavelengths while overlying dermis scatters blue wavelengths back (causing Blue Nevus coloration).',
          },
          {
            id: 'nevus-nest',
            label: 'Dermal Melanocytic Nevus Nest',
            role: 'Common vs Cellular Blue Nevus',
            clinicalNote: 'Common blue nevi measure 2–10 mm; Cellular blue nevi exceed 10 mm (>1 cm), bulge deeper, and mimic nodular melanoma.',
          },
          {
            id: 'surface-change',
            label: 'Surface Deposit / Patch',
            role: 'Systemic Cutaneous Marker',
            clinicalNote: 'Jaundice tints skin & sclera yellow via bilirubin; Renal failure leaves metallic skin tint or crystalline uremic frost.',
          },
        ],
        clickableMeshes,
        update: (_elapsed, _dt, cur) => {
          const diamScale = Math.max(0.35, Math.min(1.65, cur.intensity / 12));
          epiMat.color.setHex(0xe5be9e);
          nevusNest.visible = false;
          surfacePatch.visible = false;
          frostGroup.visible = false;

          if (cur.mode === 'common-nevus' || cur.mode === 'cellular-nevus') {
            nevusNest.visible = true;
            const isCell = cur.mode === 'cellular-nevus' || cur.intensity > 10;
            nevusNest.scale.set(diamScale * (isCell ? 1.45 : 0.72), isCell ? 0.95 : 0.5, diamScale * (isCell ? 1.45 : 0.72));
            nevusNest.position.y = isCell ? -0.04 : 0.1;
          } else if (cur.mode === 'melasma') {
            surfacePatch.visible = true;
            (surfacePatch.material as THREE.MeshStandardMaterial).color.setHex(0x8c5b3b);
            surfacePatch.scale.set(diamScale, 1, diamScale);
          } else if (cur.mode === 'vitiligo') {
            surfacePatch.visible = true;
            (surfacePatch.material as THREE.MeshStandardMaterial).color.setHex(0xfaf8f3);
            surfacePatch.scale.set(diamScale, 1, diamScale);
          } else if (cur.mode === 'jaundice') {
            epiMat.color.setHex(0xebd267);
          } else if (cur.mode === 'uremia') {
            epiMat.color.setHex(0xc4b09a);
            frostGroup.visible = true;
          }

          epidermis.scale.z = cur.cutaway ? 0.52 : 1;
          dermis.scale.z = cur.cutaway ? 0.52 : 1;
          subcutis.scale.z = cur.cutaway ? 0.52 : 1;
        },
        statusReadout: (cur) => {
          if (cur.mode === 'common-nevus' && cur.intensity <= 10) {
            return `Common Blue Nevus (${cur.intensity} mm): Small 2–10 mm dermal melanocytic nest; Tyndall effect yields blue hue.`;
          }
          if (cur.mode === 'cellular-nevus' || (cur.mode === 'common-nevus' && cur.intensity > 10)) {
            return `Cellular Blue Nevus (${cur.intensity} mm > 1 cm): Deep bulbous dermal extension — evaluate carefully to rule out nodular melanoma.`;
          }
          if (cur.mode === 'melasma') return `Melasma / Chloasma: Sun-exposed cheeks/forehead/upper lip hyperpigmentation (pregnancy, OCPs, men).`;
          if (cur.mode === 'vitiligo') return `Vitiligo: Autoimmune loss of epidermal melanocytes creating sharply demarcated pale patches.`;
          if (cur.mode === 'jaundice') return `Jaundice: Yellow cutaneous + scleral bilirubin staining (check forehead/nose blanch in infants; liver/biliary in adults).`;
          return `Renal Failure Uremic Frost: Pale/metallic urochrome skin tone with surface white urea crystal frost.`;
        },
      };
    },
  },
];

export const LEC3_SCENES: [ThreeSandboxConfig, ThreeSandboxConfig] = [
  {
    id: 'lec3-3d-lymph-chains',
    title: '3D Cervical Lymph Node Chains & SCM Kinematics',
    subtitle: 'Rotate head left/right to engage contralateral SCM, trace lymphatic chains, and contrast salivary glands & carotid bulb',
    objectiveTag: 'Regional Lymphatic Anatomy',
    interactionHint: 'Click any glowing node chain · Slide head rotation to tense contralateral SCM',
    modeLabel: 'Highlight Chain',
    modes: [
      { value: 'all', label: 'All Cervical Chains' },
      { value: 'submental-submand', label: 'Submental & Submandibular' },
      { value: 'anterior-posterior', label: 'Ant. & Post. Cervical (SCM)' },
      { value: 'virchow', label: 'Supraclavicular (Virchow)' },
    ],
    defaultMode: 'all',
    intensityLabel: 'Head Turn (Left ↔ Right)',
    intensityMin: -35,
    intensityMax: 35,
    intensityUnit: '°',
    defaultIntensity: -22,
    supportsCutaway: false,
    supportsAnimation: true,
    animationLabel: 'Pulse Lymph Flow',
    nonWebglSummary:
      'Turning the head left tenses the right sternocleidomastoid (SCM) muscle to palpate anterior and posterior cervical chains. Virchow’s left supraclavicular node drains thorax/abdomen via thoracic duct (~90% malignancy risk >40 yrs).',
    buildScene: (root) => {
      const pal = createDentalPalette();
      const clickableMeshes: THREE.Object3D[] = [];

      // Neck Cylinder + Jaw Outline
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.85, 1.85, 24), pal.skinLight);
      neck.position.y = -0.35;
      root.add(neck);

      const headPivot = new THREE.Group();
      headPivot.position.y = 0.72;
      root.add(headPivot);

      const jaw = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.5, 1.25), pal.bone);
      jaw.position.set(0, 0.05, 0.16);
      headPivot.add(jaw);

      // Bilateral SCM Muscles
      const scmMatL = pal.erythemaRed.clone();
      const scmMatR = pal.erythemaRed.clone();
      const scmL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.65, 14), scmMatL);
      scmL.position.set(-0.62, -0.3, 0.1);
      scmL.rotation.set(0.32, 0, -0.25);
      tagMesh(scmL, 'scm', clickableMeshes);

      const scmR = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.65, 14), scmMatR);
      scmR.position.set(0.62, -0.3, 0.1);
      scmR.rotation.set(0.32, 0, 0.25);
      tagMesh(scmR, 'scm', clickableMeshes);
      root.add(scmL, scmR);

      // Node Chains
      const nodeSpecs: { id: string; pos: [number, number, number]; mat: THREE.Material }[] = [
        { id: 'submental', pos: [0, 0.48, 0.85], mat: pal.lymphHealthy },
        { id: 'submandibular', pos: [-0.45, 0.42, 0.56], mat: pal.lymphHealthy },
        { id: 'submandibular', pos: [0.45, 0.42, 0.56], mat: pal.lymphHealthy },
        { id: 'preauricular', pos: [-0.82, 0.75, 0.18], mat: pal.lymphReactive },
        { id: 'preauricular', pos: [0.82, 0.75, 0.18], mat: pal.lymphReactive },
        { id: 'anterior-cervical', pos: [0.46, 0.0, 0.35], mat: pal.lymphHealthy },
        { id: 'anterior-cervical', pos: [0.42, -0.36, 0.32], mat: pal.lymphHealthy },
        { id: 'posterior-cervical', pos: [0.76, 0.12, -0.2], mat: pal.lymphReactive },
        { id: 'posterior-cervical', pos: [0.78, -0.28, -0.25], mat: pal.lymphReactive },
        { id: 'virchow', pos: [-0.55, -1.08, 0.46], mat: pal.lymphMalignant },
      ];

      const nodeMeshes: THREE.Mesh[] = [];
      nodeSpecs.forEach((spec) => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), spec.mat);
        m.position.set(...spec.pos);
        tagMesh(m, spec.id, clickableMeshes);
        root.add(m);
        nodeMeshes.push(m);
      });

      // Carotid Artery Pulse Marker (Distinguish from node)
      const carotid = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.5, 12), pal.arteryRed);
      carotid.position.set(-0.42, -0.32, 0.25);
      tagMesh(carotid, 'carotid', clickableMeshes);
      root.add(carotid);

      return {
        parts: [
          {
            id: 'scm',
            label: 'Sternocleidomastoid (SCM) Muscle',
            role: 'Cervical Landmark Divider',
            clinicalNote: 'Turning the head LEFT tenses the RIGHT SCM. Anterior cervical nodes lie along/in front of SCM; posterior cervical nodes lie behind SCM (higher malignancy concern).',
          },
          {
            id: 'submental',
            label: 'Submental Nodes',
            role: 'Anterior Oral Drainage',
            clinicalNote: 'Drains lower lip, floor of mouth, tip of tongue, and anterior teeth.',
          },
          {
            id: 'submandibular',
            label: 'Submandibular Nodes',
            role: 'Primary Oral Cavity Drainage',
            clinicalNote: 'Drains tongue body, oral mucosa, submandibular gland, and medial conjunctiva.',
          },
          {
            id: 'preauricular',
            label: 'Preauricular Nodes',
            role: 'Ocular / Ear Drainage',
            clinicalNote: 'Drains eyelids, conjunctiva, pinna, external ear canal (ophthalmic HZV, cat-scratch, BCC/SCC).',
          },
          {
            id: 'posterior-cervical',
            label: 'Posterior Cervical Chain',
            role: 'Ominous Differential Zone',
            clinicalNote: 'Located behind SCM & anterior to trapezius; drains scalp/neck and warrants vigilance for mononucleosis, TB, or Hodgkin lymphoma.',
          },
          {
            id: 'virchow',
            label: 'Left Supraclavicular (Virchow) Node',
            role: 'Thoracic Duct Sentinel',
            clinicalNote: 'Drains chest & abdomen via thoracic duct; enlargement in patients >40 yrs carries ~90% malignancy risk.',
          },
          {
            id: 'carotid',
            label: 'Carotid Bulb (Non-Node Mimic)',
            role: 'Pulsatile Arterial Landmark',
            clinicalNote: 'Can mimic an upper jugular lymph node — distinguished by palpable arterial pulsation and fixed vascular location.',
          },
        ],
        clickableMeshes,
        update: (elapsed, _dt, cur) => {
          const rad = THREE.MathUtils.degToRad(cur.intensity);
          headPivot.rotation.y = rad;

          // Contralateral SCM activates
          const rightActive = cur.intensity < -5;
          const leftActive = cur.intensity > 5;
          scmMatR.color.setHex(rightActive ? 0xd9383a : 0xa33238);
          scmMatL.color.setHex(leftActive ? 0xd9383a : 0xa33238);

          // Pulsatile carotid + node highlighting
          const pulse = cur.animateFlow ? 1 + Math.sin(elapsed * 4.5) * 0.08 : 1;
          carotid.scale.set(pulse, 1, pulse);

          nodeMeshes.forEach((m, idx) => {
            const pid = String(m.userData.partId);
            const focusMatch =
              cur.mode === 'all' ||
              (cur.mode === 'submental-submand' && (pid === 'submental' || pid === 'submandibular')) ||
              (cur.mode === 'anterior-posterior' && (pid === 'anterior-cervical' || pid === 'posterior-cervical')) ||
              (cur.mode === 'virchow' && pid === 'virchow');
            const wave = cur.animateFlow ? Math.sin(elapsed * 2.5 + idx) * 0.08 : 0;
            m.scale.setScalar((focusMatch ? 1.25 : 0.72) + wave);
          });
        },
        statusReadout: (cur) => {
          const turnStr =
            cur.intensity < -5
              ? `Head turned LEFT (${Math.abs(cur.intensity)}°) → RIGHT SCM tense for palpation.`
              : cur.intensity > 5
                ? `Head turned RIGHT (${cur.intensity}°) → LEFT SCM tense for palpation.`
                : 'Neutral head position; turn contralaterally to expose deep cervical chains.';
          return `${turnStr} Active filter: ${cur.mode}.`;
        },
      };
    },
  },
  {
    id: 'lec3-3d-node-morph',
    title: '3D Lymph Node Consistency & Pathology Morph Lab',
    subtitle: 'Compare Normal (<1 cm) vs Reactive Infectious vs Fluctuant Abscess vs Rubbery Lymphoma vs Matted Hard Malignancy',
    objectiveTag: 'Palpation Characteristics',
    interactionHint: 'Tap node cluster or capsule · Adjust palpation pressure to test mobility & firmness',
    modeLabel: 'Node Pathology State',
    modes: [
      { value: 'normal', label: 'Normal (<1 cm, Soft)' },
      { value: 'infectious', label: 'Reactive Infectious (Tender)' },
      { value: 'abscess', label: 'Necrotic Abscess (Fluctuant)' },
      { value: 'lymphoma', label: 'Lymphoma (Rubbery)' },
      { value: 'metastatic', label: 'Malignancy (Matted/Fixed)' },
    ],
    defaultMode: 'infectious',
    intensityLabel: 'Fingertip Palpation Pressure',
    intensityMin: 0,
    intensityMax: 100,
    intensityUnit: '%',
    defaultIntensity: 35,
    supportsCutaway: true,
    cutawayLabel: 'Slice Capsule Interior',
    supportsAnimation: true,
    animationLabel: 'Gentle Palpation Sweep',
    nonWebglSummary:
      'Normal nodes are <1 cm (size of distal pinky phalanx), soft, discrete, mobile, and non-tender. Infectious nodes are enlarged, warm, tender, or fluctuant when necrotic; lymphoma feels rubbery; metastatic nodes are firm/hard, non-tender, matted, and fixed.',
    buildScene: (root) => {
      const pal = createDentalPalette();
      const clickableMeshes: THREE.Object3D[] = [];

      // Fingertip Pad Simulator (2 pads)
      const fingerGroup = new THREE.Group();
      const pad1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.55, 8, 14), pal.skinLight);
      pad1.rotation.z = Math.PI / 2;
      pad1.position.set(-0.22, 1.05, 0);
      const pad2 = pad1.clone();
      pad2.position.set(0.22, 1.05, 0.28);
      fingerGroup.add(pad1, pad2);
      tagMesh(fingerGroup, 'palpation-pads', clickableMeshes);
      root.add(fingerGroup);

      // Node Cluster (3 nodes — discrete when mobile, fused when matted)
      const mainMat = pal.lymphHealthy.clone();
      const mainNode = new THREE.Mesh(new THREE.SphereGeometry(0.45, 24, 20), mainMat);
      tagMesh(mainNode, 'primary-node', clickableMeshes);
      root.add(mainNode);

      const satA = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 16), mainMat);
      satA.position.set(-0.62, -0.1, -0.2);
      const satB = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 16), mainMat);
      satB.position.set(0.62, -0.15, 0.15);
      tagMesh(satA, 'satellite-nodes', clickableMeshes);
      tagMesh(satB, 'satellite-nodes', clickableMeshes);
      root.add(satA, satB);

      // Pus / Necrotic Core (visible on cutaway in abscess)
      const pusCore = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 14), pal.ulcerFibrin);
      tagMesh(pusCore, 'core', clickableMeshes);
      root.add(pusCore);

      // Fascia Fixation Anchors (visible in metastatic fixed node)
      const tetherGroup = new THREE.Group();
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        const tether = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.9, 8), pal.bone);
        tether.position.set(Math.cos(angle) * 0.45, -0.35, Math.sin(angle) * 0.45);
        tether.rotation.z = Math.cos(angle) * 0.4;
        tetherGroup.add(tether);
      }
      tagMesh(tetherGroup, 'fixation', clickableMeshes);
      root.add(tetherGroup);

      return {
        parts: [
          {
            id: 'palpation-pads',
            label: 'Fingertip Pads (Circular Sweep)',
            role: 'Palpation Technique',
            clinicalNote: 'Use the flat/pads of fingertips (never sharp tips) in gentle circular motion bilaterally.',
          },
          {
            id: 'primary-node',
            label: 'Dominant Lymph Node',
            role: 'Size, Consistency & Tenderness',
            clinicalNote: 'Normal <1 cm; Soft = insignificant; Rubbery = lymphoma; Fluctuant = abscess; Stony hard = malignancy/granulomatous.',
          },
          {
            id: 'satellite-nodes',
            label: 'Adjacent Nodes (Discrete vs Matted)',
            role: 'Architecture Assessment',
            clinicalNote: 'Discrete nodes roll independently under fingers; matted nodes fuse into a coalescent mass (TB or malignancy).',
          },
          {
            id: 'fixation',
            label: 'Deep Tissue Fixation Bands',
            role: 'Mobility Test',
            clinicalNote: 'Fixed immobility indicates capsular invasion into adjacent fascia/skin, raising strong suspicion for malignancy.',
          },
        ],
        clickableMeshes,
        update: (elapsed, _dt, cur) => {
          const press = cur.intensity / 100;
          const sweepX = cur.animateFlow ? Math.sin(elapsed * 2.1) * 0.2 : 0;
          fingerGroup.position.set(sweepX, -press * 0.35, 0);

          let baseScale = 0.6;
          let squish = 0.35;
          let mobility = 0.28;
          tetherGroup.visible = false;
          pusCore.visible = false;

          if (cur.mode === 'normal') {
            mainMat.color.setHex(0x4ca37e);
            baseScale = 0.52;
            squish = 0.38;
            mobility = 0.32;
            satA.position.set(-0.75, -0.1, -0.2);
            satB.position.set(0.75, -0.15, 0.15);
          } else if (cur.mode === 'infectious') {
            mainMat.color.setHex(0xd96830);
            baseScale = 1.05;
            squish = 0.26;
            mobility = 0.25;
            satA.position.set(-0.8, -0.1, -0.2);
            satB.position.set(0.8, -0.15, 0.15);
          } else if (cur.mode === 'abscess') {
            mainMat.color.setHex(0xe09f2d);
            baseScale = 1.18;
            squish = 0.44;
            mobility = 0.18;
            pusCore.visible = cur.cutaway;
          } else if (cur.mode === 'lymphoma') {
            mainMat.color.setHex(0x8e44ad);
            baseScale = 1.25;
            squish = 0.16;
            mobility = 0.22;
            satA.position.set(-0.62, -0.05, -0.15);
            satB.position.set(0.62, -0.08, 0.12);
          } else {
            mainMat.color.setHex(0x78283e);
            baseScale = 1.32;
            squish = 0.04; // stony hard!
            mobility = 0.01; // fixed!
            tetherGroup.visible = true;
            satA.position.set(-0.34, -0.04, -0.08); // matted together
            satB.position.set(0.34, -0.06, 0.08);
          }

          const flattenY = baseScale * (1 - press * squish);
          const bulgeXZ = baseScale * (1 + press * squish * 0.45);
          mainNode.scale.set(bulgeXZ, flattenY, cur.cutaway ? bulgeXZ * 0.55 : bulgeXZ);
          mainNode.position.x = sweepX * mobility;
        },
        statusReadout: (cur) => {
          const notes: Record<string, string> = {
            normal: 'Normal Node (<1 cm): Soft, discrete, freely mobile, non-tender.',
            infectious: 'Acute Lymphadenitis: Enlarged, warm, tender, and mobile under circular palpation.',
            abscess: 'Suppurative Fluctuant Node: Soft fluid wave with central necrosis (toggle Slice Interior to inspect).',
            lymphoma: 'Lymphoma Pattern: Firm-rubbery elasticity, typically non-tender and bilateral/persistent.',
            metastatic: 'Malignant Metastatic Mass: Stony hard, non-tender, matted satellites, and fixed to deep tissues.',
          };
          return notes[cur.mode] ?? '';
        },
      };
    },
  },
];
