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

export function buildDisturbancesOrBehaviorScene(
  key: Scene3DKey,
  isDark: boolean,
): Built3DScene | null {
  switch (key) {
    // LEC 12 - Scene 1: Acute vs Chronic Alveolar Abscess & Ludwig's Angina
    case 'lec12-abscess-ludwig': {
      const root = new THREE.Group();
      root.add(createClinicalBasePlate(3.2, isDark), createRimRing(3.15));

      const arch = buildGingivalArchSegment(4.0, isDark);
      root.add(arch);

      const infectedTooth = buildSculptedTooth({
        enamelColor: 0xf4efe2,
        pulpColor: 0x6b2020,
        rootCount: 2,
        enamelOpacity: 0.72,
      });
      infectedTooth.position.set(0, 0.2, 0);
      root.add(infectedTooth);

      // Fibrous capsule / diffuse purulent sac
      const capsule = new THREE.Mesh(
        new THREE.SphereGeometry(0.45, 24, 24),
        new THREE.MeshPhysicalMaterial({
          color: 0xe6b83b,
          roughness: 0.3,
          transparent: true,
          opacity: 0.88,
        }),
      );
      capsule.position.set(0, -0.95, 0.08);
      tagPart(
        capsule,
        'periapical-exudate',
        'Periapical Purulent Focus',
        'In permanent teeth, fibroblasts wall off chronic abscesses; primary tooth abscesses spread more diffusely.',
      );
      root.add(capsule);

      // Fascial spread planes (submandibular, sublingual, submental -> Ludwig's)
      const sublingualPlane = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 0.22, 0.85),
        new THREE.MeshStandardMaterial({
          color: 0xd94848,
          transparent: true,
          opacity: 0.5,
          roughness: 0.45,
        }),
      );
      sublingualPlane.position.set(0, -1.25, 0.35);
      tagPart(
        sublingualPlane,
        'fascial-spaces',
        "Fascial Spread / Ludwig's Planes",
        "Submandibular, sublingual, and submental spread elevates the tongue and risks airway obstruction (Ludwig's angina).",
      );
      root.add(sublingualPlane);

      // Sinus tract / fistula channel
      const fistula = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 1.0, 12),
        new THREE.MeshStandardMaterial({ color: 0xf4c430 }),
      );
      fistula.rotation.x = Math.PI / 3;
      fistula.position.set(0.3, -0.65, 0.55);
      tagPart(
        fistula,
        'draining-fistula',
        'Draining Fistula',
        'Frequently associated with chronic alveolar abscesses; less painful with a distinct radiographic lesion.',
      );
      root.add(fistula);

      // Tongue elevation mass
      const tongue = new THREE.Mesh(
        new THREE.SphereGeometry(0.65, 20, 16),
        new THREE.MeshStandardMaterial({ color: 0xce5b6d, roughness: 0.55 }),
      );
      tongue.scale.set(1.3, 0.5, 0.9);
      tongue.position.set(0, -0.4, -0.95);
      tagPart(
        tongue,
        'tongue-floor',
        'Tongue & Floor of Mouth',
        'Elevated in Ludwig’s angina, compromising swallowing and airway patency.',
      );
      root.add(tongue);

      return {
        root,
        update: ({ mode, slider, time }) => {
          const severity = slider / 100;
          const pulse = 1 + Math.sin(time * 3) * 0.04;
          if (mode === 'chronic') {
            capsule.scale.setScalar(0.75 + severity * 0.35);
            (capsule.material as THREE.MeshPhysicalMaterial).color.setHex(0xd4a438);
            fistula.visible = true;
            sublingualPlane.visible = false;
            tongue.position.y = -0.45;
          } else if (mode === 'ludwig') {
            capsule.scale.set(1.5 * severity * pulse, 1.1, 1.4);
            (capsule.material as THREE.MeshPhysicalMaterial).color.setHex(0xc92a2a);
            fistula.visible = false;
            sublingualPlane.visible = true;
            sublingualPlane.scale.set(1 + severity * 0.4, 1 + severity * 0.8, 1 + severity * 0.5);
            tongue.position.y = -0.35 + severity * 0.65;
          } else {
            // acute localized
            capsule.scale.set(
              (0.9 + severity * 0.55) * pulse,
              0.9 + severity * 0.4,
              0.9 + severity * 0.4,
            );
            (capsule.material as THREE.MeshPhysicalMaterial).color.setHex(0xe67e22);
            fistula.visible = false;
            sublingualPlane.visible = severity > 0.65;
            sublingualPlane.scale.set(0.8, 0.6, 0.8);
            tongue.position.y = -0.45 + Math.max(0, severity - 0.6) * 0.3;
          }
        },
        getStatusReadout: (mode, slider) =>
          mode === 'chronic'
            ? `Chronic Abscess · Draining Fistula Active · Radiographic Lesion ${slider}%`
            : mode === 'ludwig'
              ? `Ludwig's Angina Spread · 3 Fascial Spaces Involved · Airway Elevation ${slider}%`
              : `Acute Alveolar Abscess · PDL Widening & Edema ${slider}%`,
      };
    }

    // LEC 12 - Scene 2: Fusion vs Gemination vs Dens Invaginatus vs Taurodontism
    case 'lec12-crown-root-anomalies': {
      const root = new THREE.Group();
      root.add(createClinicalBasePlate(3.2, isDark), createRimRing(3.15));

      const leftTooth = buildSculptedTooth({
        enamelColor: 0xfaf6eb,
        enamelOpacity: 0.7,
        rootCount: 1,
      });
      const rightTooth = buildSculptedTooth({
        enamelColor: 0xfaf6eb,
        enamelOpacity: 0.7,
        rootCount: 1,
      });

      const bifidLeft = buildSculptedTooth({
        enamelColor: 0xf7f2e4,
        enamelOpacity: 0.72,
        rootCount: 1,
      });
      const invagPlug = new THREE.Mesh(
        new THREE.ConeGeometry(0.18, 0.9, 16),
        new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.35 }),
      );
      invagPlug.rotation.x = Math.PI;
      invagPlug.position.set(0, 0.62, -0.15);
      tagPart(
        invagPlug,
        'dens-invaginatus',
        'Enamel-Lined Invagination (Dens in Dente)',
        'Deep lingual pit communicating near pulp chamber; seal early with sealant or restoration.',
      );

      const tauroTooth = buildSculptedTooth({
        enamelColor: 0xfaf6eb,
        enamelOpacity: 0.65,
        rootCount: 2,
        taurodontBody: 1.0,
      });

      const odontomaGroup = new THREE.Group();
      for (let i = 0; i < 6; i++) {
        const denticle = new THREE.Mesh(
          new THREE.ConeGeometry(0.16, 0.45, 12),
          new THREE.MeshPhysicalMaterial({ color: 0xf5eedb, clearcoat: 0.6 }),
        );
        const angle = (i / 6) * Math.PI * 2;
        denticle.position.set(Math.cos(angle) * 0.45, -0.3 + (i % 2) * 0.25, Math.sin(angle) * 0.4);
        denticle.rotation.z = Math.cos(angle) * 0.25;
        tagPart(
          denticle,
          'odontoma-denticle',
          'Odontoma Denticles',
          'Compound odontoma with multiple tooth-like denticles blocking eruption; surgical removal indicated.',
        );
        odontomaGroup.add(denticle);
      }

      root.add(leftTooth, rightTooth, bifidLeft, invagPlug, tauroTooth, odontomaGroup);

      return {
        root,
        update: ({ mode, slider }) => {
          const t = slider / 100;
          leftTooth.visible = mode === 'fusion' || mode === 'gemination' || mode === 'dens';
          rightTooth.visible = mode === 'fusion';
          bifidLeft.visible = mode === 'gemination';
          invagPlug.visible = mode === 'dens';
          tauroTooth.visible = mode === 'taurodont';
          odontomaGroup.visible = mode === 'odontoma';

          if (mode === 'fusion') {
            const sep = 1.05 - t * 0.55;
            leftTooth.position.set(-sep * 0.55, 0, 0);
            rightTooth.position.set(sep * 0.55, 0, 0);
            tagPart(
              leftTooth,
              'fused-tooth-pair',
              'Fused Teeth (2 Separate Pulp Canals)',
              'Union of two independently developing tooth germs; two separate pulp chambers & canals allow sectioning.',
            );
          } else if (mode === 'gemination') {
            leftTooth.position.set(-0.18 * t, 0.05, 0);
            bifidLeft.position.set(0.18 * t, 0.05, 0);
            leftTooth.scale.set(0.95, 1, 1);
            bifidLeft.scale.set(0.95, 1, 1);
            tagPart(
              bifidLeft,
              'geminated-crown',
              'Geminated Bifid Crown (Single Root/Canal)',
              'Attempted division of one tooth germ: bifid crown with shallow incisal groove over a single root.',
            );
          } else if (mode === 'dens') {
            leftTooth.position.set(0, 0, 0);
            invagPlug.scale.set(1, 0.45 + t * 0.85, 1);
            invagPlug.position.y = 0.88 - t * 0.38;
          } else if (mode === 'taurodont') {
            tauroTooth.position.set(0, 0.1, 0);
            tauroTooth.scale.set(1, 0.85 + t * 0.35, 1);
          } else if (mode === 'odontoma') {
            odontomaGroup.children.forEach((c, idx) => {
              const s = 0.7 + t * 0.55;
              c.scale.setScalar(idx % 2 === 0 ? s : s * 0.9);
            });
          }
        },
        getStatusReadout: (mode, slider) =>
          `Anomaly Lab: ${mode.toUpperCase()} · Severity / Morph Factor ${slider}%`,
      };
    }

    // LEC 13 - Scene 1: Dentinogenesis Imperfecta vs Amelogenesis Imperfecta vs Dentin Dysplasia
    case 'lec13-dentin-enamel-defects': {
      const root = new THREE.Group();
      root.add(createClinicalBasePlate(3.2, isDark), createRimRing(3.15));

      const tooth = buildSculptedTooth({
        enamelColor: 0x8fa3b8,
        dentinColor: 0x9c653a,
        enamelOpacity: 0.75,
        bulbousCrown: true,
        rootCount: 2,
      });
      root.add(tooth);

      const chipCap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.75, 0.78, 0.24, 24),
        new THREE.MeshStandardMaterial({ color: 0xf4efe0, roughness: 0.28 }),
      );
      chipCap.position.y = 0.96;
      tagPart(
        chipCap,
        'enamel-cap',
        'Fracture-Prone Enamel Cap',
        'In DI, enamel breaks away early from incisal/occlusal edges, exposing soft dentin that abrades rapidly.',
      );
      root.add(chipCap);

      const sscCrown = new THREE.Mesh(
        new THREE.CylinderGeometry(0.84, 0.72, 1.02, 24),
        new THREE.MeshStandardMaterial({
          color: 0xcfd5df,
          metalness: 0.92,
          roughness: 0.2,
          transparent: true,
          opacity: 0,
        }),
      );
      sscCrown.position.y = 0.55;
      tagPart(
        sscCrown,
        'stainless-steel-crown',
        'Protective Stainless Steel Crown',
        'Recommended on primary posterior teeth in DI / odontogenesis imperfecta to prevent gross abrasion.',
      );
      root.add(sscCrown);

      return {
        root,
        update: ({ mode, slider }) => {
          const t = slider / 100;
          const enamelObj = tooth.children[0] as THREE.Mesh;
          const dentinObj = tooth.children[5] as THREE.Mesh;
          const pulpObj = tooth.children[6] as THREE.Mesh;

          const enamelMat = enamelObj.material as THREE.MeshPhysicalMaterial;
          const dentinMat = dentinObj.material as THREE.MeshStandardMaterial;

          if (mode === 'di') {
            // Dentinogenesis Imperfecta: opalescent blue-brown, bulbous crown, slender roots, pulp obliteration
            enamelMat.color.setHex(0x8899ad);
            enamelMat.opacity = 0.58;
            dentinMat.color.setHex(0x8b5a2b);
            pulpObj.scale.setScalar(Math.max(0.18, 1.0 - t * 0.82));
            chipCap.position.y = 0.96 - t * 0.45;
            chipCap.scale.y = Math.max(0.1, 1 - t * 0.85);
            sscCrown.material.opacity = t > 0.72 ? (t - 0.72) * 3.2 : 0;
          } else if (mode === 'ai') {
            // Amelogenesis Imperfecta: normal pulp/root, variable hypoplastic/hypocalcified/hypomature enamel
            enamelMat.color.setHex(t > 0.5 ? 0xd9a84e : 0xf4ead2);
            enamelMat.opacity = 0.85;
            enamelMat.roughness = 0.2 + t * 0.65;
            dentinMat.color.setHex(0xe9cf92);
            pulpObj.scale.setScalar(1.0);
            chipCap.scale.set(1 - t * 0.15, 0.3 + (1 - t) * 0.7, 1 - t * 0.15);
            chipCap.position.y = 0.96;
            sscCrown.material.opacity = 0;
          } else {
            // Dentin Dysplasia Type I (radicular short/blunted roots, crescent pulp) vs Type II
            enamelMat.color.setHex(0xf8f4e8);
            enamelMat.opacity = 0.72;
            pulpObj.scale.set(1.15, 0.25 + t * 0.5, 1.15);
            tooth.children.slice(7).forEach((r) => {
              r.scale.set(0.85, Math.max(0.28, 1.0 - t * 0.7), 0.85);
            });
            sscCrown.material.opacity = 0;
          }
        },
        getStatusReadout: (mode, slider) =>
          mode === 'di'
            ? `Dentinogenesis Imperfecta · Pulp Obliteration & Wear ${slider}%`
            : mode === 'ai'
              ? `Amelogenesis Imperfecta · Enamel Defect Severity ${slider}%`
              : `Dentin Dysplasia · Root / Coronal Pulp Obliteration ${slider}%`,
      };
    }

    // LEC 13 - Scene 2: Tongue Anomalies, Abnormal Labial Frenum & Hypodontia Arch
    case 'lec13-tongue-frenum-agenesis': {
      const root = new THREE.Group();
      root.add(createClinicalBasePlate(3.2, isDark), createRimRing(3.15));

      const arch = buildGingivalArchSegment(4.6, isDark);
      root.add(arch);

      const teeth: THREE.Group[] = [];
      [-1.5, -0.75, 0.75, 1.5].forEach((x, idx) => {
        const t = buildSculptedTooth({
          enamelColor: idx === 1 || idx === 2 ? 0xfaf6eb : 0x7cb8a2,
          rootCount: 1,
          crownScale: [0.62, 0.82, 0.45],
        });
        t.position.set(x, 0.05, 0.25);
        teeth.push(t);
        root.add(t);
      });

      // Maxillary Labial Frenum band
      const labialFrenum = new THREE.Mesh(
        new THREE.ConeGeometry(0.18, 0.75, 12),
        new THREE.MeshStandardMaterial({ color: 0xe26d7a, roughness: 0.4 }),
      );
      labialFrenum.rotation.x = Math.PI;
      labialFrenum.position.set(0, 0.25, 0.72);
      tagPart(
        labialFrenum,
        'abnormal-frenum',
        'Heavy Labial Frenum Attachment',
        'Low fibrous band extending into free marginal gingiva contributes to midline diastema and tissue stripping.',
      );
      root.add(labialFrenum);

      // Tongue body + lingual frenum for macroglossia / ankyloglossia / strawberry
      const tongue = new THREE.Mesh(
        new THREE.SphereGeometry(0.95, 24, 20),
        new THREE.MeshStandardMaterial({ color: 0xd95f70, roughness: 0.55 }),
      );
      tongue.scale.set(1.15, 0.35, 1.35);
      tongue.position.set(0, 0.05, -0.95);
      tagPart(
        tongue,
        'tongue-dorsum',
        'Tongue Body & Dorsum',
        'Inspect size (macroglossia), mobility (ankyloglossia), fissures, migratory red patches, or strawberry papillae.',
      );
      root.add(tongue);

      const lingualFrenum = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.55, 0.35),
        new THREE.MeshStandardMaterial({ color: 0xec8a96 }),
      );
      lingualFrenum.position.set(0, -0.1, -0.25);
      tagPart(
        lingualFrenum,
        'lingual-frenum',
        'Short Lingual Frenum (Ankyloglossia)',
        'Restricts tongue protrusion and /t/, /d/, /l/ articulation; lingual frenectomy indicated when function impaired.',
      );
      root.add(lingualFrenum);

      return {
        root,
        update: ({ mode, slider }) => {
          const k = slider / 100;
          if (mode === 'frenum-diastema') {
            labialFrenum.visible = true;
            labialFrenum.scale.set(1 + k * 0.7, 0.7 + k * 0.7, 1 + k * 0.5);
            teeth[1].position.x = -0.36 - k * 0.42;
            teeth[2].position.x = 0.36 + k * 0.42;
            tongue.scale.set(1.05, 0.32, 1.1);
            lingualFrenum.visible = false;
            teeth.forEach((t, i) => (t.visible = i !== 0 || k < 0.8));
          } else if (mode === 'tongue-ankylo') {
            labialFrenum.visible = false;
            lingualFrenum.visible = true;
            lingualFrenum.scale.set(1, 0.5 + k * 1.1, 1);
            tongue.scale.set(1.05 + k * 0.5, 0.34 + k * 0.25, 1.15 + k * 0.4);
            tongue.position.y = 0.05 + (1 - k) * 0.22;
            (tongue.material as THREE.MeshStandardMaterial).color.setHex(
              k > 0.65 ? 0xeb4d5c : 0xd95f70,
            );
            teeth.forEach((t) => (t.visible = true));
          } else {
            // Hypodontia / Ectodermal dysplasia conical crowns
            labialFrenum.visible = false;
            lingualFrenum.visible = false;
            teeth.forEach((t, idx) => {
              t.visible = idx === 1 ? k < 0.5 : idx === 0 ? k < 0.75 : true;
              t.scale.set(1 - k * 0.35, 1, 1 - k * 0.3);
            });
          }
        },
        getStatusReadout: (mode, slider) =>
          mode === 'frenum-diastema'
            ? `Maxillary Midline Diastema & Frenum Tension ${slider}%`
            : mode === 'tongue-ankylo'
              ? `Ankyloglossia / Macroglossia Tongue Factor ${slider}%`
              : `Agenesis / Hypodontia Series Reduction ${slider}%`,
      };
    }

    // LEC 14 - Scene 1: Frankl Behavior Operatory Triad
    case 'lec14-operatory-frankl-triad': {
      const root = new THREE.Group();
      root.add(createClinicalBasePlate(3.3, isDark), createRimRing(3.25));

      // Pedodontic dental chair base + reclining backrest
      const chairGroup = new THREE.Group();
      const seat = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.22, 1.1),
        new THREE.MeshStandardMaterial({ color: 0x1b3a8c, roughness: 0.4 }),
      );
      seat.position.set(0, -0.9, 0.1);
      const backrest = new THREE.Mesh(
        new THREE.BoxGeometry(1.0, 1.45, 0.22),
        new THREE.MeshStandardMaterial({ color: 0x1b3a8c, roughness: 0.4 }),
      );
      backrest.position.set(0, -0.25, -0.55);
      backrest.rotation.x = -0.35;
      tagPart(
        chairGroup,
        'dental-chair',
        'Child Positioning & Eye-Level Zone',
        'Dentist positions at eye level to deliver the 3 essential nonverbal messages: I see you, I hear you, I care.',
      );
      chairGroup.add(seat, backrest);
      root.add(chairGroup);

      // Stylized child figure in chair reacting to Frankl score
      const childBody = new THREE.Group();
      const torso = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.32, 0.6, 8, 16),
        new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.5 }),
      );
      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.34, 20, 20),
        new THREE.MeshStandardMaterial({ color: 0xf4c9a8, roughness: 0.55 }),
      );
      head.position.y = 0.72;
      const leftArm = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.1, 0.48, 6, 12),
        new THREE.MeshStandardMaterial({ color: 0xe6c775 }),
      );
      leftArm.position.set(-0.44, 0.15, 0.15);
      const rightArm = leftArm.clone();
      rightArm.position.set(0.44, 0.15, 0.15);
      tagPart(
        childBody,
        'child-frankl-posture',
        'Child Behavioral Posture (Frankl 1–4)',
        'Reflects Frankl Rating: -- forceful crying/kicking, - tense/reluctant, + cautious acceptance, ++ smiling rapport.',
      );
      childBody.add(torso, head, leftArm, rightArm);
      childBody.position.set(0, -0.28, -0.1);
      root.add(childBody);

      // Parent chair & Clinician stool forming Wright's Triangle
      const dentistMarker = new THREE.Mesh(
        new THREE.CylinderGeometry(0.36, 0.42, 0.7, 20),
        new THREE.MeshStandardMaterial({ color: 0x2f9e66, roughness: 0.45 }),
      );
      dentistMarker.position.set(-1.7, -1.15, 1.0);
      tagPart(
        dentistMarker,
        'clinician-corner',
        'Pediatric Dentist (Team Leader)',
        'Controls clinic pace via Anticipation, Diversion, Substitution, and Voice Control.',
      );
      const parentMarker = new THREE.Mesh(
        new THREE.CylinderGeometry(0.36, 0.42, 0.7, 20),
        new THREE.MeshStandardMaterial({ color: 0x4c75e6, roughness: 0.45 }),
      );
      parentMarker.position.set(1.7, -1.15, 1.0);
      tagPart(
        parentMarker,
        'parent-corner',
        'Parent / Guardian Role',
        'Provides pre-appointment functional inquiry & supports security for younger ages (<3 yrs).',
      );
      root.add(dentistMarker, parentMarker);

      return {
        root,
        update: ({ mode, slider, time }) => {
          const frankl = mode === 'f1' ? 1 : mode === 'f2' ? 2 : mode === 'f3' ? 3 : 4;
          const calm = slider / 100;
          if (frankl === 1) {
            // Uncontrolled crying / thrashing
            childBody.rotation.z = Math.sin(time * 9) * 0.14 * (1.1 - calm * 0.4);
            leftArm.rotation.z = 0.85 + Math.sin(time * 10) * 0.35;
            rightArm.rotation.z = -0.85 - Math.cos(time * 10) * 0.35;
          } else if (frankl === 2) {
            // Tense cooperative / white knuckles
            childBody.rotation.z = 0;
            leftArm.rotation.z = 0.2;
            rightArm.rotation.z = -0.2;
            head.rotation.y = Math.sin(time * 2) * 0.15;
          } else if (frankl === 3) {
            childBody.rotation.z = 0;
            leftArm.rotation.z = 0.15;
            rightArm.rotation.z = -0.15;
            head.rotation.y = 0;
          } else {
            // Positive rapport ++
            childBody.rotation.z = Math.sin(time * 2.2) * 0.03;
            leftArm.rotation.z = 0.12;
            rightArm.rotation.z = -0.65 - calm * 0.25; // friendly wave/stop control ready
          }
          dentistMarker.position.x = -1.8 + calm * 0.65;
          dentistMarker.position.z = 1.1 - calm * 0.45;
        },
        getStatusReadout: (mode, slider) =>
          `Frankl Rating ${mode.toUpperCase()} · Team Rapport Engagement ${slider}%`,
      };
    }

    // LEC 14 - Scene 2: Child-Friendly Word Substitutes & Operatory Instruments
    case 'lec14-euphemism-instrument-tray': {
      const root = new THREE.Group();
      root.add(createClinicalBasePlate(3.2, isDark), createRimRing(3.15));

      const tray = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, 0.12, 2.2),
        new THREE.MeshStandardMaterial({ color: 0xdbe0ea, metalness: 0.55, roughness: 0.35 }),
      );
      tray.position.y = -0.9;
      root.add(tray);

      // 1. Rubber Dam -> "Rubber Raincoat" + Clamp ("Tooth Button") + Frame ("Coat Rack")
      const damGroup = new THREE.Group();
      const damSheet = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.04, 1.1),
        new THREE.MeshStandardMaterial({ color: 0x2d7dd2, roughness: 0.45 }),
      );
      const clampRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.24, 0.05, 12, 24),
        new THREE.MeshStandardMaterial({ color: 0xc0c6d1, metalness: 0.85, roughness: 0.2 }),
      );
      clampRing.rotation.x = Math.PI / 2;
      clampRing.position.y = 0.08;
      tagPart(
        damGroup,
        'rubber-raincoat',
        'Rubber Raincoat & Tooth Button',
        'Euphemisms: Rubber Dam = "Rubber raincoat", Clamp = "Tooth button", Frame = "Coat rack".',
      );
      damGroup.add(damSheet, clampRing);
      damGroup.position.set(-1.1, -0.78, 0.2);

      // 2. High-speed handpiece -> "Whistle" / Low-speed -> "Motorcycle"
      const handpiece = new THREE.Group();
      const handle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.13, 1.35, 16),
        new THREE.MeshStandardMaterial({ color: 0xe6e8ec, metalness: 0.85, roughness: 0.22 }),
      );
      handle.rotation.z = Math.PI / 2;
      const head = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.35, 16),
        new THREE.MeshStandardMaterial({ color: 0xc9a24b, metalness: 0.75, roughness: 0.25 }),
      );
      head.position.set(0.65, 0.12, 0);
      tagPart(
        handpiece,
        'whistle-handpiece',
        'Whistle / Motorcycle Handpiece',
        'High-speed = "Whistle", Low-speed = "Motorcycle", Air syringe = "Wind gun", Suction = "Vacuum cleaner".',
      );
      handpiece.add(handle, head);
      handpiece.position.set(0.7, -0.5, -0.35);

      // 3. Fluoride Varnish / Sealant applicator ("Tooth Vitamins" / "Tooth Paint")
      const brushTube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 1.1, 16),
        new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.35 }),
      );
      brushTube.rotation.z = Math.PI / 2.2;
      brushTube.position.set(0.8, -0.68, 0.55);
      tagPart(
        brushTube,
        'tooth-paint',
        'Tooth Paint / Tooth Vitamins',
        'Sealant is introduced as "Tooth paint", Fluoride varnish as "Tooth vitamins", Alginate as "Pudding".',
      );

      root.add(damGroup, handpiece, brushTube);

      return {
        root,
        update: ({ mode, slider, time }) => {
          const lift = slider / 100;
          damGroup.position.y = mode === 'rubber-dam' ? -0.3 + lift * 0.45 : -0.78;
          handpiece.position.y = mode === 'handpiece' ? -0.1 + lift * 0.45 : -0.55;
          handpiece.rotation.y = mode === 'handpiece' ? Math.sin(time * 2) * 0.22 : 0;
          brushTube.position.y = mode === 'varnish' ? -0.2 + lift * 0.45 : -0.68;
        },
        getStatusReadout: (mode, slider) =>
          `Euphemism Inspection: ${mode.toUpperCase()} · Demo Presentation Height ${slider}%`,
      };
    }

    // LEC 15 - Scene 1: Tell-Show-Do & Modeling Chair Simulation
    case 'lec15-tsd-modeling-chair': {
      const root = new THREE.Group();
      root.add(createClinicalBasePlate(3.2, isDark), createRimRing(3.15));

      const mirrorHandle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 1.9, 14),
        new THREE.MeshStandardMaterial({ color: 0xd0d5dd, metalness: 0.9, roughness: 0.2 }),
      );
      mirrorHandle.rotation.z = Math.PI / 4;
      const mirrorHead = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26, 0.26, 0.06, 20),
        new THREE.MeshPhysicalMaterial({ color: 0xeaf2ff, metalness: 0.95, roughness: 0.05 }),
      );
      mirrorHead.position.set(0.75, 0.75, 0);
      mirrorHead.rotation.z = -Math.PI / 4;
      const mirrorGroup = new THREE.Group();
      mirrorGroup.add(mirrorHandle, mirrorHead);
      tagPart(
        mirrorGroup,
        'tell-show-do-mirror',
        'TSD Demonstration Instrument',
        'Tell-Show-Do: Explain simply, show on child’s finger (never ask permission), then gently perform.',
      );

      // Child hand (for Show step) & target molar
      const childHand = new THREE.Mesh(
        new THREE.BoxGeometry(0.65, 0.2, 0.85),
        new THREE.MeshStandardMaterial({ color: 0xf4c9a8, roughness: 0.55 }),
      );
      childHand.position.set(-1.1, -0.65, 0.6);
      tagPart(
        childHand,
        'raised-stop-hand',
        'Enhancing Control — Stop Signal Hand',
        'Allowing the child to raise a hand to pause reduces helplessness and builds trust.',
      );

      const targetTooth = buildSculptedTooth({ enamelColor: 0xfaf6eb, rootCount: 2 });
      targetTooth.position.set(0.95, -0.35, -0.3);
      targetTooth.scale.setScalar(0.8);

      root.add(mirrorGroup, childHand, targetTooth);

      return {
        root,
        update: ({ mode, slider, time }) => {
          const prog = slider / 100;
          if (mode === 'tell') {
            mirrorGroup.position.set(-1.3, 0.4 + Math.sin(time * 2) * 0.08, 0.4);
            childHand.position.y = -0.65;
          } else if (mode === 'show') {
            // Moves over child's finger/hand
            mirrorGroup.position.set(-1.0 + prog * 0.25, -0.05, 0.55);
            childHand.position.y = -0.65 + prog * 0.25;
          } else {
            // Do: transitions smoothly to tooth occlusal surface
            mirrorGroup.position.set(
              THREE.MathUtils.lerp(-0.9, 0.45, prog),
              THREE.MathUtils.lerp(0.2, 0.35, prog),
              THREE.MathUtils.lerp(0.5, -0.2, prog),
            );
            childHand.position.y = mode === 'stop' ? 0.25 : -0.65;
          }
        },
        getStatusReadout: (mode, slider) =>
          `TSD / Control Stage: ${mode.toUpperCase()} · Desensitization Step ${slider}%`,
      };
    }

    // LEC 15 - Scene 2: Protective Stabilization (Papoose Board & Bite Blocks)
    case 'lec15-stabilization-papoose': {
      const root = new THREE.Group();
      root.add(createClinicalBasePlate(3.3, isDark), createRimRing(3.25));

      const board = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 0.16, 3.3),
        new THREE.MeshStandardMaterial({ color: 0xc29b61, roughness: 0.72 }),
      );
      board.position.y = -0.85;
      tagPart(
        board,
        'papoose-board',
        'Papoose Board Rigid Base',
        'Stabilization device requiring documented informed consent and continuous circulation/respiration monitoring.',
      );

      const torso = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.35, 1.15, 8, 16),
        new THREE.MeshStandardMaterial({ color: 0x4c75e6, roughness: 0.55 }),
      );
      torso.rotation.x = Math.PI / 2;
      torso.position.set(0, -0.52, 0.2);

      const chestWrap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.42, 0.9, 20, 1, false, -Math.PI * 0.65, Math.PI * 1.3),
        new THREE.MeshStandardMaterial({
          color: 0x1b3a8c,
          roughness: 0.6,
          side: THREE.DoubleSide,
        }),
      );
      chestWrap.rotation.x = Math.PI / 2;
      chestWrap.position.set(0, -0.5, 0.25);
      tagPart(
        chestWrap,
        'canvas-wrap',
        'Chest & Extremity Wraps',
        'Must NEVER restrict chest respiration or limb circulation; watch closely for hyperthermia.',
      );

      const headRest = new THREE.Mesh(
        new THREE.TorusGeometry(0.36, 0.11, 12, 24, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.45 }),
      );
      headRest.rotation.x = Math.PI / 2;
      headRest.position.set(0, -0.68, -0.92);
      tagPart(
        headRest,
        'head-stabilizer',
        'Attached Head Stabilizer',
        'Prevents sudden head trauma while keeping airway unobstructed.',
      );

      const biteBlock = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.24, 0.36),
        new THREE.MeshStandardMaterial({ color: 0x38b2ac, roughness: 0.5 }),
      );
      biteBlock.position.set(1.3, -0.6, -0.5);
      tagPart(
        biteBlock,
        'rubber-bite-block',
        'Floss-Tethered Rubber Bite Block',
        'Oral restraint stabilizing the jaws; always attach floss for retrieval.',
      );

      root.add(board, torso, chestWrap, headRest, biteBlock);

      return {
        root,
        update: ({ mode, slider, time }) => {
          const wrapTension = slider / 100;
          const breathing = 1 + Math.sin(time * 2.5) * 0.03;
          torso.scale.set(breathing, 1, breathing);
          chestWrap.visible = mode === 'papoose';
          chestWrap.scale.set(
            1.15 - wrapTension * 0.18,
            1,
            1.15 - wrapTension * 0.18,
          );
          biteBlock.position.set(
            mode === 'oral-prop' ? 0 : 1.35,
            mode === 'oral-prop' ? -0.45 + wrapTension * 0.3 : -0.6,
            mode === 'oral-prop' ? -0.9 : -0.4,
          );
        },
        getStatusReadout: (mode, slider) =>
          mode === 'oral-prop'
            ? `Oral Restraint Focus · Mouth Prop Opening ${slider}%`
            : `Papoose Stabilization · Wrap Tightness Check ${slider}% (Monitor Breathing)`,
      };
    }

    // LEC 21 - Scene 1: SHCN Brushing Holds & Mechanical Mouth Props
    case 'lec21-shcn-brushing-props': {
      const root = new THREE.Group();
      root.add(createClinicalBasePlate(3.2, isDark), createRimRing(3.15));

      const arch = buildGingivalArchSegment(4.0, isDark);
      root.add(arch);

      const upperJaw = buildGingivalArchSegment(4.0, isDark);
      upperJaw.rotation.x = Math.PI;
      upperJaw.position.y = 1.1;
      root.add(upperJaw);

      // Molt Mouth Prop ("reverse scissors" blades resting on posterior occlusal)
      const moltGroup = new THREE.Group();
      const armA = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.1, 1.7),
        new THREE.MeshStandardMaterial({ color: 0xd0d5dd, metalness: 0.9, roughness: 0.2 }),
      );
      armA.position.set(0, 0.25, 0.2);
      const armB = armA.clone();
      armB.position.set(0, -0.25, 0.2);
      moltGroup.add(armA, armB);
      moltGroup.position.set(1.25, 0.15, 0);
      tagPart(
        moltGroup,
        'molt-mouth-prop',
        'Molt Mouth Prop (Reverse-Scissors Action)',
        'Allows access to opposite arch; NEVER rest on anterior teeth or force beyond natural limits (risk of luxation/laceration).',
      );
      root.add(moltGroup);

      // Wrapped padded tongue blades
      const tongueBlade = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.18, 1.5),
        new THREE.MeshStandardMaterial({ color: 0xe6d3a7, roughness: 0.65 }),
      );
      tongueBlade.position.set(-1.25, 0.15, 0.15);
      tagPart(
        tongueBlade,
        'padded-tongue-blade',
        'Padded & Wrapped Tongue Blades / Open Wide Prop',
        'Disposable, inexpensive home & office aid for keeping the mouth open during plaque removal.',
      );
      root.add(tongueBlade);

      return {
        root,
        update: ({ mode, slider }) => {
          const openRatio = slider / 100;
          upperJaw.position.y = 0.45 + openRatio * 1.1;
          if (mode === 'molt') {
            moltGroup.visible = true;
            tongueBlade.visible = false;
            armA.position.y = 0.08 + openRatio * 0.42;
            armB.position.y = -0.08 - openRatio * 0.42;
          } else {
            moltGroup.visible = false;
            tongueBlade.visible = true;
            tongueBlade.scale.y = 0.8 + openRatio * 0.7;
          }
        },
        getStatusReadout: (mode, slider) =>
          mode === 'molt'
            ? `Molt Prop (Posterior Only) · Interarch Opening ${slider}%`
            : `Wrapped Tongue Blades / Foam Prop · Opening ${slider}%`,
      };
    }

    // LEC 21 - Scene 2: SHCN Radiographic Safety (46cm Floss Loop + Lead Thyroid Collar)
    case 'lec21-radiograph-floss-shield': {
      const root = new THREE.Group();
      root.add(createClinicalBasePlate(3.2, isDark), createRimRing(3.15));

      const filmPacket = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 0.85, 0.08),
        new THREE.MeshStandardMaterial({ color: 0xfaf8f3, roughness: 0.45 }),
      );
      filmPacket.position.set(0, 0.45, 0);
      tagPart(
        filmPacket,
        'bitewing-sensor',
        'Intraoral Film with Bitewing Tab',
        'Use bitewing tabs for all periapical & bitewing views in SHCN patients with poor film control.',
      );

      const biteTab = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.06, 0.42),
        new THREE.MeshStandardMaterial({ color: 0x1b3a8c }),
      );
      biteTab.position.set(0, 0.45, 0.25);

      // 18-inch (46cm) safety dental floss loop
      const flossLoop = new THREE.Mesh(
        new THREE.TorusGeometry(0.65, 0.025, 10, 40),
        new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.3 }),
      );
      flossLoop.position.set(0, 0.45, 0.9);
      flossLoop.rotation.x = Math.PI / 2;
      tagPart(
        flossLoop,
        'floss-safety-loop',
        '18-inch (46 cm) Floss Retrieval Loop',
        'Threaded through a hole in the bitewing tab to immediately retrieve film if dropped toward pharynx.',
      );

      // Lead Apron & Thyroid Shield
      const thyroidShield = new THREE.Mesh(
        new THREE.TorusGeometry(0.72, 0.16, 14, 32, Math.PI * 1.15),
        new THREE.MeshStandardMaterial({ color: 0x2c4875, roughness: 0.5 }),
      );
      thyroidShield.rotation.x = Math.PI / 2;
      thyroidShield.position.set(0, -0.75, -0.1);
      tagPart(
        thyroidShield,
        'lead-thyroid-shield',
        'Lead Apron & Thyroid Collar',
        'Mandatory for the patient; anyone steadying film/patient must wear lead-lined apron and gloves.',
      );

      root.add(filmPacket, biteTab, flossLoop, thyroidShield);

      return {
        root,
        update: ({ mode, slider }) => {
          const pull = slider / 100;
          if (mode === 'retrieval') {
            filmPacket.position.z = -0.7 + pull * 1.1;
            biteTab.position.z = filmPacket.position.z + 0.25;
            flossLoop.position.z = biteTab.position.z + 0.65;
            thyroidShield.material.opacity = 1;
          } else {
            filmPacket.position.z = 0;
            biteTab.position.z = 0.25;
            flossLoop.position.z = 0.9;
            thyroidShield.scale.setScalar(0.85 + pull * 0.3);
          }
        },
        getStatusReadout: (mode, slider) =>
          mode === 'retrieval'
            ? `46 cm Floss Retrieval Path · Recovery Extension ${slider}%`
            : `Lead Apron & Thyroid Collar Shielding Coverage ${slider}%`,
      };
    }

    // LEC 22 - Scene 1: Down Syndrome vs Fragile X Craniofacial & Oral Morphs
    case 'lec22-down-fragilex-craniofacial': {
      const root = new THREE.Group();
      root.add(createClinicalBasePlate(3.2, isDark), createRimRing(3.15));

      const cranium = new THREE.Mesh(
        new THREE.SphereGeometry(0.85, 24, 20),
        new THREE.MeshStandardMaterial({ color: 0xebe4d1, roughness: 0.65 }),
      );
      cranium.position.set(0, 0.75, -0.2);

      const midface = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.55, 0.65),
        new THREE.MeshStandardMaterial({ color: 0xf4ecd8, roughness: 0.55 }),
      );
      midface.position.set(0, 0.15, 0.35);
      tagPart(
        midface,
        'midface-maxilla',
        'Midface & Maxillary Arch',
        'Underdeveloped midface in Down syndrome creates relative mandibular prognathism and anterior open bite/crowding.',
      );

      const mandible = new THREE.Mesh(
        new THREE.BoxGeometry(1.0, 0.42, 0.88),
        new THREE.MeshStandardMaterial({ color: 0xe2d8c0, roughness: 0.58 }),
      );
      mandible.position.set(0, -0.52, 0.42);
      tagPart(
        mandible,
        'mandible-profile',
        'Mandible & Occlusal Relationship',
        'Down syndrome shows relative prognathism; Fragile X often features long face, prominent jaw, and crossbite/open bite.',
      );

      const palateArch = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.1, 12, 24, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0xe68c9a }),
      );
      palateArch.rotation.x = Math.PI / 2;
      palateArch.position.set(0, -0.1, 0.55);

      root.add(cranium, midface, mandible, palateArch);

      return {
        root,
        update: ({ mode, slider }) => {
          const expr = slider / 100;
          if (mode === 'down') {
            // Midface hypoplasia -> retracted maxilla, relative prognathism
            cranium.scale.set(1, 0.96, 1);
            midface.position.z = 0.38 - expr * 0.28;
            mandible.position.z = 0.42 + expr * 0.25;
            mandible.position.y = -0.52;
          } else {
            // Fragile X: long face + prominent jaw + open bite
            cranium.scale.set(0.92, 1.15 + expr * 0.15, 1);
            midface.position.z = 0.42;
            mandible.position.z = 0.45 + expr * 0.32;
            mandible.position.y = -0.52 - expr * 0.2;
          }
        },
        getStatusReadout: (mode, slider) =>
          mode === 'down'
            ? `Down Syndrome (Trisomy 21) · Midface Hypoplasia & Prognathism ${slider}%`
            : `Fragile X Syndrome · Long Face & Prominent Jaw Index ${slider}%`,
      };
    }

    // LEC 22 - Scene 2: Cerebral Palsy Wheelchair Ergonomics & Gag-Control Approach
    case 'lec22-cp-wheelchair-ergonomics': {
      const root = new THREE.Group();
      root.add(createClinicalBasePlate(3.3, isDark), createRimRing(3.25));

      const chairGroup = new THREE.Group();
      const seat = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 0.14, 1.1),
        new THREE.MeshStandardMaterial({ color: 0x1b3a8c, roughness: 0.45 }),
      );
      seat.position.set(0, -0.55, 0);

      const back = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 1.3, 0.14),
        new THREE.MeshStandardMaterial({ color: 0x1b3a8c, roughness: 0.45 }),
      );
      back.position.set(0, 0.12, -0.5);

      const leftWheel = new THREE.Mesh(
        new THREE.TorusGeometry(0.62, 0.07, 12, 32),
        new THREE.MeshStandardMaterial({ color: 0xc9a24b, metalness: 0.8, roughness: 0.3 }),
      );
      leftWheel.rotation.y = Math.PI / 2;
      leftWheel.position.set(-0.68, -0.92, -0.08);
      const rightWheel = leftWheel.clone();
      rightWheel.position.x = 0.68;

      tagPart(
        chairGroup,
        'wheelchair-treatment',
        'In-Wheelchair Dental Ergonomics',
        'Consider treating wheelchair users directly in their wheelchair; stabilize head and elevate back slightly to aid swallowing.',
      );
      chairGroup.add(seat, back, leftWheel, rightWheel);

      const headRest = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 16, 16),
        new THREE.MeshStandardMaterial({ color: 0xf4c9a8, roughness: 0.5 }),
      );
      headRest.position.set(0, 0.65, -0.25);
      tagPart(
        headRest,
        'head-stabilization',
        'Head Stabilization & Slow Intraoral Entry',
        'Avoid abrupt noises/lights (startle reflex), keep back elevated for swallowing, and introduce intraoral stimuli slowly.',
      );

      root.add(chairGroup, headRest);

      return {
        root,
        update: ({ mode, slider }) => {
          const tiltAngle = ((slider - 15) / 85) * 0.45;
          if (mode === 'wheelchair') {
            leftWheel.visible = true;
            rightWheel.visible = true;
            // Semi-upright tilt to assist swallowing
            back.rotation.x = -0.15 - tiltAngle * 0.6;
            headRest.position.set(0, 0.65 - tiltAngle * 0.25, -0.25 - tiltAngle * 0.25);
          } else {
            // Dental chair 2-person transfer with gentle recline
            leftWheel.visible = false;
            rightWheel.visible = false;
            back.rotation.x = -0.35 - tiltAngle * 0.5;
            headRest.position.set(0, 0.55 - tiltAngle * 0.3, -0.35);
          }
        },
        getStatusReadout: (mode, slider) =>
          mode === 'wheelchair'
            ? `Wheelchair Treat Mode · Back Elevation Angle ${Math.round(90 - slider * 0.45)}°`
            : `2-Person Lift Transfer · Semi-Supine Swallowing Safe Tilt ${slider}%`,
      };
    }

    default:
      return null;
  }
}
