import * as THREE from 'three';
import type { ThreeSandboxConfig } from '../../../types/lecture';
import { createDentalPalette, tagMesh } from '../dentalMaterials';

export const LEC9_SCENES: [ThreeSandboxConfig, ThreeSandboxConfig] = [
  {
    id: 'lec9-3d-ganglion',
    title: '3D Trigeminal (V1/V2/V3) & Geniculate Ganglion Reactivation',
    subtitle: 'Trace HSV-1 trigeminal latency vs VZV unilateral dermatomal crops (stopping at palatal midline) & Ramsay Hunt CN VII',
    objectiveTag: 'Viral Latency & Dermatomes',
    interactionHint: 'Orbit cranial nerve branches · Switch virus/branch to trace axonal reactivation & midline boundary',
    modeLabel: 'Reactivation Pathway',
    modes: [
      { value: 'hsv-v3', label: 'HSV-1 (Lip RHL / Keratinized RIH)' },
      { value: 'vzv-v1', label: 'VZV V1 (Ophthalmic / Eye Risk)' },
      { value: 'vzv-v2', label: 'VZV V2 (Unilateral Palate Midline)' },
      { value: 'ramsay-hunt', label: 'Ramsay Hunt (CN VII Geniculate)' },
    ],
    defaultMode: 'vzv-v2',
    intensityLabel: 'Viral Reactivation Pulse',
    intensityMin: 10,
    intensityMax: 100,
    intensityUnit: '%',
    defaultIntensity: 85,
    supportsCutaway: false,
    supportsAnimation: true,
    animationLabel: 'Animate Axonal Spread',
    nonWebglSummary:
      'HSV establishes latency in the trigeminal ganglion (plus extra-neuronal epithelial latency). VZV reactivates unilaterally along dermatomes — V1 risks ophthalmic keratitis/blindness, V2 produces palatal ulcers stopping sharply at midline, and geniculate ganglion VZV causes Ramsay Hunt syndrome.',
    buildScene: (root) => {
      const pal = createDentalPalette();
      const clickableMeshes: THREE.Object3D[] = [];

      // Translucent Facial Profile & Palate Base
      const headShell = new THREE.Mesh(
        new THREE.SphereGeometry(1.05, 24, 18),
        new THREE.MeshPhysicalMaterial({ color: 0xe5be9e, transparent: true, opacity: 0.24, roughness: 0.6 }),
      );
      headShell.scale.set(0.86, 1.08, 0.96);
      root.add(headShell);

      // Trigeminal Ganglion (Meckel's cave)
      const trigemGanglion = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 14), pal.nerveGold);
      trigemGanglion.position.set(0.38, 0.15, -0.25);
      tagMesh(trigemGanglion, 'trigeminal', clickableMeshes);
      root.add(trigemGanglion);

      // Geniculate Ganglion (CN VII)
      const genicGanglion = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 14), pal.brandBlue);
      genicGanglion.position.set(0.58, 0.05, -0.52);
      tagMesh(genicGanglion, 'geniculate', clickableMeshes);
      root.add(genicGanglion);

      // V1 Ophthalmic Branch
      const v1Curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.38, 0.15, -0.25),
        new THREE.Vector3(0.34, 0.36, 0.35),
        new THREE.Vector3(0.28, 0.42, 0.88),
      ]);
      const v1Branch = new THREE.Mesh(new THREE.TubeGeometry(v1Curve, 20, 0.035, 8, false), pal.nerveGold);
      tagMesh(v1Branch, 'v1', clickableMeshes);

      // V2 Maxillary / Unilateral Palate Branch
      const v2Curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.38, 0.15, -0.25),
        new THREE.Vector3(0.34, -0.05, 0.32),
        new THREE.Vector3(0.22, -0.14, 0.84),
      ]);
      const v2Branch = new THREE.Mesh(new THREE.TubeGeometry(v2Curve, 20, 0.035, 8, false), pal.nerveGold);
      tagMesh(v2Branch, 'v2', clickableMeshes);

      // V3 Mandibular / Lower Lip Branch
      const v3Curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.38, 0.15, -0.25),
        new THREE.Vector3(0.45, -0.35, 0.25),
        new THREE.Vector3(0.2, -0.48, 0.86),
      ]);
      const v3Branch = new THREE.Mesh(new THREE.TubeGeometry(v3Curve, 20, 0.035, 8, false), pal.nerveGold);
      tagMesh(v3Branch, 'v3', clickableMeshes);

      root.add(v1Branch, v2Branch, v3Branch);

      // Unilateral Palate/Skin Vesicle Crops + Travelling Virion Packet
      const cropGroup = new THREE.Group();
      for (let i = 0; i < 6; i++) {
        const v = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), pal.erythemaRed);
        v.position.set(0.12 + (i % 3) * 0.12, -0.14, 0.55 + Math.floor(i / 3) * 0.16);
        cropGroup.add(v);
      }
      tagMesh(cropGroup, 'crops', clickableMeshes);
      root.add(cropGroup);

      const virion = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), pal.brandGold);
      root.add(virion);

      return {
        parts: [
          {
            id: 'trigeminal',
            label: 'Trigeminal Ganglion (HSV / VZV Latency)',
            role: 'Neural Reservoir',
            clinicalNote: 'HSV & VZV travel retrogradely along sensory axons to lie dormant; UV, stress, fever, or trauma trigger anterograde reactivation.',
          },
          {
            id: 'v1',
            label: 'V1 Ophthalmic Division',
            role: 'Herpes Zoster Ophthalmicus',
            clinicalNote: 'Tip-of-nose/periorbital vesicles warn of nasociliary nerve involvement risking corneal keratitis and blindness — urgent ophthalmology referral.',
          },
          {
            id: 'v2',
            label: 'V2 Maxillary / Unilateral Palate',
            role: 'Sharp Midline Respect',
            clinicalNote: 'VZV crops along V2 produce clusters of palatal/gingival vesicles and ulcers that STOP SHARPLY AT THE MIDLINE.',
          },
          {
            id: 'geniculate',
            label: 'Geniculate Ganglion (Ramsay Hunt Syndrome)',
            role: 'CN VII Facial + Ear + Taste',
            clinicalNote: 'VZV reactivation produces ipsilateral Bell’s palsy, external ear/auditory canal vesicles, and loss of taste on anterior 2/3 tongue.',
          },
        ],
        clickableMeshes,
        update: (elapsed, _dt, cur) => {
          const t = cur.animateFlow ? (elapsed * 0.45) % 1 : cur.intensity / 100;
          let activeCurve = v2Curve;
          if (cur.mode === 'vzv-v1') activeCurve = v1Curve;
          if (cur.mode === 'hsv-v3') activeCurve = v3Curve;

          const pt = activeCurve.getPoint(t);
          virion.position.copy(pt);
          virion.visible = cur.mode !== 'ramsay-hunt';

          // Position unilateral crops by mode
          cropGroup.children.forEach((c, idx) => {
            if (cur.mode === 'vzv-v1') {
              c.position.set(0.18 + (idx % 3) * 0.11, 0.34 + Math.floor(idx / 3) * 0.12, 0.85);
            } else if (cur.mode === 'vzv-v2') {
              c.position.set(0.12 + (idx % 3) * 0.11, -0.14, 0.58 + Math.floor(idx / 3) * 0.16);
            } else if (cur.mode === 'hsv-v3') {
              c.position.set(0.14 + (idx % 3) * 0.08, -0.45, 0.86);
            } else {
              c.position.set(0.84, 0.06 + (idx % 3) * 0.08, -0.12 + Math.floor(idx / 3) * 0.1);
            }
          });
        },
        statusReadout: (cur) => {
          if (cur.mode === 'hsv-v3') return 'HSV-1 Reactivation: Travels from Trigeminal Ganglion to lip vermilion (RHL) or keratinized palate/gingiva (RIH).';
          if (cur.mode === 'vzv-v1') return 'VZV V1 Ophthalmic Zoster: Unilateral forehead/eyelid/nose lesions — immediate eye evaluation for keratitis.';
          if (cur.mode === 'vzv-v2') return 'VZV V2 Maxillary Zoster: Clustered unilateral palatal vesicles/ulcers stopping strictly at the midline.';
          return 'Ramsay Hunt Syndrome (CN VII Geniculate): Ipsilateral facial paralysis + auricular vesicles + ant. 2/3 taste loss.';
        },
      };
    },
  },
  {
    id: 'lec9-3d-vesicle-ulcer',
    title: '3D Vesicle-to-Ulcer Rupture & Satellite Evolution',
    subtitle: 'Animate thin oral blister formation (<1 cm Vesicle / >1 cm Bulla), fragile roof rupture into Erosion, Fibrin Ulcer & Immunocompromised Satellites',
    objectiveTag: 'Blister Rupture Dynamics',
    interactionHint: 'Slide timeline from intact vesicle to ulceration · Toggle Cross-Section to see fibrin clot & epithelial defect',
    modeLabel: 'Host & Lesion Stage',
    modes: [
      { value: 'vesicle', label: 'Intact Serous Vesicle (<1 cm)' },
      { value: 'bulla', label: 'Fragile Bulla (>1 cm)' },
      { value: 'rupture', label: 'Ruptured Erosion → Fibrin Ulcer' },
      { value: 'immunocompromised', label: 'Immunocompromised + Satellites' },
    ],
    defaultMode: 'rupture',
    intensityLabel: 'Masticatory Trauma / Rupture Stage',
    intensityMin: 0,
    intensityMax: 100,
    intensityUnit: '%',
    defaultIntensity: 65,
    supportsCutaway: true,
    cutawayLabel: 'Cutaway Mucosa Wall',
    supportsAnimation: false,
    nonWebglSummary:
      'Intraoral vesicles (<1 cm) and bullae (>1 cm) rupture rapidly from mastication and moisture, exposing red erosions or yellow-white fibrin-covered ulcers. Immunocompromised HSV produces large deep necrotic ulcers surrounded by 1–2 mm satellite vesicles.',
    buildScene: (root) => {
      const pal = createDentalPalette();
      const clickableMeshes: THREE.Object3D[] = [];

      const mucosa = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.5, 2.0), pal.mucosa);
      mucosa.position.y = 0.05;
      tagMesh(mucosa, 'mucosa', clickableMeshes);
      root.add(mucosa);

      const blister = new THREE.Mesh(new THREE.SphereGeometry(0.46, 22, 18), pal.salivaClear);
      blister.position.y = 0.35;
      tagMesh(blister, 'blister', clickableMeshes);
      root.add(blister);

      const ulcerBase = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.42, 0.25, 24), pal.erythemaRed);
      ulcerBase.position.y = 0.22;
      tagMesh(ulcerBase, 'ulcer', clickableMeshes);
      root.add(ulcerBase);

      const fibrinClot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.08, 22), pal.ulcerFibrin);
      fibrinClot.position.y = 0.31;
      tagMesh(fibrinClot, 'fibrin', clickableMeshes);
      root.add(fibrinClot);

      // Immunocompromised 1-2 mm Satellite Vesicles
      const satGroup = new THREE.Group();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const sat = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), pal.salivaClear);
        sat.position.set(Math.cos(a) * 0.85, 0.33, Math.sin(a) * 0.72);
        satGroup.add(sat);
      }
      tagMesh(satGroup, 'satellites', clickableMeshes);
      root.add(satGroup);

      return {
        parts: [
          {
            id: 'blister',
            label: 'Serous Vesicle (<1 cm) / Bulla (>1 cm)',
            role: 'Transient Intact Phase',
            clinicalNote: 'Because oral mucosa lacks thick keratin and endures chewing, blisters rupture quickly into ulcers.',
          },
          {
            id: 'ulcer',
            label: 'Erythematous Halo & Epithelial Defect',
            role: 'Complete Epithelial Breach',
            clinicalNote: 'Rupture leaves a tender depressed defect bordered by an inflammatory red halo.',
          },
          {
            id: 'fibrin',
            label: 'Yellow-White Fibrin Clot',
            role: 'Classic Oral Ulcer Surface',
            clinicalNote: 'Oral ulcers rapidly accumulate a yellow-white fibrin pseudomembrane (unlike dry skin crusts).',
          },
          {
            id: 'satellites',
            label: '1–2 mm Satellite Vesicles',
            role: 'Immunocompromised HSV Clue',
            clinicalNote: 'Seen in ~70% HSCT reactivation or AIDS: deep central necrosis ringed by small peripheral vesicles on any oral site.',
          },
        ],
        clickableMeshes,
        update: (_elapsed, _dt, cur) => {
          const p = cur.intensity / 100;
          blister.visible = cur.mode === 'vesicle' || cur.mode === 'bulla' || (cur.mode === 'rupture' && p < 0.35);
          ulcerBase.visible = cur.mode === 'rupture' || cur.mode === 'immunocompromised';
          fibrinClot.visible = (cur.mode === 'rupture' && p >= 0.45) || cur.mode === 'immunocompromised';
          satGroup.visible = cur.mode === 'immunocompromised';

          if (cur.mode === 'bulla') {
            blister.scale.set(1.55, 0.9, 1.55);
          } else if (cur.mode === 'vesicle') {
            blister.scale.set(0.75, 0.75, 0.75);
          } else if (cur.mode === 'rupture') {
            blister.scale.set(1.0, Math.max(0.2, 1 - p * 2), 1.0);
            fibrinClot.scale.setScalar(0.5 + p * 0.6);
          } else {
            ulcerBase.scale.set(1.35, 1.4, 1.35);
            fibrinClot.scale.set(1.25, 1, 1.25);
          }

          mucosa.scale.z = cur.cutaway ? 0.55 : 1;
        },
        statusReadout: (cur) => {
          if (cur.mode === 'vesicle') return 'Vesicle (<1 cm): Circumscribed serum-filled intraepithelial elevation prior to mastication.';
          if (cur.mode === 'bulla') return 'Bulla (>1 cm): Large fragile mucosal blister prone to rapid collapse.';
          if (cur.mode === 'rupture') {
            return cur.intensity < 45
              ? 'Early Rupture → Red Erosion: Roof sloughing without mature fibrin base.'
              : 'Established Oral Ulcer: Complete epithelial defect lined by yellow-white fibrin clot.';
          }
          return 'Immunocompromised HSV Pattern: Large deep necrotic ulcer ringed by 1–2 mm satellite vesicles on keratinized or non-keratinized sites.';
        },
      };
    },
  },
];

export const LEC10_SCENES: [ThreeSandboxConfig, ThreeSandboxConfig] = [
  {
    id: 'lec10-3d-nug-noma',
    title: '3D NUG → NUP → Noma Interdental & Bone Necrosis Lab',
    subtitle: 'Progress from healthy scalloped gingiva to punched-out necrotic NUG papillae, AIDS NUP osteonecrosis & cone-shaped Noma perforation',
    objectiveTag: 'Necrotizing Periodontal Disease',
    interactionHint: 'Orbit interdental papillae & alveolar crest · Slide severity from NUG to NUP osteonecrosis & Noma',
    modeLabel: 'Disease Stage',
    modes: [
      { value: 'healthy', label: 'Healthy Scalloped Gingiva' },
      { value: 'nug', label: 'NUG (Punched-Out Papillae)' },
      { value: 'nup', label: 'NUP (CD4 <200 Osteonecrosis)' },
      { value: 'noma', label: 'Noma (Cone Perforation)' },
    ],
    defaultMode: 'nug',
    intensityLabel: 'Necrotic Progression',
    intensityMin: 0,
    intensityMax: 100,
    intensityUnit: '%',
    defaultIntensity: 70,
    supportsCutaway: true,
    cutawayLabel: 'Expose Alveolar Bone',
    supportsAnimation: false,
    nonWebglSummary:
      'Reclassified in 2017 as Necrotizing Periodontal Disease: NUG causes punched-out necrotic interdental papillae with malodor and spontaneous bleeding; NUP (AIDS CD4 <200) progresses to alveolar bone loss/osteonecrosis; malnourished F. necrophorum progression causes Noma (cone-shaped facial perforation, 70–90% untreated mortality).',
    buildScene: (root) => {
      const pal = createDentalPalette();
      const clickableMeshes: THREE.Object3D[] = [];

      // Alveolar Bone Crest
      const boneMat = pal.bone.clone();
      const bone = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.72, 0.75), boneMat);
      bone.position.y = -0.58;
      tagMesh(bone, 'alveolar-bone', clickableMeshes);
      root.add(bone);

      // 4 Anterior Teeth
      for (let i = 0; i < 4; i++) {
        const crown = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.65, 0.28), pal.enamel);
        crown.position.set(-0.78 + i * 0.52, 0.22, 0);
        tagMesh(crown, 'teeth', clickableMeshes);
        root.add(crown);
      }

      // Interdental Gingival Papillae
      const gingivaMat = pal.mucosa.clone();
      const papillae: THREE.Mesh[] = [];
      for (let i = 0; i < 3; i++) {
        const pap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.45, 12), gingivaMat);
        pap.position.set(-0.52 + i * 0.52, -0.04, 0.14);
        tagMesh(pap, 'papillae', clickableMeshes);
        root.add(pap);
        papillae.push(pap);
      }

      // Necrotic Pseudomembrane Craters
      const sloughGroup = new THREE.Group();
      for (let i = 0; i < 3; i++) {
        const slough = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.08, 14), pal.ulcerFibrin);
        slough.position.set(-0.52 + i * 0.52, -0.14, 0.16);
        sloughGroup.add(slough);
      }
      tagMesh(sloughGroup, 'slough', clickableMeshes);
      root.add(sloughGroup);

      // Noma Cone-Shaped Soft Tissue Defect (wide base intraoral, narrow tip skin)
      const nomaCone = new THREE.Mesh(
        new THREE.ConeGeometry(0.65, 1.05, 18),
        new THREE.MeshStandardMaterial({ color: 0x3a2024, roughness: 0.85 }),
      );
      nomaCone.rotation.x = Math.PI / 2;
      nomaCone.position.set(0, -0.12, 0.58);
      tagMesh(nomaCone, 'noma-cone', clickableMeshes);
      root.add(nomaCone);

      return {
        parts: [
          {
            id: 'papillae',
            label: 'Interdental Gingival Papillae',
            role: 'Punched-Out Crater Zone',
            clinicalNote: 'Treponema, Prevotella intermedia & Fusobacterium nucleatum erode interdental tips into bleeding craters covered by gray-yellow slough.',
          },
          {
            id: 'alveolar-bone',
            label: 'Alveolar Bone Crest (NUP Sequester)',
            role: 'CD4 <200 Osteonecrosis',
            clinicalNote: 'NUP (~6% in AIDS with CD4 <200) destroys periodontal attachment and exposes necrotic bone sequestra.',
          },
          {
            id: 'noma-cone',
            label: 'Noma Cone-Shaped Perforation',
            role: 'Fusobacterium necrophorum Toxin',
            clinicalNote: 'In severely malnourished hosts, dermonecrotic toxin creates a cone-shaped gangrenous defect (wide base intraoral, apex through skin); 70–90% untreated mortality.',
          },
        ],
        clickableMeshes,
        update: (_elapsed, _dt, cur) => {
          const p = cur.intensity / 100;
          sloughGroup.visible = cur.mode !== 'healthy';
          nomaCone.visible = cur.mode === 'noma';

          if (cur.mode === 'healthy') {
            gingivaMat.color.setHex(0xd9737d);
            boneMat.color.setHex(0xe6decb);
            bone.position.y = -0.58;
            papillae.forEach((m) => m.scale.set(1, 1, 1));
          } else if (cur.mode === 'nug') {
            gingivaMat.color.setHex(0xb82030);
            boneMat.color.setHex(0xe6decb);
            bone.position.y = -0.58;
            papillae.forEach((m) => m.scale.set(1, Math.max(0.25, 1 - p * 0.72), 1));
          } else if (cur.mode === 'nup') {
            gingivaMat.color.setHex(0x9e1b28);
            boneMat.color.setHex(0xb8aa8e);
            bone.position.y = -0.58 - p * 0.32;
            papillae.forEach((m) => m.scale.set(1, 0.22, 1));
          } else {
            gingivaMat.color.setHex(0x6b2028);
            boneMat.color.setHex(0x9e8f75);
            bone.position.y = -0.88;
            nomaCone.scale.setScalar(0.65 + p * 0.55);
          }

          bone.scale.z = cur.cutaway ? 0.55 : 1;
        },
        statusReadout: (cur) => {
          if (cur.mode === 'healthy') return 'Healthy Gingiva: Knife-edge scalloped interdental papillae & intact alveolar bone crest.';
          if (cur.mode === 'nug') return 'NUG: Punched-out necrotic interdental papillae, spontaneous bleeding, metallic taste & severe malodor.';
          if (cur.mode === 'nup') return 'NUP (AIDS CD4 <200): Deep cratering with periodontal attachment loss & exposed bone osteonecrosis.';
          return 'Noma (Cancrum Oris): Cone-shaped gangrenous perforation (wide base intraorally, apex at cheek skin).';
        },
      };
    },
  },
  {
    id: 'lec10-3d-sjs-ten',
    title: '3D Mucocutaneous BSA Severity Visualizer (EM vs SJS vs TEN)',
    subtitle: 'Compare target lesions (<10% EM) vs SJS (<10% BSA drug necrosis) vs Overlap (10–30%) vs TEN (>30% BSA, 25–35% mortality)',
    objectiveTag: 'Hypersensitivity BSA Spectrum',
    interactionHint: 'Orbit torso + hemorrhagic lip model · Slide BSA % to cross SJS / Overlap / TEN boundaries',
    modeLabel: 'Hypersensitivity Syndrome',
    modes: [
      { value: 'em', label: 'Erythema Multiforme (Target)' },
      { value: 'sjs', label: 'SJS (<10% BSA)' },
      { value: 'overlap', label: 'SJS–TEN Overlap (10–30%)' },
      { value: 'ten', label: 'TEN (>30% BSA)' },
    ],
    defaultMode: 'sjs',
    intensityLabel: 'Epidermal Detachment BSA',
    intensityMin: 2,
    intensityMax: 55,
    intensityUnit: '% BSA',
    defaultIntensity: 8,
    supportsCutaway: false,
    supportsAnimation: false,
    nonWebglSummary:
      'EM is predominantly HSV-triggered (65–70%) with extremity target/iris lesions and hemorrhagic crusted lips. SJS/TEN are distinct medication-triggered epidermal necrosis syndromes stratified by BSA detachment: SJS <10% (1–5% mortality), Overlap 10–30%, and TEN >30% (25–35% mortality).',
    buildScene: (root) => {
      const pal = createDentalPalette();
      const clickableMeshes: THREE.Object3D[] = [];

      // Stylized Torso & Head Model for BSA Visualization
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.56, 1.65, 22), pal.skinLight);
      torso.scale.set(1.25, 1, 0.72);
      torso.position.y = -0.35;
      tagMesh(torso, 'torso-bsa', clickableMeshes);
      root.add(torso);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.48, 22, 18), pal.skinLight);
      head.position.y = 0.9;
      tagMesh(head, 'lips-mucosa', clickableMeshes);
      root.add(head);

      // Hemorrhagic Crusted Lips on Head
      const lips = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.12), pal.erythemaRed);
      lips.position.set(0, 0.72, 0.44);
      tagMesh(lips, 'lips-mucosa', clickableMeshes);
      root.add(lips);

      // Extremity Target / Iris Rings (EM)
      const targetGroup = new THREE.Group();
      for (let i = 0; i < 4; i++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 10, 20), pal.erythemaRed);
        ring.position.set(i < 2 ? -0.82 : 0.82, -0.3 + (i % 2) * 0.45, 0.35);
        targetGroup.add(ring);
      }
      tagMesh(targetGroup, 'target-lesions', clickableMeshes);
      root.add(targetGroup);

      // Epidermal Detachment / Necrotic Sheets on Chest
      const bsaPatches: THREE.Mesh[] = [];
      const bsaMat = new THREE.MeshPhysicalMaterial({ color: 0xa61c2b, roughness: 0.25, clearcoat: 0.7 });
      for (let i = 0; i < 12; i++) {
        const patch = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), bsaMat);
        patch.scale.set(1.2, 0.9, 0.35);
        patch.position.set(-0.42 + (i % 3) * 0.42, 0.18 - Math.floor(i / 3) * 0.35, 0.45);
        tagMesh(patch, 'torso-bsa', clickableMeshes);
        root.add(patch);
        bsaPatches.push(patch);
      }

      return {
        parts: [
          {
            id: 'lips-mucosa',
            label: 'Hemorrhagic Crusted Lips & Oral Mucosa',
            role: 'Shared Mucocutaneous Burden',
            clinicalNote: 'Hemorrhagic crusting of vermilion lips (36% in EM) plus severe oral/ocular/genital sloughing demands hydration, pain control & eye care.',
          },
          {
            id: 'target-lesions',
            label: 'Concentric Target / Iris Lesions (EM)',
            role: 'Extremity → Centripetal Spread',
            clinicalNote: 'Pathognomonic targetoid skin lesions in EM (65–70% recurrent cases follow HSV reactivation 1–3 weeks earlier).',
          },
          {
            id: 'torso-bsa',
            label: 'Chest / Trunk Epidermal Detachment (% BSA)',
            role: 'SJS vs Overlap vs TEN Classifier',
            clinicalNote: 'SJS <10% BSA (1–5% mortality); Overlap 10–30%; TEN >30% BSA (25–35% mortality) triggered by sulfonamides, allopurinol, oxicams, nevirapine, anticonvulsants.',
          },
        ],
        clickableMeshes,
        update: (_elapsed, _dt, cur) => {
          const bsa = cur.intensity;
          targetGroup.visible = cur.mode === 'em';
          const activePatches = cur.mode === 'em' ? 2 : Math.max(1, Math.min(12, Math.round((bsa / 50) * 12)));
          bsaPatches.forEach((p, idx) => {
            p.visible = idx < activePatches;
          });
          lips.scale.setScalar(cur.mode === 'ten' || bsa > 30 ? 1.35 : 1.0);
        },
        statusReadout: (cur) => {
          const bsa = cur.intensity;
          if (cur.mode === 'em') return `Erythema Multiforme (<10% BSA): Extremity target/iris lesions + hemorrhagic crusted lips (often HSV-triggered).`;
          if (bsa < 10) return `SJS (${bsa}% BSA < 10%): Drug-triggered epidermal necrosis; mortality ~1–5%.`;
          if (bsa <= 30) return `SJS–TEN Overlap (${bsa}% BSA, 10–30%): Widespread trunk atypical targets & mucosal detachment.`;
          return `TEN (${bsa}% BSA > 30%): Critical epidermal sloughing requiring ICU burn care; mortality ~25–35%.`;
        },
      };
    },
  },
];
