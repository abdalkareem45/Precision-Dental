import * as THREE from 'three';
import type { ThreeSandboxConfig } from '../../../types/lecture';
import { createDentalPalette, makeDentalTooth, tagMesh } from '../dentalMaterials';

export const LEC4_SCENES: [ThreeSandboxConfig, ThreeSandboxConfig] = [
  {
    id: 'lec4-3d-derm',
    title: '3D Dermatologic Primary & Secondary Lesion Cross-Section',
    subtitle: 'Compare Macule, Papule, Plaque, Nodule, Vesicle, Bulla, Pustule, Erosion, Ulcer & Wheal across epidermal/dermal planes',
    objectiveTag: 'Dermatology Terminology',
    interactionHint: 'Orbit cut-away skin block · Adjust lesion diameter slider around 5–10 mm threshold',
    modeLabel: 'Lesion Type',
    modes: [
      { value: 'macule-patch', label: 'Macule / Patch (Flat)' },
      { value: 'papule-plaque', label: 'Papule / Plaque (Solid Raised)' },
      { value: 'nodule-tumor', label: 'Nodule / Tumor (Deep)' },
      { value: 'vesicle-bulla', label: 'Vesicle / Bulla (Serous Fluid)' },
      { value: 'pustule', label: 'Pustule (Purulent)' },
      { value: 'erosion-ulcer', label: 'Erosion vs Ulcer (Loss)' },
    ],
    defaultMode: 'vesicle-bulla',
    intensityLabel: 'Lesion Diameter',
    intensityMin: 2,
    intensityMax: 20,
    intensityUnit: ' mm',
    defaultIntensity: 6,
    supportsCutaway: true,
    cutawayLabel: 'Reveal Dermal Cross-Section',
    supportsAnimation: false,
    nonWebglSummary:
      'Flat pigment changes are macules (<5/10 mm) or patches; solid raised elevations are papules or plaques; deep dermal masses are nodules/tumors; clear serous cavities are vesicles or bullae; erosions lose incomplete epidermis whereas ulcers breach into dermis/subcutis.',
    buildScene: (root) => {
      const pal = createDentalPalette();
      const clickableMeshes: THREE.Object3D[] = [];

      const epi = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.25, 2.0), pal.skinLight);
      epi.position.y = 0.42;
      tagMesh(epi, 'epidermis', clickableMeshes);
      root.add(epi);

      const dermis = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.65, 2.0), pal.mucosa);
      dermis.position.y = -0.05;
      tagMesh(dermis, 'dermis', clickableMeshes);
      root.add(dermis);

      const subcutis = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.45, 2.0), pal.ulcerFibrin);
      subcutis.position.y = -0.62;
      tagMesh(subcutis, 'subcutis', clickableMeshes);
      root.add(subcutis);

      // Lesion Geometry Set
      const flatPigment = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.04, 24), pal.skinPigment);
      flatPigment.position.y = 0.55;
      tagMesh(flatPigment, 'lesion-body', clickableMeshes);
      root.add(flatPigment);

      const solidDome = new THREE.Mesh(new THREE.SphereGeometry(0.45, 24, 18), pal.erythemaRed);
      solidDome.position.y = 0.52;
      tagMesh(solidDome, 'lesion-body', clickableMeshes);
      root.add(solidDome);

      const fluidBlister = new THREE.Mesh(new THREE.SphereGeometry(0.45, 24, 18), pal.salivaClear);
      fluidBlister.position.y = 0.56;
      tagMesh(fluidBlister, 'lesion-body', clickableMeshes);
      root.add(fluidBlister);

      const purulentCore = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 16), pal.ulcerFibrin);
      purulentCore.position.y = 0.55;
      tagMesh(purulentCore, 'lesion-body', clickableMeshes);
      root.add(purulentCore);

      const craterDefect = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.34, 0.42, 24), pal.erythemaRed);
      craterDefect.position.y = 0.34;
      tagMesh(craterDefect, 'lesion-body', clickableMeshes);
      root.add(craterDefect);

      return {
        parts: [
          {
            id: 'epidermis',
            label: 'Epidermis / Oral Epithelium',
            role: 'Superficial Barrier',
            clinicalNote: 'Erosion involves incomplete epidermal loss (moist, red, heals without scarring).',
          },
          {
            id: 'dermis',
            label: 'Dermis / Lamina Propria',
            role: 'Deep Connective Tissue',
            clinicalNote: 'Deep nodules/tumors palpate within dermis/subcutis; complete epithelial loss into dermis constitutes an Ulcer.',
          },
          {
            id: 'lesion-body',
            label: 'Active Dermatologic Lesion',
            role: 'Morphologic Classification',
            clinicalNote: 'Threshold diameter (5–10 mm / 1 cm) separates Macule→Patch, Papule→Plaque, Nodule→Tumor, and Vesicle→Bulla.',
          },
        ],
        clickableMeshes,
        update: (_elapsed, _dt, cur) => {
          const diam = 0.45 + (cur.intensity / 20) * 1.15;
          const isLarge = cur.intensity >= 10;

          flatPigment.visible = false;
          solidDome.visible = false;
          fluidBlister.visible = false;
          purulentCore.visible = false;
          craterDefect.visible = false;

          if (cur.mode === 'macule-patch') {
            flatPigment.visible = true;
            flatPigment.scale.set(diam, 1, diam);
          } else if (cur.mode === 'papule-plaque') {
            solidDome.visible = true;
            solidDome.scale.set(diam, isLarge ? 0.35 : 0.65, diam);
            solidDome.position.y = 0.52;
          } else if (cur.mode === 'nodule-tumor') {
            solidDome.visible = true;
            solidDome.scale.set(diam * 0.9, diam * 0.78, diam * 0.9);
            solidDome.position.y = 0.08;
          } else if (cur.mode === 'vesicle-bulla') {
            fluidBlister.visible = true;
            fluidBlister.scale.set(diam, 0.75, diam);
          } else if (cur.mode === 'pustule') {
            purulentCore.visible = true;
            purulentCore.scale.set(diam * 0.85, 0.68, diam * 0.85);
          } else {
            craterDefect.visible = true;
            craterDefect.scale.set(diam, isLarge ? 1.35 : 0.55, diam);
            craterDefect.position.y = isLarge ? 0.25 : 0.42;
          }

          epi.scale.z = cur.cutaway ? 0.5 : 1;
          dermis.scale.z = cur.cutaway ? 0.5 : 1;
          subcutis.scale.z = cur.cutaway ? 0.5 : 1;
        },
        statusReadout: (cur) => {
          const d = cur.intensity;
          if (cur.mode === 'macule-patch') return `${d < 10 ? 'Macule' : 'Patch'} (${d} mm): Flat, non-palpable color change.`;
          if (cur.mode === 'papule-plaque') return `${d < 10 ? 'Papule' : 'Plaque'} (${d} mm): Solid elevated lesion (${d >= 10 ? 'plateau-like surface' : 'circumscribed dome'}).`;
          if (cur.mode === 'nodule-tumor') return `${d <= 10 ? 'Nodule' : 'Tumor'} (${d} mm): Deep dermal/subcutaneous palpable mass.`;
          if (cur.mode === 'vesicle-bulla') return `${d < 10 ? 'Vesicle' : 'Bulla'} (${d} mm): Elevated cavity filled with clear serous fluid.`;
          if (cur.mode === 'pustule') return `Pustule (${d} mm): Circumscribed elevation filled with purulent exudate.`;
          return `${d < 10 ? 'Erosion (Superficial)' : 'Deep Ulcer'} (${d} mm): ${d < 10 ? 'Incomplete epidermal loss without deep scarring.' : 'Complete epithelial loss breaching into dermis/subcutis.'}`;
        },
      };
    },
  },
  {
    id: 'lec4-3d-thyroid-salivary',
    title: '3D Thyroid Deglutition & Major Salivary Gland Anatomy',
    subtitle: 'Trigger swallowing elevation of the thyroid gland and inspect Parotid (Stensen), Submandibular (Wharton) & Sublingual ducts',
    objectiveTag: 'Thyroid & Salivary Exam',
    interactionHint: 'Tap thyroid lobes, tracheal rings, parotid, masseter, or Wharton duct · Toggle Swallowing Motion',
    modeLabel: 'Examination Focus',
    modes: [
      { value: 'thyroid-mobile', label: 'Mobile Thyroid (Swallow)' },
      { value: 'thyroid-fixed', label: 'Fixed Thyroid Carcinoma' },
      { value: 'parotid', label: 'Parotid & Stensen Duct' },
      { value: 'submandibular', label: 'Submandibular & Wharton' },
    ],
    defaultMode: 'thyroid-mobile',
    intensityLabel: 'Swallow Phase / Gland Swelling',
    intensityMin: 0,
    intensityMax: 100,
    intensityUnit: '%',
    defaultIntensity: 45,
    supportsCutaway: false,
    supportsAnimation: true,
    animationLabel: 'Animate Deglutition',
    nonWebglSummary:
      'Normal thyroid and mobile nodules elevate with swallowing due to pretracheal fascia attachment; tracheal fixation prevents ascent. Parotid swelling obliterates the angle of the mandible and Stensen’s duct crosses anterior masseter; submandibular gland lies 2–3 cm anterior to SCM and empties via Wharton’s duct.',
    buildScene: (root) => {
      const pal = createDentalPalette();
      const clickableMeshes: THREE.Object3D[] = [];

      // Trachea & Larynx Cartilage
      const tracheaGroup = new THREE.Group();
      for (let i = 0; i < 5; i++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 10, 22), pal.cartilage);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = -1.15 + i * 0.24;
        tracheaGroup.add(ring);
      }
      tagMesh(tracheaGroup, 'trachea', clickableMeshes);
      root.add(tracheaGroup);

      // Butterfly Thyroid Gland
      const thyroidGroup = new THREE.Group();
      thyroidGroup.position.set(0, -0.65, 0.2);
      const lobeL = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 16), pal.erythemaRed);
      lobeL.scale.set(0.75, 1.45, 0.72);
      lobeL.position.x = -0.32;
      const lobeR = lobeL.clone();
      lobeR.position.x = 0.32;
      const isthmus = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.28, 0.24), pal.erythemaRed);
      const thyroidNodule = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 14), pal.brandGold);
      thyroidNodule.position.set(0.35, -0.05, 0.2);
      thyroidGroup.add(lobeL, lobeR, isthmus, thyroidNodule);
      tagMesh(thyroidGroup, 'thyroid', clickableMeshes);
      root.add(thyroidGroup);

      // Mandible & Masseter Muscle
      const jaw = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.14, 12, 28, Math.PI), pal.bone);
      jaw.rotation.x = Math.PI / 2;
      jaw.rotation.z = -Math.PI / 2;
      jaw.position.set(0, 0.35, -0.1);
      root.add(jaw);

      const masseter = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.65, 0.45), pal.erythemaRed);
      masseter.position.set(0.88, 0.58, -0.35);
      tagMesh(masseter, 'masseter', clickableMeshes);
      root.add(masseter);

      // Parotid Gland + Stensen Duct
      const parotid = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 16), pal.lymphReactive);
      parotid.scale.set(0.6, 1.25, 0.95);
      parotid.position.set(0.98, 0.68, -0.62);
      tagMesh(parotid, 'parotid', clickableMeshes);
      root.add(parotid);

      const stensenCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.98, 0.72, -0.45),
        new THREE.Vector3(1.04, 0.72, 0.05),
        new THREE.Vector3(0.75, 0.7, 0.32),
      ]);
      const stensenDuct = new THREE.Mesh(new THREE.TubeGeometry(stensenCurve, 20, 0.035, 8, false), pal.brandGold);
      tagMesh(stensenDuct, 'parotid', clickableMeshes);
      root.add(stensenDuct);

      // Submandibular Gland + Wharton Duct
      const submand = new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 14), pal.lymphHealthy);
      submand.scale.set(0.9, 0.85, 1.15);
      submand.position.set(-0.68, 0.05, -0.15);
      tagMesh(submand, 'submandibular', clickableMeshes);
      root.add(submand);

      const whartonCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.62, 0.14, 0.02),
        new THREE.Vector3(-0.35, 0.35, 0.48),
        new THREE.Vector3(-0.08, 0.44, 0.75),
      ]);
      const whartonDuct = new THREE.Mesh(new THREE.TubeGeometry(whartonCurve, 20, 0.032, 8, false), pal.salivaClear);
      tagMesh(whartonDuct, 'submandibular', clickableMeshes);
      root.add(whartonDuct);

      return {
        parts: [
          {
            id: 'thyroid',
            label: 'Thyroid Lobes, Isthmus & Nodule',
            role: 'Deglutition Elevation',
            clinicalNote: 'Palpate from front & behind while swallowing saliva/water. Mobile nodules rise; tracheal/fascial fixation suggests carcinoma.',
          },
          {
            id: 'parotid',
            label: 'Parotid Gland & Stensen Duct',
            role: 'Major Serous Gland',
            clinicalNote: 'Swelling obscures the angle of the mandible; duct crosses anterior border of clenched masseter to open opposite maxillary 2nd molar. Facial weakness = malignancy red flag.',
          },
          {
            id: 'masseter',
            label: 'Masseter Muscle Clench Landmark',
            role: 'Stensen Duct Guide',
            clinicalNote: 'Clenching teeth tenses the masseter so Stensen’s duct can be palpated directly across its anterior border.',
          },
          {
            id: 'submandibular',
            label: 'Submandibular Gland & Wharton Duct',
            role: 'Bimanual Floor-of-Mouth Exam',
            clinicalNote: 'Palpated bimanually 2–3 cm anterior to SCM below mandible; inspect Wharton’s orifice under the tongue for stones (sialolithiasis).',
          },
        ],
        clickableMeshes,
        update: (elapsed, _dt, cur) => {
          const swallowWave = cur.animateFlow ? Math.max(0, Math.sin(elapsed * 1.8)) : cur.intensity / 100;
          const fixed = cur.mode === 'thyroid-fixed';
          thyroidGroup.position.y = -0.65 + (fixed ? 0.03 : swallowWave * 0.45);
          thyroidNodule.scale.setScalar(fixed ? 1.55 : 1.0);

          const swell = 1 + (cur.intensity / 100) * 0.55;
          parotid.scale.set(
            cur.mode === 'parotid' ? 0.6 * swell : 0.6,
            cur.mode === 'parotid' ? 1.25 * swell : 1.25,
            cur.mode === 'parotid' ? 0.95 * swell : 0.95,
          );
          submand.scale.setScalar(cur.mode === 'submandibular' ? swell : 1.0);
        },
        statusReadout: (cur) => {
          if (cur.mode === 'thyroid-mobile') return 'Mobile Thyroid: Elevates smoothly with tracheal swallowing motion.';
          if (cur.mode === 'thyroid-fixed') return 'Fixed Thyroid Mass: Tethered to trachea/pretracheal fascia — impaired ascent raises malignancy suspicion.';
          if (cur.mode === 'parotid') return 'Parotid Focus: Obliterates mandible angle; check Stensen’s duct across clenched masseter & CN VII motor status.';
          return 'Submandibular Focus: Bimanual palpation 2–3 cm anterior to SCM; evaluate Wharton’s duct for sialolithiasis.';
        },
      };
    },
  },
];

export const LEC5_SCENES: [ThreeSandboxConfig, ThreeSandboxConfig] = [
  {
    id: 'lec5-3d-landmarks',
    title: '3D Oral Cavity & Oropharyngeal Landmarks Explorer',
    subtitle: 'Inspect normal palate, uvula "ah" elevation, anterior/posterior tonsillar pillars, lingual tonsils & circumvallate V-row',
    objectiveTag: 'Intra-Oral Landmarks',
    interactionHint: 'Orbit inside open oral arch · Tap incisive papilla, palatal torus, pillars, or circumvallate papillae',
    modeLabel: 'Anatomical View',
    modes: [
      { value: 'all', label: 'Complete Oral Cavity' },
      { value: 'palate', label: 'Hard Palate & Torus' },
      { value: 'oropharynx', label: 'Soft Palate & "Ah" Test' },
      { value: 'variants', label: 'Normal Variants & Varicosities' },
    ],
    defaultMode: 'all',
    intensityLabel: 'Torus / Variant Prominence',
    intensityMin: 0,
    intensityMax: 100,
    intensityUnit: '%',
    defaultIntensity: 55,
    supportsCutaway: false,
    supportsAnimation: true,
    animationLabel: 'Say "Ah" (Palate Lift)',
    nonWebglSummary:
      'Normal structures often mistaken for lesions include Stensen’s duct, circumvallate papillae (V-row), lingual tonsils, and plica fimbriata. Saying "ah" elevates the soft palate symmetrically around the uvula.',
    buildScene: (root) => {
      const pal = createDentalPalette();
      const clickableMeshes: THREE.Object3D[] = [];

      // Maxillary Arch & Hard Palate
      const palateMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 0.18, 28, 1, false, -Math.PI * 0.55, Math.PI * 1.1), pal.mucosa);
      palateMesh.rotation.y = Math.PI;
      palateMesh.position.set(0, 0.95, 0.1);
      tagMesh(palateMesh, 'hard-palate', clickableMeshes);
      root.add(palateMesh);

      // Torus Palatinus (Midline bony nodule)
      const torus = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 16), pal.bone);
      torus.scale.set(0.85, 0.55, 1.5);
      torus.position.set(0, 0.82, 0.25);
      tagMesh(torus, 'torus', clickableMeshes);
      root.add(torus);

      // Upper teeth U-arch
      for (let i = -3; i <= 3; i++) {
        const ang = (i / 3.5) * 1.15;
        const t = makeDentalTooth(pal.enamel, pal.dentin, 0.55);
        t.rotation.x = Math.PI;
        t.position.set(Math.sin(ang) * 1.08, 0.72, Math.cos(ang) * 0.95 - 0.1);
        root.add(t);
      }

      // Soft Palate & Uvula Group (lifts during "ah")
      const softPalateGroup = new THREE.Group();
      softPalateGroup.position.set(0, 0.85, -0.75);
      const softArch = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.11, 12, 24, Math.PI), pal.erythemaRed);
      const uvula = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.22, 8, 12), pal.erythemaRed);
      uvula.position.set(0, 0.58, 0.04);
      softPalateGroup.add(softArch, uvula);
      tagMesh(softPalateGroup, 'uvula', clickableMeshes);
      root.add(softPalateGroup);

      // Anterior & Posterior Tonsillar Pillars + Tonsil
      const tonsilL = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 14), pal.lymphReactive);
      tonsilL.position.set(-0.68, 0.35, -0.82);
      const tonsilR = tonsilL.clone();
      tonsilR.position.set(0.68, 0.35, -0.82);
      tagMesh(tonsilL, 'tonsils', clickableMeshes);
      tagMesh(tonsilR, 'tonsils', clickableMeshes);
      root.add(tonsilL, tonsilR);

      // Tongue + Circumvallate Papillae V-Row + Sublingual Varicosities
      const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.88, 24, 18), pal.mucosa);
      tongue.scale.set(0.9, 0.36, 1.25);
      tongue.position.set(0, -0.45, 0.15);
      tagMesh(tongue, 'circumvallate', clickableMeshes);
      root.add(tongue);

      const cvGroup = new THREE.Group();
      for (let i = -3; i <= 3; i++) {
        const cv = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.05, 12), pal.erythemaRed);
        cv.position.set(i * 0.14, -0.14, -0.25 - Math.abs(i) * 0.06);
        cvGroup.add(cv);
      }
      tagMesh(cvGroup, 'circumvallate', clickableMeshes);
      root.add(cvGroup);

      // Sublingual Varicosities
      const varix = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.04, 8, 20, Math.PI), pal.veinBlue);
      varix.position.set(0, -0.78, 0.52);
      varix.rotation.x = Math.PI / 2;
      tagMesh(varix, 'varicosity', clickableMeshes);
      root.add(varix);

      return {
        parts: [
          {
            id: 'hard-palate',
            label: 'Hard Palate, Incisive Papilla & Rugae',
            role: 'Keratinized Roof',
            clinicalNote: 'Inspect incisive papilla, midpalatine raphe, rugae, and maxillary tuberosities; site for thermal burns and nicotine stomatitis.',
          },
          {
            id: 'torus',
            label: 'Torus Palatinus',
            role: 'Benign Midline Exostosis',
            clinicalNote: 'Smooth or multilobulated palatal bone prominence; clinically benign unless interfering with dentures or traumatized.',
          },
          {
            id: 'uvula',
            label: 'Soft Palate & Uvula ("Ah" Test)',
            role: 'CN IX / X Symmetry',
            clinicalNote: 'Observe without tongue protrusion; saying "ah" reveals symmetric palatal elevation and screens for bifid uvula.',
          },
          {
            id: 'tonsils',
            label: 'Tonsillar Pillars & Crypts',
            role: 'Oropharyngeal Ring',
            clinicalNote: 'Anterior (palatoglossus) and posterior (palatopharyngeus) arches frame tonsils; crypt debris can cause halitosis.',
          },
          {
            id: 'circumvallate',
            label: 'Circumvallate Papillae V-Row & Lingual Tonsils',
            role: 'Normal Misinterpreted Structures',
            clinicalNote: 'Large V-shaped papillae demarcating anterior 2/3 and posterior 1/3 are frequently mistaken by patients for tumors.',
          },
          {
            id: 'varicosity',
            label: 'Sublingual Varicosities',
            role: 'Normal Aging Variation',
            clinicalNote: 'Tortuous blue-purple ventral veins that blanch cleanly under glass-slide diascopy.',
          },
        ],
        clickableMeshes,
        update: (elapsed, _dt, cur) => {
          const prom = cur.intensity / 100;
          torus.scale.set(0.85 * (0.4 + prom), 0.55 * (0.4 + prom), 1.5 * (0.4 + prom));
          torus.visible = cur.mode === 'all' || cur.mode === 'palate';

          const lift = cur.mode === 'oropharynx' || cur.animateFlow ? Math.max(0, Math.sin(elapsed * 2.1)) * 0.24 : 0;
          softPalateGroup.position.y = 0.85 + lift;

          varix.scale.setScalar(0.75 + prom * 0.55);
          varix.visible = cur.mode === 'all' || cur.mode === 'variants';
        },
        statusReadout: (cur) => {
          if (cur.mode === 'palate') return `Hard Palate Focus: Torus prominence ${cur.intensity}% with intact mucosal covering.`;
          if (cur.mode === 'oropharynx') return `Oropharynx "Ah" Test: Symmetric soft palate elevation and tonsillar pillar inspection.`;
          if (cur.mode === 'variants') return `Normal Variants: Sublingual varicosities + circumvallate V-row — distinguish from true pathology.`;
          return 'Complete Oral Cavity View: Tap any landmark to verify normal anatomy vs benign variant.';
        },
      };
    },
  },
  {
    id: 'lec5-3d-dentition',
    title: '3D Dental Number & Supernumerary Morphology Lab',
    subtitle: 'Switch arch profiles between Normal 32, Hypodontia (1–5 missing), Oligodontia (≥6 + conical), Anodontia & Supernumerary Types',
    objectiveTag: 'Tooth Anomalies',
    interactionHint: 'Orbit maxillary arch · Inspect congenitally missing lateral incisors/premolars or extra mesiodens',
    modeLabel: 'Dentition Anomaly',
    modes: [
      { value: 'normal', label: 'Normal Arch (Full Complement)' },
      { value: 'hypodontia', label: 'Hypodontia (<6 Missing)' },
      { value: 'oligodontia', label: 'Oligodontia (≥6 + Conical)' },
      { value: 'anodontia', label: 'Anodontia (Edentulous)' },
      { value: 'supernumerary', label: 'Supernumerary (Mesiodens)' },
    ],
    defaultMode: 'hypodontia',
    intensityLabel: 'Arch Separation',
    intensityMin: 0,
    intensityMax: 100,
    intensityUnit: '%',
    defaultIntensity: 35,
    supportsCutaway: false,
    supportsAnimation: false,
    nonWebglSummary:
      'Excluding 3rd molars: Hypodontia is missing 1–5 teeth (most commonly upper lateral incisors & 2nd premolars); Oligodontia is ≥6 missing teeth with conical/microdontia; Anodontia is complete absence; Supernumerary types include conical, tuberculate, supplemental, and odontome.',
    buildScene: (root) => {
      const pal = createDentalPalette();
      const clickableMeshes: THREE.Object3D[] = [];

      // Alveolar Ridge Horseshoe
      const ridge = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.22, 14, 34, Math.PI * 1.25), pal.mucosa);
      ridge.rotation.x = Math.PI / 2;
      ridge.rotation.z = -Math.PI * 0.125;
      ridge.position.y = -0.35;
      tagMesh(ridge, 'ridge', clickableMeshes);
      root.add(ridge);

      // 14 Arch Teeth Slots (-7 to +7 excluding 0)
      const toothSlots: { index: number; group: THREE.Group; isLateralOrPremolar: boolean }[] = [];
      for (let slot = -6; slot <= 6; slot++) {
        if (slot === 0) continue;
        const angle = (slot / 6.5) * 1.45;
        const tg = makeDentalTooth(pal.enamel, pal.dentin, 0.72);
        tg.position.set(Math.sin(angle) * 1.15, -0.04, Math.cos(angle) * 1.15 - 0.15);
        tg.rotation.y = angle;
        const isLatOrPm = Math.abs(slot) === 2 || Math.abs(slot) === 5;
        tagMesh(tg, isLatOrPm ? 'missing-prone' : 'arch-tooth', clickableMeshes);
        root.add(tg);
        toothSlots.push({ index: slot, group: tg, isLateralOrPremolar: isLatOrPm });
      }

      // Conical Mesiodens Supernumerary Tooth at Midline
      const mesiodens = new THREE.Group();
      const coneCrown = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 14), pal.brandGold);
      coneCrown.position.y = 0.18;
      mesiodens.add(coneCrown);
      mesiodens.position.set(0, -0.02, 1.04);
      tagMesh(mesiodens, 'supernumerary', clickableMeshes);
      root.add(mesiodens);

      return {
        parts: [
          {
            id: 'missing-prone',
            label: 'Lateral Incisor & 2nd Premolar Sites',
            role: 'Hypodontia Predilection',
            clinicalNote: 'Most frequently missing permanent teeth (excluding 3rd molars) are maxillary lateral incisors and maxillary/mandibular 2nd premolars.',
          },
          {
            id: 'arch-tooth',
            label: 'Permanent Arch Teeth',
            role: 'Microdontia & Conical Shift',
            clinicalNote: 'Oligodontia (≥6 missing) is frequently accompanied by smaller/conical remaining teeth and increased freeway space; check for ectodermal dysplasia.',
          },
          {
            id: 'supernumerary',
            label: 'Supernumerary Tooth (Conical Mesiodens)',
            role: 'Excess Dental Lamina',
            clinicalNote: 'Four classic supernumerary forms: Conical (often midline mesiodens), Tuberculate, Supplemental, and Odontome.',
          },
        ],
        clickableMeshes,
        update: (_elapsed, _dt, cur) => {
          const spread = 1 + (cur.intensity / 100) * 0.22;
          ridge.scale.set(spread, spread, 1);

          mesiodens.visible = cur.mode === 'supernumerary';

          toothSlots.forEach(({ index, group, isLateralOrPremolar }) => {
            const abs = Math.abs(index);
            const ang = (index / 6.5) * 1.45;
            group.position.set(Math.sin(ang) * 1.15 * spread, -0.04, Math.cos(ang) * 1.15 * spread - 0.15);

            if (cur.mode === 'anodontia') {
              group.visible = false;
            } else if (cur.mode === 'oligodontia') {
              group.visible = abs === 1 || abs === 3 || abs === 6;
              group.scale.set(0.68, 0.85, 0.68); // conical microdontia
            } else if (cur.mode === 'hypodontia') {
              group.visible = !isLateralOrPremolar;
              group.scale.setScalar(1);
            } else {
              group.visible = true;
              group.scale.setScalar(1);
            }
          });
        },
        statusReadout: (cur) => {
          if (cur.mode === 'normal') return 'Full Arch Complement: All anterior & premolar/molar positions present.';
          if (cur.mode === 'hypodontia') return 'Hypodontia (<6 missing): Bilateral upper lateral incisors & 2nd premolars absent.';
          if (cur.mode === 'oligodontia') return 'Oligodontia (≥6 missing): Multiple absent units with microdont/conical residual crowns.';
          if (cur.mode === 'anodontia') return 'Anodontia: Complete absence of teeth with prominent edentulous alveolar ridge.';
          return 'Supernumerary Tooth: Conical mesiodens erupting between maxillary central incisors.';
        },
      };
    },
  },
];

export const LEC6_SCENES: [ThreeSandboxConfig, ThreeSandboxConfig] = [
  {
    id: 'lec6-3d-tongue-cn',
    title: '3D Tongue Embryology & Cranial Nerve Territory Map',
    subtitle: 'Visualize anterior 2/3 (Tuberculum Impar + Lateral Swellings) vs posterior 1/3 and toggle CN V3, VII, IX, X & XII innervation',
    objectiveTag: 'Embryology & Cranial Nerves',
    interactionHint: 'Orbit tongue & soft palate arch · Switch nerve pathway to isolate sensory, taste & motor zones',
    modeLabel: 'Innervation / Origin Layer',
    modes: [
      { value: 'embryo', label: 'Embryology (Ant 2/3 vs Post 1/3)' },
      { value: 'sensory', label: 'General Sensory (CN V3 vs IX)' },
      { value: 'taste', label: 'Taste (Chorda Tympani VII vs IX)' },
      { value: 'motor', label: 'Motor (CN XII vs Palatoglossus X)' },
    ],
    defaultMode: 'embryo',
    intensityLabel: 'Embryonic Fusion / Nerve Glow',
    intensityMin: 0,
    intensityMax: 100,
    intensityUnit: '%',
    defaultIntensity: 80,
    supportsCutaway: false,
    supportsAnimation: true,
    animationLabel: 'Pulse Nerve Impulse',
    nonWebglSummary:
      'Anterior 2/3 arises from tuberculum impar + lateral lingual swellings (1st pharyngeal arch): sensory = Lingual nerve (CN V3), taste = Chorda tympani (CN VII). Posterior 1/3 sensory & taste = CN IX. Motor = CN XII except palatoglossus (CN X).',
    buildScene: (root) => {
      const pal = createDentalPalette();
      const clickableMeshes: THREE.Object3D[] = [];

      const latLMat = pal.mucosa.clone();
      const latRMat = pal.mucosa.clone();
      const postMat = pal.erythemaRed.clone();
      const tubMat = pal.brandGold.clone();
      const palatoMat = pal.brandBlue.clone();

      const lateralL = new THREE.Mesh(new THREE.SphereGeometry(0.65, 22, 18), latLMat);
      lateralL.scale.set(0.75, 0.35, 1.45);
      lateralL.position.set(-0.34, 0, 0.35);
      tagMesh(lateralL, 'ant-lateral', clickableMeshes);

      const lateralR = new THREE.Mesh(new THREE.SphereGeometry(0.65, 22, 18), latRMat);
      lateralR.scale.set(0.75, 0.35, 1.45);
      lateralR.position.set(0.34, 0, 0.35);
      tagMesh(lateralR, 'ant-lateral', clickableMeshes);

      const tuberculum = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 14), tubMat);
      tuberculum.scale.set(0.7, 0.42, 0.9);
      tuberculum.position.set(0, 0.04, 0.02);
      tagMesh(tuberculum, 'tuberculum', clickableMeshes);

      const posterior = new THREE.Mesh(new THREE.SphereGeometry(0.76, 22, 18), postMat);
      posterior.scale.set(1.02, 0.42, 0.72);
      posterior.position.set(0, 0.04, -0.58);
      tagMesh(posterior, 'post-third', clickableMeshes);

      // Palatoglossus Arch (CN X exception!)
      const palatoArch = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.09, 10, 24, Math.PI), palatoMat);
      palatoArch.position.set(0, 0.15, -0.35);
      tagMesh(palatoArch, 'palatoglossus', clickableMeshes);

      // Foramen Cecum Marker
      const cecum = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), pal.brandGold);
      cecum.position.set(0, 0.25, -0.25);
      tagMesh(cecum, 'tuberculum', clickableMeshes);

      root.add(lateralL, lateralR, tuberculum, posterior, palatoArch, cecum);

      return {
        parts: [
          {
            id: 'ant-lateral',
            label: 'Anterior 2/3 (Lateral Lingual Swellings)',
            role: '1st Pharyngeal Arch',
            clinicalNote: 'General sensation via Lingual Nerve (CN V3); Taste via Chorda Tympani (CN VII), which also carries secretomotor fibers to submandibular/sublingual glands.',
          },
          {
            id: 'tuberculum',
            label: 'Tuberculum Impar & Foramen Cecum',
            role: 'Midline Embryonic Fusion',
            clinicalNote: 'Midline swelling of 1st arch; foramen cecum marks thyroid descent origin (possible lingual thyroid site).',
          },
          {
            id: 'post-third',
            label: 'Posterior 1/3 (Pharyngeal Tongue)',
            role: '3rd Arch / Glossopharyngeal Zone',
            clinicalNote: 'Both general sensation and special taste are supplied by Glossopharyngeal nerve (CN IX) + internal laryngeal (CN X) near base.',
          },
          {
            id: 'palatoglossus',
            label: 'Palatoglossus Muscle Arch (CN X)',
            role: 'Motor Innervation Exception',
            clinicalNote: 'All tongue muscles are innervated by Hypoglossal (CN XII) EXCEPT palatoglossus, supplied by the pharyngeal branch of Vagus (CN X).',
          },
        ],
        clickableMeshes,
        update: (elapsed, _dt, cur) => {
          const glow = 0.5 + (cur.intensity / 100) * 0.5;
          const pulse = cur.animateFlow ? 1 + Math.sin(elapsed * 2.5) * 0.05 : 1;

          if (cur.mode === 'embryo') {
            const sep = (1 - cur.intensity / 100) * 0.22;
            lateralL.position.x = -0.34 - sep;
            lateralR.position.x = 0.34 + sep;
            latLMat.color.setHex(0xd9737d);
            latRMat.color.setHex(0xd9737d);
            tubMat.color.setHex(0xc9a24b);
            postMat.color.setHex(0x8e3a59);
            palatoMat.color.setHex(0x64748b);
          } else if (cur.mode === 'sensory') {
            lateralL.position.x = -0.34;
            lateralR.position.x = 0.34;
            latLMat.color.setHex(0x2563eb);
            latRMat.color.setHex(0x2563eb);
            tubMat.color.setHex(0x2563eb);
            postMat.color.setHex(0xc9a24b);
            palatoMat.color.setHex(0x64748b);
          } else if (cur.mode === 'taste') {
            latLMat.color.setHex(0xd97706);
            latRMat.color.setHex(0xd97706);
            tubMat.color.setHex(0xd97706);
            postMat.color.setHex(0x16a34a);
            palatoMat.color.setHex(0x64748b);
          } else {
            latLMat.color.setHex(0x1b3a8c);
            latRMat.color.setHex(0x1b3a8c);
            tubMat.color.setHex(0x1b3a8c);
            postMat.color.setHex(0x1b3a8c);
            palatoMat.color.setHex(0xc9a24b);
          }
          palatoArch.scale.setScalar(cur.mode === 'motor' ? 1.06 * pulse * glow : 1);
        },
        statusReadout: (cur) => {
          if (cur.mode === 'embryo') return 'Embryology: Ant 2/3 (Tuberculum Impar + Lateral Swellings) fuses at Sulcus Terminalis / Foramen Cecum.';
          if (cur.mode === 'sensory') return 'General Sensation: Ant 2/3 = Lingual Nerve (CN V3, Blue) · Post 1/3 = Glossopharyngeal (CN IX, Gold).';
          if (cur.mode === 'taste') return 'Special Taste: Ant 2/3 = Chorda Tympani (CN VII, Amber) · Post 1/3 = CN IX (Green).';
          return 'Motor Territory: Intrinsic & Extrinsic muscles = CN XII (Royal Blue) EXCEPT Palatoglossus = CN X (Gold).';
        },
      };
    },
  },
  {
    id: 'lec6-3d-cn12',
    title: '3D Hypoglossal (CN XII) Deviation & Fasciculation Lab',
    subtitle: 'Simulate tongue protrusion under Normal, Left LMN CN XII palsy, Right LMN CN XII palsy, UMN lesion & Macroglossia',
    objectiveTag: 'Neurological Tongue Exam',
    interactionHint: 'Observe direction of protrusion relative to weakened side · Tap genioglossus or atrophic margin',
    modeLabel: 'Neurological State',
    modes: [
      { value: 'normal', label: 'Normal Midline Protrusion' },
      { value: 'lmn-left', label: 'Left LMN CN XII Lesion' },
      { value: 'lmn-right', label: 'Right LMN CN XII Lesion' },
      { value: 'umn-left', label: 'Left UMN Cortex Lesion' },
      { value: 'macroglossia', label: 'Macroglossia (Systemic)' },
    ],
    defaultMode: 'lmn-left',
    intensityLabel: 'Protrusion Effort',
    intensityMin: 0,
    intensityMax: 100,
    intensityUnit: '%',
    defaultIntensity: 85,
    supportsCutaway: false,
    supportsAnimation: true,
    animationLabel: 'Animate Protrusion & Fasciculations',
    nonWebglSummary:
      'In lower motor neuron (LMN) CN XII palsy, the protruded tongue deviates TOWARD the weak/atrophic side accompanied by fasciculations. In upper motor neuron (UMN) motor cortex lesions, weakness is contralateral without fasciculations.',
    buildScene: (root) => {
      const pal = createDentalPalette();
      const clickableMeshes: THREE.Object3D[] = [];

      // Lower Dental Arch Frame
      const arch = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.16, 12, 28, Math.PI), pal.mucosa);
      arch.rotation.x = Math.PI / 2;
      arch.position.set(0, -0.35, -0.15);
      root.add(arch);

      for (let i = -3; i <= 3; i++) {
        const a = (i / 3.5) * 1.15;
        const tooth = makeDentalTooth(pal.enamel, pal.dentin, 0.55);
        tooth.position.set(Math.sin(a) * 1.12, -0.12, Math.cos(a) * 1.05 - 0.15);
        root.add(tooth);
      }

      // Split Left / Right Genioglossus + Tongue Halves
      const tonguePivot = new THREE.Group();
      tonguePivot.position.set(0, -0.1, -0.45);
      root.add(tonguePivot);

      const leftHalfMat = pal.mucosa.clone();
      const rightHalfMat = pal.mucosa.clone();

      const leftHalf = new THREE.Mesh(new THREE.SphereGeometry(0.55, 22, 18), leftHalfMat);
      leftHalf.scale.set(0.62, 0.34, 1.65);
      leftHalf.position.set(-0.22, 0, 0.65);
      tagMesh(leftHalf, 'left-tongue', clickableMeshes);

      const rightHalf = new THREE.Mesh(new THREE.SphereGeometry(0.55, 22, 18), rightHalfMat);
      rightHalf.scale.set(0.62, 0.34, 1.65);
      rightHalf.position.set(0.22, 0, 0.65);
      tagMesh(rightHalf, 'right-tongue', clickableMeshes);

      tonguePivot.add(leftHalf, rightHalf);

      // Fasciculation surface dimples
      const fascicGroup = new THREE.Group();
      for (let i = 0; i < 6; i++) {
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), pal.brandGold);
        dot.position.set(-0.22 + (i % 2) * 0.1, 0.17, 0.25 + i * 0.18);
        fascicGroup.add(dot);
      }
      tonguePivot.add(fascicGroup);

      return {
        parts: [
          {
            id: 'left-tongue',
            label: 'Left Lingual Half & Genioglossus',
            role: 'Ipsilateral Motor Unit',
            clinicalNote: 'In Left LMN CN XII palsy: left half shows wasting/fasciculations and unopposed right genioglossus pushes tip LEFT.',
          },
          {
            id: 'right-tongue',
            label: 'Right Lingual Half & Genioglossus',
            role: 'Contralateral Push Vector',
            clinicalNote: 'Strong genioglossus generates forward-medial thrust, deviating the protruded tongue toward the paralyzed side.',
          },
        ],
        clickableMeshes,
        update: (elapsed, _dt, cur) => {
          const effort = cur.intensity / 100;
          tonguePivot.position.z = -0.45 + effort * 0.68;
          tonguePivot.rotation.y = 0;
          leftHalf.scale.set(0.62, 0.34, 1.65);
          rightHalf.scale.set(0.62, 0.34, 1.65);
          leftHalfMat.color.setHex(0xd9737d);
          rightHalfMat.color.setHex(0xd9737d);
          fascicGroup.visible = false;

          if (cur.mode === 'lmn-left') {
            tonguePivot.rotation.y = -0.42 * effort; // deviates toward patient's left (-X)
            leftHalf.scale.set(0.45, 0.24, 1.52);
            leftHalfMat.color.setHex(0xb87580);
            fascicGroup.visible = true;
            fascicGroup.position.x = 0;
          } else if (cur.mode === 'lmn-right') {
            tonguePivot.rotation.y = 0.42 * effort;
            rightHalf.scale.set(0.45, 0.24, 1.52);
            rightHalfMat.color.setHex(0xb87580);
            fascicGroup.visible = true;
            fascicGroup.position.x = 0.44;
          } else if (cur.mode === 'umn-left') {
            tonguePivot.rotation.y = 0.3 * effort; // contralateral right weakness
          } else if (cur.mode === 'macroglossia') {
            leftHalf.scale.set(0.88, 0.56, 1.9);
            rightHalf.scale.set(0.88, 0.56, 1.9);
          }

          if (fascicGroup.visible && cur.animateFlow) {
            fascicGroup.children.forEach((c, idx) => {
              c.scale.setScalar(0.6 + Math.abs(Math.sin(elapsed * 8 + idx * 1.7)) * 0.9);
            });
          }
        },
        statusReadout: (cur) => {
          if (cur.mode === 'normal') return 'Normal CN XII Function: Symmetric midline protrusion without atrophy or fasciculations.';
          if (cur.mode === 'lmn-left') return 'Left LMN CN XII Lesion: Protruded tongue deviates TOWARD LEFT weak/atrophic side + fasciculations.';
          if (cur.mode === 'lmn-right') return 'Right LMN CN XII Lesion: Protruded tongue deviates TOWARD RIGHT weak/atrophic side + fasciculations.';
          if (cur.mode === 'umn-left') return 'Left UMN Motor Cortex Lesion: Contralateral (right) tongue weakness without fasciculations.';
          return 'Macroglossia: Enlarged tongue displacing lateral borders & sublingual glands (acromegaly, amyloidosis, hypothyroidism).';
        },
      };
    },
  },
];
