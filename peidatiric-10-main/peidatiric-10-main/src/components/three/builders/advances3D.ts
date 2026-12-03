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

export function buildAdvancesScene(
  key: Scene3DKey,
  isDark: boolean,
): Built3DScene | null {
  switch (key) {
    // LEC 23 - Scene 1: Optical & Electrical Caries Detection Probes (VistaProof 405nm, Midwest 635-880nm, CarieScan)
    case 'lec23-optical-caries-probes': {
      const root = new THREE.Group();
      root.add(createClinicalBasePlate(3.2, isDark), createRimRing(3.15));

      const molar = buildSculptedTooth({
        enamelColor: 0xfaf6eb,
        enamelOpacity: 0.72,
        rootCount: 2,
      });
      root.add(molar);

      // Occlusal demineralization / caries lesion core
      const lesionCore = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 16, 16),
        new THREE.MeshStandardMaterial({
          color: 0x6b3a24,
          emissive: 0x000000,
          roughness: 0.65,
        }),
      );
      lesionCore.position.set(0, 0.92, 0);
      tagPart(
        lesionCore,
        'occlusal-lesion-porphyrin',
        'Occlusal Demineralization & Bacterial Porphyrins',
        'Fluoresces red under 405nm VistaProof light; alters refractive LED scattering in Midwest Caries ID & impedance in CarieScan Pro.',
      );
      root.add(lesionCore);

      // Optical diagnostic wand + light cone
      const wandGroup = new THREE.Group();
      const handpiece = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.11, 1.4, 16),
        new THREE.MeshStandardMaterial({ color: 0xe6e8ec, metalness: 0.85, roughness: 0.25 }),
      );
      handpiece.position.set(0, 1.85, 0.4);
      handpiece.rotation.x = 0.45;
      const beamCone = new THREE.Mesh(
        new THREE.ConeGeometry(0.38, 0.85, 20),
        new THREE.MeshBasicMaterial({
          color: 0x7c3aed,
          transparent: true,
          opacity: 0.35,
        }),
      );
      beamCone.position.set(0, 1.32, 0.08);
      wandGroup.add(handpiece, beamCone);
      tagPart(
        wandGroup,
        'optical-caries-probe',
        'Optical / Impedance Caries Sensor',
        'VistaProof (405nm violet fluorescence), Midwest Caries ID (635–880nm LED), or CarieScan Pro (alternating electrical current).',
      );
      root.add(wandGroup);

      return {
        root,
        update: ({ mode, slider, time }) => {
          const depth = slider / 100;
          lesionCore.scale.setScalar(0.5 + depth * 0.95);
          const beamMat = beamCone.material as THREE.MeshBasicMaterial;
          const lesMat = lesionCore.material as THREE.MeshStandardMaterial;

          if (mode === 'vistaproof') {
            beamMat.color.setHex(0x8b5cf6); // 405nm violet
            lesMat.emissive.setHex(depth > 0.35 ? 0xe11d48 : 0x10b981); // red porphyrin vs green sound
            lesMat.emissiveIntensity = 0.4 + Math.sin(time * 3) * 0.12;
          } else if (mode === 'midwest') {
            beamMat.color.setHex(depth > 0.4 ? 0xef4444 : 0x22c55e); // 635-880nm LED shift
            lesMat.emissive.setHex(0x7c2d12);
            lesMat.emissiveIntensity = 0.25;
          } else {
            // CarieScan Pro electrical current wave
            beamMat.color.setHex(0x06b6d4);
            lesMat.emissive.setHex(depth > 0.45 ? 0xf59e0b : 0x2563eb);
            lesMat.emissiveIntensity = 0.35;
          }
          wandGroup.position.x = Math.sin(time * 1.4) * 0.14;
        },
        getStatusReadout: (mode, slider) =>
          `${mode === 'vistaproof' ? 'VistaProof 405nm' : mode === 'midwest' ? 'Midwest LED (635–880nm)' : 'CarieScan Pro AC Impedance'} · Demineralization ${slider}%`,
      };
    }

    // LEC 23 - Scene 2: SmartPrep Polymer Bur (Knoop 50) vs Carisolv vs Laser Prep
    case 'lec23-polymer-bur-laser-prep': {
      const root = new THREE.Group();
      root.add(createClinicalBasePlate(3.2, isDark), createRimRing(3.15));

      const tooth = buildSculptedTooth({
        enamelColor: 0xfaf6eb,
        enamelOpacity: 0.68,
        rootCount: 2,
      });
      root.add(tooth);

      const soundDentinRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.45, 0.14, 12, 24),
        new THREE.MeshStandardMaterial({ color: 0xebd399, roughness: 0.45 }),
      );
      soundDentinRim.rotation.x = Math.PI / 2;
      soundDentinRim.position.y = 0.85;
      tagPart(
        soundDentinRim,
        'sound-dentin',
        'Healthy Dentin (Knoop Hardness 70–90)',
        'Harder than SmartPrep polymer blades (Knoop 50), causing self-limiting blunting to preserve healthy tubules.',
      );

      const polymerBur = new THREE.Group();
      const shank = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 1.35, 14),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8 }),
      );
      shank.position.y = 1.7;
      const polymerTip = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0x1b3a8c, roughness: 0.35 }),
      );
      polymerTip.position.y = 1.05;
      polymerBur.add(shank, polymerTip);
      tagPart(
        polymerBur,
        'smartprep-bur',
        'SmartPrep Polymer Bur / Minimally Invasive Tool',
        'Knoop hardness 50 removes soft carious dentin (KHN ≤30) while sparing healthy dentin and avoiding pain.',
      );

      root.add(soundDentinRim, polymerBur);

      return {
        root,
        update: ({ mode, slider, time }) => {
          const t = slider / 100;
          polymerBur.position.y = 0.25 - t * 0.38;
          polymerBur.rotation.y = time * (mode === 'polymer' ? 8 : 3);
          const tipMat = polymerTip.material as THREE.MeshStandardMaterial;
          if (mode === 'polymer') {
            tipMat.color.setHex(0x1b3a8c);
            polymerTip.scale.setScalar(t > 0.78 ? 0.72 : 1.0); // Self-blunting when touching hard dentin
          } else if (mode === 'carisolv') {
            tipMat.color.setHex(0xe11d48); // Carisolv NaOCl + amino acids gel applicator
            polymerTip.scale.setScalar(1.1);
          } else {
            tipMat.color.setHex(0x10b981); // Air abrasion / Laser Er:YAG stream
            polymerTip.scale.set(0.65, 1.6, 0.65);
          }
        },
        getStatusReadout: (mode, slider) =>
          mode === 'polymer'
            ? `SmartPrep (KHN 50) · Depth ${slider}% ${slider > 78 ? '→ Self-Blunted on Healthy Dentin!' : '→ Cutting Soft Caries'}`
            : `${mode === 'carisolv' ? 'Carisolv Chemomechanical Gel' : 'Air Abrasion / Er:YAG Laser'} · Excavation ${slider}%`,
      };
    }

    // LEC 24 - Scene 1: NiTi Rotary Superelasticity vs Stainless Steel Canal Transportation
    case 'lec24-niti-vs-ss-canal': {
      const root = new THREE.Group();
      root.add(createClinicalBasePlate(3.2, isDark), createRimRing(3.15));

      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 1.35, 0),
        new THREE.Vector3(0.05, 0.55, 0.05),
        new THREE.Vector3(0.28, -0.35, 0.12),
        new THREE.Vector3(0.75, -1.15, 0.18),
      ]);

      const rootTube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 36, 0.36, 16, false),
        new THREE.MeshPhysicalMaterial({
          color: 0xe6d4a8,
          transparent: true,
          opacity: 0.42,
          roughness: 0.4,
        }),
      );
      tagPart(
        rootTube,
        'curved-primary-canal',
        'Curved Primary Molar Root Canal',
        'Ribbon-shaped curved canals risk apical zipping or perforation with stiff stainless-steel files.',
      );

      const fileMesh = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 36, 0.09, 12, false),
        new THREE.MeshStandardMaterial({ color: 0xc9a24b, metalness: 0.9, roughness: 0.2 }),
      );
      tagPart(
        fileMesh,
        'niti-rotary-file',
        'NiTi Rotary / Reciprocating File',
        'Shape-memory & superelasticity stay centered in curved primary canals; reciprocating motion reduces cyclic fatigue.',
      );

      const ssStraight = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.08, 2.55, 14),
        new THREE.MeshStandardMaterial({ color: 0xb0b8c4, metalness: 0.95, roughness: 0.2 }),
      );
      ssStraight.position.set(0.05, 0.1, 0);
      ssStraight.rotation.z = 0.08;
      tagPart(
        ssStraight,
        'ss-stiff-file',
        'Stainless Steel Stiff File (Zip Risk)',
        'Tends to straighten curved canals, causing ledging, apical zipping, or strip perforation.',
      );

      root.add(rootTube, fileMesh, ssStraight);

      return {
        root,
        update: ({ mode, slider, time }) => {
          const flex = slider / 100;
          if (mode === 'niti-rotary') {
            fileMesh.visible = true;
            ssStraight.visible = false;
            fileMesh.rotation.y = Math.sin(time * 5) * 0.03;
            fileMesh.scale.set(1 + flex * 0.25, 1, 1 + flex * 0.25);
          } else if (mode === 'reciprocating') {
            fileMesh.visible = true;
            ssStraight.visible = false;
            // Oscillating CCW/CW reciprocating motion
            fileMesh.rotation.y = Math.sin(time * 12) * 0.12;
          } else {
            fileMesh.visible = false;
            ssStraight.visible = true;
            ssStraight.rotation.z = 0.05 + flex * 0.15; // pushes outward against outer canal wall
          }
        },
        getStatusReadout: (mode, slider) =>
          mode === 'ss'
            ? `Stainless Steel File · Outer-Wall Transportation Risk ${slider}%`
            : `${mode === 'reciprocating' ? 'Reciprocating Single-File NiTi' : 'Rotary NiTi Superelastic'} · Canal Centering ${slider}%`,
      };
    }

    // LEC 24 - Scene 2: CCLAD / STA & AMSA / P-ASA Palatal Block vs Lip Numbness
    case 'lec24-cc-lad-palatal-block': {
      const root = new THREE.Group();
      root.add(createClinicalBasePlate(3.2, isDark), createRimRing(3.15));

      const maxillaArch = buildGingivalArchSegment(4.4, isDark);
      root.add(maxillaArch);

      [-1.3, -0.45, 0.45, 1.3].forEach((x) => {
        const t = buildSculptedTooth({ enamelColor: 0xfaf6eb, rootCount: 1, crownScale: [0.65, 0.9, 0.48] });
        t.position.set(x, 0.22, 0.35);
        root.add(t);
      });

      // Palatal Nerve Plexus Dome (AMSA / P-ASA target)
      const palatalZone = new THREE.Mesh(
        new THREE.SphereGeometry(0.95, 20, 16),
        new THREE.MeshStandardMaterial({
          color: 0x3b82f6,
          transparent: true,
          opacity: 0.42,
        }),
      );
      palatalZone.scale.set(1.6, 0.28, 0.9);
      palatalZone.position.set(0, -0.22, -0.45);
      tagPart(
        palatalZone,
        'amsa-pasa-zone',
        'AMSA / P-ASA Palatal Diffusion Zone',
        'Anesthetizes maxillary premolars, canines, and incisors WITHOUT numbing the upper lip or face muscles (avoids lip biting!).',
      );

      // Upper Lip Zone (spared in AMSA/P-ASA, numbed in buccal infiltration)
      const upperLip = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, 0.35, 0.3),
        new THREE.MeshStandardMaterial({
          color: 0xf4a2a8,
          transparent: true,
          opacity: 0.72,
        }),
      );
      upperLip.position.set(0, -0.15, 0.95);
      tagPart(
        upperLip,
        'upper-lip-collateral',
        'Upper Lip Collateral Soft Tissue',
        'Remains responsive during AMSA/P-ASA; reversed post-op with Phentolamine mesylate (OraVerse, age ≥6 / ≥15kg).',
      );

      // CCLAD STA Wand tip
      const staTip = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, 1.4, 12),
        new THREE.MeshStandardMaterial({ color: 0xc9a24b, metalness: 0.75 }),
      );
      staTip.rotation.x = 0.65;
      staTip.position.set(0, 0.55, -0.35);
      tagPart(
        staTip,
        'sta-wand',
        'CCLAD / STA Dynamic Pressure Sensing Wand',
        'Delivers slow, computer-regulated flow below pain threshold; CAIO transseptal avoids permanent tooth buds.',
      );

      root.add(palatalZone, upperLip, staTip);

      return {
        root,
        update: ({ mode, slider }) => {
          const dose = slider / 100;
          const pMat = palatalZone.material as THREE.MeshStandardMaterial;
          const lMat = upperLip.material as THREE.MeshStandardMaterial;

          if (mode === 'amsa') {
            pMat.color.setHex(0x2563eb);
            pMat.opacity = 0.25 + dose * 0.55;
            lMat.color.setHex(0xf4a2a8); // Lip UN-numbed!
            staTip.position.set(0, 0.55, -0.35);
          } else if (mode === 'oraverse') {
            pMat.opacity = Math.max(0.08, 0.55 * (1 - dose));
            lMat.color.setHex(dose > 0.5 ? 0xf4a2a8 : 0x60a5fa); // Reversing blue lip numbness back to normal pink
            staTip.position.set(0, 0.45, 0.75);
          } else {
            // Traditional buccal infiltration -> numbs lip too
            pMat.opacity = 0.15;
            lMat.color.setHex(dose > 0.3 ? 0x3b82f6 : 0xf4a2a8);
            staTip.position.set(0.4, 0.4, 0.8);
          }
        },
        getStatusReadout: (mode, slider) =>
          mode === 'amsa'
            ? `AMSA / P-ASA Palatal Block · Tooth Anesthesia ${slider}% · Upper Lip Spared`
            : mode === 'oraverse'
              ? `OraVerse (Phentolamine) Reversal · Soft-Tissue Recovery ${slider}%`
              : `Traditional Buccal Infiltration · Collateral Lip Numbness ${slider}%`,
      };
    }

    // LEC 25 - Scene 1: Physics Forceps Biomechanical Lever vs Dental Piezo Bone-Sparing
    case 'lec25-physics-forceps-piezo': {
      const root = new THREE.Group();
      root.add(createClinicalBasePlate(3.2, isDark), createRimRing(3.15));

      const arch = buildGingivalArchSegment(3.8, isDark);
      root.add(arch);

      const tooth = buildSculptedTooth({ enamelColor: 0xfaf6eb, rootCount: 2 });
      tooth.position.set(0, 0.1, 0);
      root.add(tooth);

      // Physics Forceps Beak (lingual) + Bumper (buccal vestibule fulcrum)
      const forcepsGroup = new THREE.Group();
      const beak = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.75, 0.22),
        new THREE.MeshStandardMaterial({ color: 0xd0d5dd, metalness: 0.9, roughness: 0.2 }),
      );
      beak.position.set(0, 0.15, -0.58);
      const bumper = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 0.45, 16),
        new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.45 }),
      );
      bumper.rotation.z = Math.PI / 2;
      bumper.position.set(0, -0.22, 0.72);
      const handle = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.14, 1.55),
        new THREE.MeshStandardMaterial({ color: 0xc9a24b, metalness: 0.7, roughness: 0.25 }),
      );
      handle.position.set(0, 0.55, 0.15);
      forcepsGroup.add(beak, bumper, handle);
      tagPart(
        forcepsGroup,
        'physics-forceps-lever',
        'Physics Forceps (Class-I Lever + Buccal Bumper)',
        'Applies constant gentle wrist-rotation force (hyaluronic acid/PDL creep) without squeezing or fracturing thin buccal bone.',
      );

      // Piezo Ultrasonic tip (25–30 kHz bone cut, soft-tissue safe)
      const piezoTip = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.1, 1.35, 14),
        new THREE.MeshStandardMaterial({ color: 0x1b3a8c, metalness: 0.5 }),
      );
      body.rotation.x = Math.PI / 3;
      body.position.set(0.95, 0.55, 0.75);
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.35, 0.04),
        new THREE.MeshStandardMaterial({ color: 0xe6c775, metalness: 0.9 }),
      );
      blade.position.set(0.42, -0.15, 0.5);
      piezoTip.add(body, blade);
      tagPart(
        piezoTip,
        'piezo-ultrasonic',
        'Dental Piezo Surgery Micro-Oscillating Tip',
        'Ultrasonic micro-vibrations cut mineralized bone selectively while leaving vessels, nerves, and soft tissue intact.',
      );

      root.add(forcepsGroup, piezoTip);

      return {
        root,
        update: ({ mode, slider, time }) => {
          const rot = slider / 100;
          if (mode === 'physics') {
            forcepsGroup.visible = true;
            piezoTip.visible = false;
            forcepsGroup.rotation.x = -rot * 0.38;
            tooth.position.y = 0.1 + rot * 0.52;
            tooth.rotation.x = -rot * 0.22;
          } else {
            forcepsGroup.visible = false;
            piezoTip.visible = true;
            tooth.position.y = 0.1;
            tooth.rotation.x = 0;
            piezoTip.position.x = Math.sin(time * 24) * 0.015;
            piezoTip.position.z = -rot * 0.25;
          }
        },
        getStatusReadout: (mode, slider) =>
          mode === 'physics'
            ? `Physics Forceps Wrist Rotation · Atraumatic PDL Creep & Lift ${slider}%`
            : `Piezo Surgery · Selective Mineralized Bone Cut ${slider}% (Soft Tissue Spared)`,
      };
    }

    // LEC 25 - Scene 2: Bioactive S-PRG, Bulk-Fill 5mm & 1–100nm Nanocomposite Layers
    case 'lec25-sprg-nanocomposite-layers': {
      const root = new THREE.Group();
      root.add(createClinicalBasePlate(3.2, isDark), createRimRing(3.15));

      const tooth = buildSculptedTooth({
        enamelColor: 0xfaf6eb,
        enamelOpacity: 0.75,
        rootCount: 2,
      });
      root.add(tooth);

      const cavityBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.48, 0.44, 0.52, 20),
        new THREE.MeshStandardMaterial({ color: 0xe9cf92, roughness: 0.6 }),
      );
      cavityBase.position.y = 0.78;

      const restoration = new THREE.Mesh(
        new THREE.CylinderGeometry(0.46, 0.42, 0.48, 20),
        new THREE.MeshPhysicalMaterial({
          color: 0x4c75e6,
          roughness: 0.15,
          clearcoat: 0.9,
          transparent: true,
          opacity: 0.88,
        }),
      );
      restoration.position.y = 0.9;
      tagPart(
        restoration,
        'bioactive-restoration',
        'S-PRG Bioactive / Bulk-Fill / Nanocomposite',
        'S-PRG fillers release F-, Sr2+, BO3^3-; Bulk-fill cures in 4–5mm increments; Nanofillers (1–100nm) boost polish & strength.',
      );

      // Animated releasing bioactive ions (fluoride, calcium, phosphate, strontium)
      const ionGroup = new THREE.Group();
      for (let i = 0; i < 8; i++) {
        const ion = new THREE.Mesh(
          new THREE.SphereGeometry(0.06, 12, 12),
          new THREE.MeshStandardMaterial({
            color: i % 2 === 0 ? 0xc9a24b : 0x38bdf8,
            emissive: 0xc9a24b,
            emissiveIntensity: 0.3,
          }),
        );
        ionGroup.add(ion);
      }
      tagPart(
        ionGroup,
        'remineralization-ions',
        'Bioactive Ion Exchange (F⁻ / Ca²⁺ / PO₄³⁻ / Sr²⁺)',
        'Buffers plaque acid and promotes dentinal remineralization at the restoration margin.',
      );

      root.add(cavityBase, restoration, ionGroup);

      return {
        root,
        update: ({ mode, slider, time }) => {
          const param = slider / 100;
          const rMat = restoration.material as THREE.MeshPhysicalMaterial;
          if (mode === 'sprg') {
            rMat.color.setHex(0x3b82f6);
            restoration.scale.y = 0.6 + param * 0.5;
          } else if (mode === 'bulkfill') {
            rMat.color.setHex(0xc9a24b);
            restoration.scale.y = 0.4 + param * 0.95; // up to 4-5mm single increment
          } else {
            // Nanocomposite 1-100nm smooth optical polish
            rMat.color.setHex(0xf8f4e8);
            rMat.roughness = 0.06;
            restoration.scale.y = 0.85;
          }

          ionGroup.children.forEach((ion, idx) => {
            const angle = (idx / 8) * Math.PI * 2 + time * 0.8;
            const r = 0.35 + param * 0.45 + Math.sin(time * 2 + idx) * 0.08;
            ion.position.set(
              Math.cos(angle) * r,
              0.92 + Math.sin(time * 2.5 + idx) * 0.25,
              Math.sin(angle) * r,
            );
          });
        },
        getStatusReadout: (mode, slider) =>
          mode === 'bulkfill'
            ? `Bulk-Fill Depth: ${(1 + (slider / 100) * 4).toFixed(1)} mm (Max 4–5 mm Increment)`
            : mode === 'sprg'
              ? `Bioactive S-PRG / RMGI · Ion Release & Acid Buffering ${slider}%`
              : `Nanocomposite (1–100 nm Particles) · Wear & Gloss Index ${slider}%`,
      };
    }

    default:
      return null;
  }
}
