import * as THREE from 'three';
import {
  buildGingivalArchSegment,
  buildSculptedTooth,
  createClinicalBasePlate,
  createRimRing,
  tagPart,
  type Built3DScene,
} from './dentalPrimitives';
import type { Scene3DKey } from '../../../types/lecture';

export function buildPharmacologyOrPerioScene(
  key: Scene3DKey,
  isDark: boolean,
): Built3DScene | null {
  switch (key) {
    // LEC 16 - Scene 1: Pediatric vs Adult Airway Sagittal Anatomy
    case 'lec16-pediatric-airway-anatomy': {
      const root = new THREE.Group();
      root.add(createClinicalBasePlate(3.2, isDark), createRimRing(3.15));

      const trachea = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.48, 2.2, 24, 1, true),
        new THREE.MeshStandardMaterial({
          color: 0xd9808f,
          transparent: true,
          opacity: 0.55,
          side: THREE.DoubleSide,
        }),
      );
      trachea.position.y = -0.2;
      tagPart(
        trachea,
        'pediatric-airway-lumen',
        'Pediatric Funnel Airway',
        'Higher, more anterior vocal cords; narrower subglottic lumen and lower oxygen reserve cause faster desaturation.',
      );

      // Cricoid narrow ring (smallest portion in pediatric airway!)
      const cricoidRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.08, 12, 28),
        new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.3 }),
      );
      cricoidRing.rotation.x = Math.PI / 2;
      cricoidRing.position.y = -0.35;
      tagPart(
        cricoidRing,
        'cricoid-narrowest',
        'Subglottis / Cricoid Ring (Narrowest Pediatric Point)',
        'Unlike adults (vocal cords), the narrowest region in children is below the cords at the cricoid ring.',
      );

      // Relatively large pediatric tongue + epiglottis
      const tongue = new THREE.Mesh(
        new THREE.SphereGeometry(0.68, 20, 18),
        new THREE.MeshStandardMaterial({ color: 0xd45b6f, roughness: 0.5 }),
      );
      tongue.scale.set(0.95, 0.65, 1.2);
      tongue.position.set(0, 0.72, 0.55);
      tagPart(
        tongue,
        'large-tongue',
        'Relatively Large Tongue & Retrognathic Mandible',
        'Predisposes pediatric patients to airway obstruction during deep sedation unless jaw is supported.',
      );

      // Tonsillar mass bilaterally
      const tonsilL = new THREE.Mesh(
        new THREE.SphereGeometry(0.26, 16, 16),
        new THREE.MeshStandardMaterial({ color: 0xb83b5e }),
      );
      tonsilL.position.set(-0.46, 0.45, 0.15);
      const tonsilR = tonsilL.clone();
      tonsilR.position.x = 0.46;
      tagPart(
        tonsilL,
        'tonsillar-mass',
        'Tonsillar / Adenoid Mass',
        'Enlarged tonsils increase obstruction risk; preoperative airway patency assessment is mandatory.',
      );

      root.add(trachea, cricoidRing, tongue, tonsilL, tonsilR);

      return {
        root,
        update: ({ mode, slider, time }) => {
          const tonsilFactor = slider / 100;
          const breath = 1 + Math.sin(time * (mode === 'pediatric' ? 3.5 : 1.8)) * 0.05;
          if (mode === 'pediatric') {
            cricoidRing.scale.setScalar(0.68 * breath);
            tongue.scale.set(1.05, 0.78, 1.25);
            tongue.position.z = 0.42;
            tonsilL.scale.setScalar(0.6 + tonsilFactor * 0.9);
            tonsilR.scale.setScalar(0.6 + tonsilFactor * 0.9);
          } else {
            // Adult cylindrical airway
            cricoidRing.scale.setScalar(1.02 * breath);
            tongue.scale.set(0.78, 0.5, 0.92);
            tongue.position.z = 0.65;
            tonsilL.scale.setScalar(0.45 + tonsilFactor * 0.4);
            tonsilR.scale.setScalar(0.45 + tonsilFactor * 0.4);
          }
        },
        getStatusReadout: (mode, slider) =>
          mode === 'pediatric'
            ? `Pediatric Airway · Narrowest at Cricoid · Tonsillar Obstruction Load ${slider}%`
            : `Adult Airway Reference · Larger O2 Reserve · Narrowest at Glottis`,
      };
    }

    // LEC 16 - Scene 2: Anatomical Routes of Sedation Drug Delivery
    case 'lec16-drug-routes-anatomy': {
      const root = new THREE.Group();
      root.add(createClinicalBasePlate(3.2, isDark), createRimRing(3.15));

      const lungGroup = new THREE.Group();
      const lungL = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.42, 0.65, 8, 16),
        new THREE.MeshStandardMaterial({ color: 0xe49ab0, roughness: 0.5 }),
      );
      lungL.position.set(-0.55, 0.35, -0.35);
      const lungR = lungL.clone();
      lungR.position.x = 0.55;
      lungGroup.add(lungL, lungR);
      tagPart(
        lungGroup,
        'pulmonary-alveoli',
        'Inhalational Alveolar Route (2–3 min onset)',
        'Large alveolar surface area enables rapid titration & rapid complete recovery without venipuncture.',
      );

      const stomach = new THREE.Mesh(
        new THREE.SphereGeometry(0.58, 20, 20),
        new THREE.MeshStandardMaterial({ color: 0xd99b66, roughness: 0.55 }),
      );
      stomach.scale.set(1.25, 0.78, 0.8);
      stomach.position.set(-0.4, -0.65, 0.25);
      tagPart(
        stomach,
        'enteral-git',
        'Enteral / Oral Route (30 min onset, 60 min peak)',
        'Easy & needle-free, but erratic GIT absorption, cannot titrate, and requires NPO fasting.',
      );

      const vein = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 2.2, 16),
        new THREE.MeshStandardMaterial({ color: 0x1b3a8c, roughness: 0.3 }),
      );
      vein.rotation.z = Math.PI / 2;
      vein.position.set(0, -0.05, 0.9);
      tagPart(
        vein,
        'iv-vascular-route',
        'Intravenous Route (20–40 sec onset, Titratable)',
        'Most predictable blood levels & rapid onset/titration, but venipuncture difficult in combative young children.',
      );

      const muscle = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.48, 0.75),
        new THREE.MeshStandardMaterial({ color: 0xb84a55, roughness: 0.6 }),
      );
      muscle.position.set(1.05, -0.65, 0.25);
      tagPart(
        muscle,
        'im-muscle-route',
        'Intramuscular Route (5–10 min onset)',
        'Cooperation not required; cannot titrate or reverse; risks hematoma, nerve injury, or abscess.',
      );

      // Animated bolus sphere traveling along active route
      const bolus = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 16, 16),
        new THREE.MeshStandardMaterial({
          color: 0xc9a24b,
          emissive: 0xc9a24b,
          emissiveIntensity: 0.4,
        }),
      );
      root.add(lungGroup, stomach, vein, muscle, bolus);

      return {
        root,
        update: ({ mode, slider, time }) => {
          const speed = 0.8 + (slider / 100) * 1.8;
          const phase = (time * speed) % 1;
          if (mode === 'inhalation') {
            bolus.position.set(0, 1.3 - phase * 0.95, -0.35);
            lungGroup.scale.setScalar(1 + Math.sin(time * 3) * 0.05);
          } else if (mode === 'oral') {
            bolus.position.set(-0.4, 0.8 - phase * 1.45, 0.25);
          } else if (mode === 'im') {
            bolus.position.set(1.05, 0.3 - phase * 0.95, 0.25);
          } else {
            // iv
            bolus.position.set(-1.1 + phase * 2.2, -0.05, 0.9);
          }
        },
        getStatusReadout: (mode, slider) =>
          `Delivery Route: ${mode.toUpperCase()} · Vascular/Absorption Rate ${slider}%`,
      };
    }

    // LEC 17 - Scene 1: Continuous-Flow N2O-O2 Machine & Scavenging Nasal Hood
    case 'lec17-nitrous-oxide-unit': {
      const root = new THREE.Group();
      root.add(createClinicalBasePlate(3.2, isDark), createRimRing(3.15));

      // Green O2 cylinder + Blue N2O cylinder
      const o2Tank = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 1.55, 20),
        new THREE.MeshStandardMaterial({ color: 0x2f9e66, metalness: 0.4, roughness: 0.35 }),
      );
      o2Tank.position.set(-1.2, -0.75, -0.5);
      tagPart(
        o2Tank,
        'o2-cylinder',
        'O2 Tank & Safety Fail-Safe',
        'Automatic shut-off stops N2O if O2 falls below 20%; always flush with 100% O2 for ≥5–10 min post-procedure.',
      );

      const n2oTank = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 1.55, 20),
        new THREE.MeshStandardMaterial({ color: 0x1b3a8c, metalness: 0.4, roughness: 0.35 }),
      );
      n2oTank.position.set(-0.55, -0.75, -0.5);
      tagPart(
        n2oTank,
        'n2o-cylinder',
        'N2O Tank (Max ≤50% Dental Practice)',
        'Potent analgesic, weak anesthetic; >50% contraindicated in routine dental sedation (>60% hallucinations).',
      );

      // Reservoir Breathing Bag (1/4 to 1/2 inflation ideal)
      const bag = new THREE.Mesh(
        new THREE.SphereGeometry(0.48, 20, 20),
        new THREE.MeshStandardMaterial({ color: 0x3b4252, roughness: 0.6 }),
      );
      bag.scale.set(0.8, 1.3, 0.75);
      bag.position.set(0.35, -0.45, 0.15);
      tagPart(
        bag,
        'reservoir-bag',
        'Reservoir Breathing Bag',
        'Ideal flow (4–6 L/min) shows 1/4–1/2 bag excursion per breath; overinflation indicates excessive flow & mask leak.',
      );

      // Nasal Hood + Scavenger Tubing
      const nasalHood = new THREE.Mesh(
        new THREE.ConeGeometry(0.38, 0.48, 18),
        new THREE.MeshPhysicalMaterial({ color: 0x62b6cb, roughness: 0.35, clearcoat: 0.5 }),
      );
      nasalHood.rotation.x = Math.PI / 2;
      nasalHood.position.set(1.25, 0.35, 0.4);
      tagPart(
        nasalHood,
        'scavenger-hood',
        'Properly Sized Scavenging Nasal Hood',
        'Minimizes chronic occupational N2O exposure; requires nasal breathing (interferes with anterior maxillary injections).',
      );

      root.add(o2Tank, n2oTank, bag, nasalHood);

      return {
        root,
        update: ({ mode, slider, time }) => {
          const conc = slider; // 0..70%
          const isFlush = mode === 'o2-flush';
          const breath = Math.sin(time * 2.4) * 0.14;
          const baseScale = isFlush ? 1.0 : 0.78 + (conc / 100) * 0.55;
          bag.scale.set(
            baseScale + breath,
            (baseScale + breath) * 1.35,
            baseScale + breath,
          );
          (bag.material as THREE.MeshStandardMaterial).color.setHex(
            conc > 50 && !isFlush ? 0xb83b3b : 0x3b4252,
          );
        },
        getStatusReadout: (mode, slider) =>
          mode === 'o2-flush'
            ? `100% O2 Flush Active (5–10 min) · Preventing Diffusion Hypoxia`
            : `N2O: ${slider}% / O2: ${100 - slider}% ${slider > 50 ? '(CONTRAINDICATED >50%!)' : '(Clinical Analgesia Range)'}`,
      };
    }

    // LEC 17 - Scene 2: Sedation Continuum (Minimal -> Moderate -> Deep -> GA Rescue)
    case 'lec17-sedation-deepening-ga': {
      const root = new THREE.Group();
      root.add(createClinicalBasePlate(3.2, isDark), createRimRing(3.15));

      const levels = [
        { id: 'minimal', y: 0.85, color: 0x2f9e66, label: 'Minimal Sedation (Anxiolysis)' },
        { id: 'moderate', y: 0.25, color: 0x4c75e6, label: 'Moderate (Conscious) Sedation' },
        { id: 'deep', y: -0.35, color: 0xd9822b, label: 'Deep Sedation (Airway Support Needed)' },
        { id: 'ga', y: -0.95, color: 0xc92a2a, label: 'General Anesthesia (4 Stages)' },
      ];

      const indicator = new THREE.Mesh(
        new THREE.TorusGeometry(1.15, 0.06, 12, 36),
        new THREE.MeshStandardMaterial({ color: 0xc9a24b, emissive: 0xc9a24b, emissiveIntensity: 0.25 }),
      );
      indicator.rotation.x = Math.PI / 2;
      root.add(indicator);

      levels.forEach((lvl) => {
        const disc = new THREE.Mesh(
          new THREE.CylinderGeometry(0.95, 0.95, 0.34, 32),
          new THREE.MeshStandardMaterial({ color: lvl.color, roughness: 0.4 }),
        );
        disc.position.y = lvl.y;
        tagPart(
          disc,
          `sedation-${lvl.id}`,
          lvl.label,
          'Dentist must be able to rescue a patient if sedation unintentionally deepens one level.',
        );
        root.add(disc);
      });

      return {
        root,
        update: ({ mode, slider, time }) => {
          const depth = slider / 100;
          const targetY =
            mode === 'rescue'
              ? 0.85
              : THREE.MathUtils.lerp(0.85, -0.95, depth);
          indicator.position.y = THREE.MathUtils.lerp(indicator.position.y, targetY, 0.15);
          indicator.scale.setScalar(1 + Math.sin(time * 3) * 0.03);
        },
        getStatusReadout: (mode, slider) =>
          mode === 'rescue'
            ? `RESCUE PROTOCOL ACTIVE · Returning Airway & Reflexes to Safe Target`
            : `CNS Depression Depth ${slider}% (${slider < 25 ? 'Minimal' : slider < 55 ? 'Moderate' : slider < 80 ? 'Deep' : 'General Anesthesia'})`,
      };
    }

    // LEC 18 - Scene 1: Child vs Adult Periodontium & Biofilm Timeline
    case 'lec18-child-periodontium-plaque': {
      const root = new THREE.Group();
      root.add(createClinicalBasePlate(3.2, isDark), createRimRing(3.15));

      const arch = buildGingivalArchSegment(3.8, isDark);
      root.add(arch);

      const molar = buildSculptedTooth({ enamelColor: 0xfaf6eb, rootCount: 2 });
      molar.position.set(0, 0.18, 0);
      root.add(molar);

      const plaqueBand = new THREE.Mesh(
        new THREE.TorusGeometry(0.68, 0.1, 12, 28),
        new THREE.MeshStandardMaterial({ color: 0xe2c75a, roughness: 0.8 }),
      );
      plaqueBand.rotation.x = Math.PI / 2;
      plaqueBand.position.y = -0.14;
      tagPart(
        plaqueBand,
        'plaque-biofilm',
        'Supragingival Bacterial Plaque Biofilm',
        'Forms within <2 hours after brushing; discrete microcolonies develop within <5 hours.',
      );
      root.add(plaqueBand);

      return {
        root,
        update: ({ mode, slider }) => {
          const hoursFactor = slider / 100;
          const gingiva = arch.children[1] as THREE.Mesh;
          const gMat = gingiva.material as THREE.MeshPhysicalMaterial;
          if (mode === 'child') {
            // Thinner, redder, vascular, less stippled, rounded eruptive margin
            gMat.color.setHex(0xe86b7a);
            gMat.roughness = 0.25;
            gingiva.scale.set(1, 1.18, 1.05);
          } else {
            // Adult firmer coral pink, stippled
            gMat.color.setHex(0xefa5b0);
            gMat.roughness = 0.62;
            gingiva.scale.set(1, 0.95, 0.96);
          }
          plaqueBand.scale.setScalar(0.65 + hoursFactor * 0.55);
          plaqueBand.visible = hoursFactor > 0.05;
        },
        getStatusReadout: (mode, slider) =>
          `${mode === 'child' ? 'Pediatric' : 'Adult'} Gingiva · Biofilm Accumulation ${(slider * 0.12).toFixed(1)} hrs`,
      };
    }

    // LEC 18 - Scene 2: Acute Gingival Lesions (HSV-1, ANUG, Aphthous, Candidiasis)
    case 'lec18-acute-gingival-lesions': {
      const root = new THREE.Group();
      root.add(createClinicalBasePlate(3.2, isDark), createRimRing(3.15));

      const arch = buildGingivalArchSegment(4.4, isDark);
      root.add(arch);

      [-1.3, -0.45, 0.45, 1.3].forEach((x) => {
        const t = buildSculptedTooth({ enamelColor: 0xfaf6eb, rootCount: 1, crownScale: [0.65, 0.85, 0.55] });
        t.position.set(x, 0.15, 0);
        root.add(t);
      });

      const lesionsGroup = new THREE.Group();
      [-1.1, -0.2, 0.7, 1.25].forEach((x, i) => {
        const spot = new THREE.Mesh(
          new THREE.SphereGeometry(0.16, 16, 14),
          new THREE.MeshStandardMaterial({ color: 0xf4e890, roughness: 0.4 }),
        );
        spot.scale.set(1.2, 0.65, 0.8);
        spot.position.set(x, -0.35 + (i % 2) * 0.14, 0.76);
        lesionsGroup.add(spot);
      });
      tagPart(
        lesionsGroup,
        'mucosal-lesions',
        'Acute Mucosal & Gingival Lesions',
        'Compare HSV-1 vesicles/ulcers (1–3mm), ANUG punched-out papillae, RAU on non-attached mucosa, or Thrush curds.',
      );
      root.add(lesionsGroup);

      return {
        root,
        update: ({ mode, slider }) => {
          const severity = 0.5 + (slider / 100) * 0.9;
          lesionsGroup.children.forEach((child, idx) => {
            const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
            if (mode === 'hsv') {
              mat.color.setHex(0xe3e8b5); // gray-yellow membrane ulcers
              child.scale.set(1.1 * severity, 0.7 * severity, 0.8);
              child.position.y = -0.35 + (idx % 2) * 0.18;
            } else if (mode === 'anug') {
              mat.color.setHex(0xc8c0a8); // punched-out interproximal pseudomembrane
              child.scale.set(0.95 * severity, 1.2 * severity, 0.9);
              child.position.y = -0.18;
            } else if (mode === 'thrush') {
              mat.color.setHex(0xffffff); // curd-like white Candida plaques
              child.scale.set(1.6 * severity, 0.9 * severity, 0.75);
              child.position.y = -0.35;
            } else {
              // RAU unattached movable mucosa
              mat.color.setHex(0xf2e388);
              child.scale.set(1.3 * severity, 0.85 * severity, 0.7);
              child.position.y = -0.58;
            }
          });
        },
        getStatusReadout: (mode, slider) =>
          `Lesion Differential: ${mode.toUpperCase()} · Clinical Extent ${slider}%`,
      };
    }

    // LEC 19 - Scene 1: Phenytoin-Induced Gingival Overgrowth (PIGO 1/3, 2/3, >2/3)
    case 'lec19-pigo-crown-overgrowth': {
      const root = new THREE.Group();
      root.add(createClinicalBasePlate(3.2, isDark), createRimRing(3.15));

      const arch = buildGingivalArchSegment(4.0, isDark);
      root.add(arch);

      [-0.85, 0, 0.85].forEach((x) => {
        const incisor = buildSculptedTooth({
          enamelColor: 0xfaf6eb,
          rootCount: 1,
          crownScale: [0.68, 0.95, 0.45],
        });
        incisor.position.set(x, 0.25, 0);
        root.add(incisor);
      });

      const hyperplasiaMass = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 0.95, 0.95),
        new THREE.MeshPhysicalMaterial({ color: 0xd96b7e, roughness: 0.48, clearcoat: 0.25 }),
      );
      hyperplasiaMass.position.set(0, -0.25, 0.08);
      tagPart(
        hyperplasiaMass,
        'pigo-overgrowth',
        'Phenytoin / Cyclosporine Gingival Overgrowth',
        'Starts at interdental papillae 2–3 wks post-drug, peaks at 18–24 mo; Mild <1/3, Moderate 1/3, Severe >2/3 crown.',
      );
      root.add(hyperplasiaMass);

      return {
        root,
        update: ({ mode, slider }) => {
          const coverage = slider / 100; // 0..1 of crown height
          const mat = hyperplasiaMass.material as THREE.MeshPhysicalMaterial;
          if (mode === 'hgf') {
            mat.color.setHex(0xe8a8b2); // pale firm fibrous HGF
            hyperplasiaMass.scale.set(1.05, 0.4 + coverage * 1.4, 1.05);
            hyperplasiaMass.position.y = -0.15 + coverage * 0.55;
          } else {
            mat.color.setHex(0xd96b7e);
            hyperplasiaMass.scale.set(1.0, 0.35 + coverage * 1.25, 1.0);
            hyperplasiaMass.position.y = -0.22 + coverage * 0.48;
          }
        },
        getStatusReadout: (mode, slider) =>
          mode === 'hgf'
            ? `Hereditary Gingival Fibromatosis · Crown Coverage ${slider}%`
            : `PIGO Grade: ${slider < 33 ? 'Mild (<1/3 Crown)' : slider <= 66 ? 'Moderate (~1/3–2/3)' : 'Severe (>2/3 Crown — Surgery Needed)'} (${slider}%)`,
      };
    }

    // LEC 19 - Scene 2: Bitewing CEJ-to-Alveolar-Bone Thresholds (2mm vs >3mm)
    case 'lec19-bitewing-bone-loss': {
      const root = new THREE.Group();
      root.add(createClinicalBasePlate(3.2, isDark), createRimRing(3.15));

      const leftMolar = buildSculptedTooth({ enamelColor: 0xfaf6eb, rootCount: 2 });
      leftMolar.position.set(-0.95, 0.3, 0);
      const rightMolar = buildSculptedTooth({ enamelColor: 0xfaf6eb, rootCount: 2 });
      rightMolar.position.set(0.95, 0.3, 0);

      const boneBlock = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, 1.25, 1.2),
        new THREE.MeshStandardMaterial({ color: 0xc9bfa8, roughness: 0.78 }),
      );
      boneBlock.position.y = -0.95;
      tagPart(
        boneBlock,
        'alveolar-crest-level',
        'Interproximal Alveolar Bone Crest',
        'Bitewing distance from CEJ to alveolar crest: <2mm normal, 2–3mm questionable, >3mm definite bone loss.',
      );

      // Gold CEJ marker bar
      const cejMarker = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.04, 1.3),
        new THREE.MeshStandardMaterial({ color: 0xc9a24b }),
      );
      cejMarker.position.y = -0.05;
      tagPart(
        cejMarker,
        'cej-reference',
        'CEJ Radiographic Reference Line',
        'Measure vertically from CEJ to crestal bone on pediatric bitewing radiographs.',
      );

      root.add(leftMolar, rightMolar, boneBlock, cejMarker);

      return {
        root,
        update: ({ mode, slider }) => {
          const lossMm = (slider / 100) * 5.0; // 0..5 mm
          const drop = (lossMm / 5.0) * 0.85;
          boneBlock.position.y = -0.75 - drop;
          if (mode === 'gap') {
            boneBlock.rotation.z = 0; // Generalized bone loss
          } else {
            boneBlock.rotation.z = (drop * 0.12); // Vertical/angular pattern
          }
        },
        getStatusReadout: (_mode, slider) => {
          const mm = ((slider / 100) * 5.0).toFixed(1);
          const n = Number(mm);
          const cls = n < 2 ? 'Healthy (<2mm)' : n <= 3 ? 'Questionable (2–3mm)' : 'Definite Bone Loss (>3mm)';
          return `CEJ-to-Crest Distance: ${mm} mm · ${cls}`;
        },
      };
    }

    // LEC 20 - Scene 1: Localized Aggressive Periodontitis (First Molars & Incisors)
    case 'lec20-lap-molar-incisor-arch': {
      const root = new THREE.Group();
      root.add(createClinicalBasePlate(3.3, isDark), createRimRing(3.25));

      const archBase = buildGingivalArchSegment(4.6, isDark);
      root.add(archBase);

      const archTeeth: { mesh: THREE.Group; isTarget: boolean }[] = [];
      [-1.7, -0.95, -0.32, 0.32, 0.95, 1.7].forEach((x, idx) => {
        const isTarget = idx === 0 || idx === 5 || idx === 2 || idx === 3; // 1st molars & incisors
        const t = buildSculptedTooth({
          enamelColor: isTarget ? 0xf5ecd8 : 0xfaf6eb,
          rootCount: idx === 0 || idx === 5 ? 2 : 1,
          crownScale: [0.62, 0.85, 0.55],
        });
        t.position.set(x, 0.18, idx === 2 || idx === 3 ? 0.25 : 0);
        tagPart(
          t,
          isTarget ? 'lap-target-tooth' : 'unaffected-premolar',
          isTarget ? 'LAP Target (1st Molar / Incisor)' : 'Non-Target Premolar/Canine',
          isTarget
            ? 'Classic arc-shaped vertical bone loss around permanent 1st molars & incisors despite minimal plaque.'
            : 'Typically spared in Localized Aggressive Periodontitis (LJP).',
        );
        archTeeth.push({ mesh: t, isTarget });
        root.add(t);
      });

      // Vertical bone defects at molars & incisors
      const defectL = new THREE.Mesh(
        new THREE.ConeGeometry(0.42, 0.85, 16),
        new THREE.MeshStandardMaterial({ color: 0xb83b3b, transparent: true, opacity: 0.72 }),
      );
      defectL.rotation.x = Math.PI;
      defectL.position.set(-1.7, -0.75, 0.1);
      const defectR = defectL.clone();
      defectR.position.x = 1.7;
      tagPart(
        defectL,
        'vertical-bone-defect',
        'Deep Vertical Bone Loss (3–4x Rate)',
        'Treated with mechanical debridement + 14-day doxycycline hyclate (1 g/day) or systemic referral.',
      );

      root.add(defectL, defectR);

      return {
        root,
        update: ({ mode, slider }) => {
          const loss = slider / 100;
          defectL.scale.set(0.7 + loss * 0.7, 0.5 + loss * 0.9, 0.7 + loss * 0.7);
          defectR.scale.copy(defectL.scale);
          archTeeth.forEach(({ mesh, isTarget }) => {
            if (mode === 'lap' && isTarget) {
              mesh.position.y = 0.18 - loss * 0.12;
            } else if (mode === 'papillon') {
              mesh.position.y = 0.18 - loss * 0.4; // Premature exfoliation in Papillon-Lefèvre
              mesh.rotation.z = (mesh.position.x > 0 ? 1 : -1) * loss * 0.25;
            } else {
              mesh.position.y = 0.18;
              mesh.rotation.z = 0;
            }
          });
        },
        getStatusReadout: (mode, slider) =>
          mode === 'papillon'
            ? `Papillon-Lefèvre Premature Exfoliation Progression ${slider}%`
            : `LAP (Molar-Incisor) Vertical Bone Loss Rate 3–4× · Severity ${slider}%`,
      };
    }

    // LEC 20 - Scene 2: Frenectomy vs Frenotomy & Extrinsic Chromogenic Stains
    case 'lec20-frenectomy-stains-arch': {
      const root = new THREE.Group();
      root.add(createClinicalBasePlate(3.2, isDark), createRimRing(3.15));

      const arch = buildGingivalArchSegment(3.8, isDark);
      root.add(arch);

      const c1 = buildSculptedTooth({ enamelColor: 0xfaf6eb, rootCount: 1, crownScale: [0.68, 0.9, 0.45] });
      c1.position.set(-0.55, 0.2, 0);
      const c2 = buildSculptedTooth({ enamelColor: 0xfaf6eb, rootCount: 1, crownScale: [0.68, 0.9, 0.45] });
      c2.position.set(0.55, 0.2, 0);

      // Cervical extrinsic stain band
      const stainL = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.06, 10, 24),
        new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.6 }),
      );
      stainL.rotation.x = Math.PI / 2;
      stainL.position.set(-0.55, -0.02, 0);
      const stainR = stainL.clone();
      stainR.position.x = 0.55;
      tagPart(
        stainL,
        'extrinsic-stain',
        'Extrinsic Chromogenic Stain / Calculus',
        'Green (chromogenic bacteria/decalcification), Orange (poor hygiene), Black line (associated with low caries).',
      );

      // Labial frenum fiber band
      const frenum = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.72, 0.22),
        new THREE.MeshStandardMaterial({ color: 0xe66e7d, roughness: 0.45 }),
      );
      frenum.position.set(0, 0.15, 0.45);
      tagPart(
        frenum,
        'frenum-band',
        'Frenum Attachment (Frenotomy vs Frenectomy)',
        'Indicated if blanching papilla, stripping gingiva, interfering with brushing, or post-canine eruption diastema.',
      );

      root.add(c1, c2, stainL, stainR, frenum);

      return {
        root,
        update: ({ mode, slider }) => {
          const factor = slider / 100;
          const sMatL = stainL.material as THREE.MeshStandardMaterial;
          const sMatR = stainR.material as THREE.MeshStandardMaterial;
          if (mode === 'green-stain') {
            sMatL.color.setHex(0x2d6a4f);
            sMatR.color.setHex(0x2d6a4f);
            stainL.visible = true;
            stainR.visible = true;
          } else if (mode === 'black-stain') {
            sMatL.color.setHex(0x1f242d);
            sMatR.color.setHex(0x1f242d);
            stainL.visible = true;
            stainR.visible = true;
          } else {
            stainL.visible = false;
            stainR.visible = false;
          }
          // Frenectomy excision progress reduces band height & relieves blanching
          frenum.scale.y = mode === 'frenectomy' ? Math.max(0.25, 1.0 - factor * 0.75) : 1.0;
          frenum.position.y = mode === 'frenectomy' ? 0.15 + factor * 0.25 : 0.15;
          c1.position.x = -0.35 - (1 - factor) * 0.28;
          c2.position.x = 0.35 + (1 - factor) * 0.28;
        },
        getStatusReadout: (mode, slider) =>
          mode === 'frenectomy'
            ? `Frenectomy Excision & Diastema Closure ${slider}%`
            : `${mode === 'green-stain' ? 'Green' : 'Black'} Chromogenic Stain Intensity ${slider}%`,
      };
    }

    default:
      return null;
  }
}
