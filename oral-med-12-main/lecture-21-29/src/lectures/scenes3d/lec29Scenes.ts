import * as THREE from 'three';
import { createCellularTexture, tagInspectable } from '../../components/three/anatomyHelpers';
import type { Sandbox3DConfig, Sandbox3DState } from '../../types/lecture';

export const lec29IbdWallMirror3D: Sandbox3DConfig = {
  id: 'lec29-3d-ibd-wall',
  title: 'GI Wall Depth: Ulcerative Colitis vs Crohn’s & Oral Cobblestoning',
  subtitle: 'Contrast mucosal/submucosal continuous UC against transmural skip-lesion Crohn’s with granulomas',
  badgeText: 'Lecture 29 · 3D GI-Oral Axis',
  modeLabel: 'IBD Comparison',
  modes: [
    {
      id: 'uc',
      label: 'Ulcerative Colitis (UC)',
      summary: 'Superficial MUCOSA & SUBMUCOSA only; continuous from rectum upward; oral pyostomatitis vegetans.',
    },
    {
      id: 'crohn',
      label: "Crohn's Disease (Transmural)",
      summary: 'ALL bowel layers involved, skip lesions, cobblestone mucosa, deep fissures & non-caseating granulomas (50%).',
    },
  ],
  sliderALabel: 'Layer Separation (Explode)',
  sliderBLabel: 'Inflammatory Ulceration Severity',
  toggleLabel: 'Show Oral Cobblestone & Tags Mirror',
  cameraPresets: [
    { id: 'iso', label: '3D 4-Layer Wall', position: [4.2, 2.8, 4.6], target: [0, 0.1, 0] },
    { id: 'side', label: 'Transmural Depth', position: [0.3, 0.8, 4.9], target: [0, 0, 0] },
    { id: 'lumen', label: 'Luminal Surface', position: [0, 5.2, 1.5], target: [0, 0.2, 0] },
  ],
  accessibleSummary:
    'Interactive 3D four-layer gastrointestinal wall (Mucosa, Submucosa, Muscularis Externa, Serosa) contrasting superficial Ulcerative Colitis with transmural Crohn disease fissures, skip lesions, cobblestone nodules, and granulomas.',
  buildScene: (scene) => {
    const root = new THREE.Group();
    scene.add(root);

    const mucTex = createCellularTexture('#EE9BA3', '#C45B68', 180);
    const mucosaMat = new THREE.MeshStandardMaterial({ map: mucTex, color: 0xee9ba3, roughness: 0.5 });
    const submucMat = new THREE.MeshStandardMaterial({ color: 0xf4c2c2, roughness: 0.6 });
    const muscMat = new THREE.MeshStandardMaterial({ color: 0xb94854, roughness: 0.65 });
    const serosaMat = new THREE.MeshStandardMaterial({ color: 0xf6e6c8, roughness: 0.45 });

    const mucosa = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.42, 2.2), mucosaMat);
    mucosa.position.y = 0.85;
    tagInspectable(
      mucosa,
      'gi-mucosa',
      '1. Mucosa (Luminal Surface)',
      'UC Continuous Involvement',
      'Ulcerative colitis causes continuous erythema, friability, and superficial ulcerations limited to mucosa & submucosa. Crohn disease creates cobblestone nodules & linear fissures.'
    );

    const submucosa = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.38, 2.2), submucMat);
    submucosa.position.y = 0.35;
    tagInspectable(
      submucosa,
      'gi-submucosa',
      '2. Submucosa',
      'Granuloma & Edema Layer',
      'UC stops at the submucosa; Crohn disease extends downward through muscularis into serosa, driving strictures and fistulas.'
    );

    const muscularis = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.48, 2.2), muscMat);
    muscularis.position.y = -0.2;
    tagInspectable(
      muscularis,
      'gi-muscularis',
      '3. Muscularis Externa',
      'Transmural Crohn Target',
      'Involved in Crohn disease (transmural inflammation) and toxic megacolon complications; spared in uncomplicated UC.'
    );

    const serosa = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.25, 2.2), serosaMat);
    serosa.position.y = -0.68;

    root.add(mucosa, submucosa, muscularis, serosa);

    // Cobblestone Nodules on Top
    const cobbleGroup = new THREE.Group();
    const cobMat = new THREE.MeshStandardMaterial({ color: 0xd94858, roughness: 0.4 });
    for (let i = 0; i < 9; i++) {
      const c = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), cobMat);
      c.scale.set(1.2, 0.45, 0.9);
      c.position.set(((i % 3) - 1) * 0.9, 1.08, (Math.floor(i / 3) - 1) * 0.65);
      cobbleGroup.add(c);
    }

    // Deep Transmural Knife-like Fissures + Granulomas (Crohn's)
    const fissureGroup = new THREE.Group();
    const fisMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.35 });
    const fissure1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.65, 1.6), fisMat);
    fissure1.position.set(-0.55, 0.15, 0);
    const fissure2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.4, 1.2), fisMat);
    fissure2.position.set(0.65, 0.25, 0);
    const granMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 });
    for (let g = 0; g < 6; g++) {
      const gr = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), granMat);
      gr.position.set(-0.8 + g * 0.32, -0.15 + (g % 2) * 0.3, (g % 3 - 1) * 0.35);
      fissureGroup.add(gr);
    }
    fissureGroup.add(fissure1, fissure2);
    tagInspectable(
      fissureGroup,
      'crohn-fissures',
      'Transmural Fissures & Granulomas (50%)',
      'Crohn Skip-Lesion Hallmark',
      'Deep vertical fissures penetrate all 4 bowel wall layers, predisposing to fistulas, perforation (WBC >15,000/cm³), and oral vestibular cobblestone tags.'
    );

    root.add(cobbleGroup, fissureGroup);

    const updateState = (state: Sandbox3DState) => {
      const explode = (state.sliderA / 100) * 0.55;
      const sev = state.sliderB / 100;

      mucosa.position.y = 0.85 + explode * 1.4;
      submucosa.position.y = 0.35 + explode * 0.5;
      muscularis.position.y = -0.2 - explode * 0.4;
      serosa.position.y = -0.68 - explode * 1.1;

      if (state.modeId === 'uc') {
        mucosaMat.color.lerpColors(new THREE.Color(0xee9ba3), new THREE.Color(0xb91c1c), 0.35 + sev * 0.65);
        muscMat.color.setHex(0xb94854); // Muscularis spared
        fissureGroup.visible = false;
        cobbleGroup.visible = state.toggleFlag;
        cobMat.color.setHex(0xfde047); // Pyostomatitis vegetans snail-track pustules when UC + oral toggle
      } else {
        // Crohn's transmural
        mucosaMat.color.setHex(0xd96b75);
        muscMat.color.lerpColors(new THREE.Color(0xb94854), new THREE.Color(0x7f1d1d), sev * 0.8);
        fissureGroup.visible = true;
        fissureGroup.scale.y = 0.65 + sev * 0.45;
        cobbleGroup.visible = true;
        cobMat.color.setHex(0xd94858);
      }
      cobbleGroup.position.y = explode * 1.4;
    };

    return {
      updateState,
      dispose: () => {
        mucTex.dispose();
      },
    };
  },
};

export const lec29NeuroMyelin3D: Sandbox3DConfig = {
  id: 'lec29-3d-neuro-myelin',
  title: 'Demyelination & Impulse Lab: MS (CNS) vs GBS (PNS)',
  subtitle: 'Visualize oligodendrocyte CNS plaques (bilateral trigeminal pain) vs Schwann PNS ascending paralysis',
  badgeText: 'Lecture 29 · 3D Neuro-Immunology',
  modeLabel: 'Demyelinating Disorder',
  modes: [
    {
      id: 'ms',
      label: 'Multiple Sclerosis (CNS)',
      summary: 'CNS myelin attack → ephaptic cross-talk & persistent bilateral trigeminal pain lacking trigger zones (30%).',
    },
    {
      id: 'gbs',
      label: 'Guillain-Barré (PNS)',
      summary: 'Post-infectious PNS Schwann myelin attack → ascending paralysis from toes upward + bilateral CN VII palsy.',
    },
  ],
  sliderALabel: 'Demyelination Plaque Severity',
  sliderBLabel: 'Conduction Velocity / Block',
  toggleLabel: 'Highlight Ephaptic / Ascending Signal',
  cameraPresets: [
    { id: 'iso', label: '3D Axon Segment', position: [3.6, 2.3, 4.4], target: [0, 0, 0] },
    { id: 'node', label: 'Node of Ranvier', position: [0.1, 0.9, 4.1], target: [0, 0, 0] },
    { id: 'top', label: 'Top Profile', position: [0, 4.8, 1.3], target: [0, 0, 0] },
  ],
  accessibleSummary:
    'Interactive 3D myelinated nerve axon showing segmented myelin sheaths separated by Nodes of Ranvier and an animated saltatory action potential pulse that slows, leaks, or blocks across demyelinated plaques in Multiple Sclerosis (CNS) or Guillain-Barre syndrome (PNS).',
  buildScene: (scene) => {
    const root = new THREE.Group();
    scene.add(root);

    // Central Axon Core
    const axonMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.3 });
    const axon = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 4.4, 18), axonMat);
    axon.rotation.z = Math.PI / 2;
    tagInspectable(
      axon,
      'axon-core',
      'Axonal Fiber Core',
      'Saltatory Conduction Conduit',
      'Loss of insulating myelin exposes axonal ion channels, causing conduction block (GBS paralysis) or abnormal cross-excitation (MS trigeminal neuralgia).'
    );
    root.add(axon);

    // Segmented Myelin Sheaths (4 internodes)
    const sheaths: { mesh: THREE.Mesh; mat: THREE.MeshPhysicalMaterial }[] = [];
    const positions = [-1.55, -0.52, 0.52, 1.55];
    for (let i = 0; i < positions.length; i++) {
      const mat = new THREE.MeshPhysicalMaterial({
        color: 0xf8fafc,
        roughness: 0.25,
        clearcoat: 0.5,
        transparent: true,
        opacity: 0.92,
      });
      const sheath = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.78, 20), mat);
      sheath.rotation.z = Math.PI / 2;
      sheath.position.x = positions[i];
      tagInspectable(
        sheath,
        `myelin-${i}`,
        i === 1 || i === 2 ? 'Vulnerable Myelin Plaque Internode' : 'Intact Myelin Internode',
        'Oligodendrocyte (CNS/MS) vs Schwann Cell (PNS/GBS)',
        'MS selectively strips CNS myelin (treat with Carbamazepine/steroids); GBS strips peripheral Schwann myelin ascending from toes upward (treat with plasmapheresis — prednisone ineffective!).'
      );
      sheaths.push({ mesh: sheath, mat });
      root.add(sheath);
    }

    // Animated Action Potential Impulse Ring
    const impulseMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.0,
    });
    const impulseRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.07, 12, 24), impulseMat);
    impulseRing.rotation.y = Math.PI / 2;
    root.add(impulseRing);

    // Inflammatory Immune Cells hovering near damaged internodes
    const immuneGroup = new THREE.Group();
    const immMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 });
    for (let i = 0; i < 8; i++) {
      const cell = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), immMat);
      cell.position.set(-0.5 + (i % 4) * 0.35, 0.55 + (i % 2) * 0.15, (i < 4 ? 0.3 : -0.3));
      immuneGroup.add(cell);
    }
    root.add(immuneGroup);

    let modeId = 'ms';
    let demyelination = 0.4;
    let speedFactor = 0.5;
    let highlight = false;

    const updateState = (state: Sandbox3DState) => {
      modeId = state.modeId;
      demyelination = state.sliderA / 100;
      speedFactor = state.sliderB / 100;
      highlight = state.toggleFlag;

      const myelinColor = modeId === 'ms' ? new THREE.Color(0x93c5fd) : new THREE.Color(0xfaf8f3);
      const plaqueColor = new THREE.Color(0xef4444);

      sheaths.forEach((s, idx) => {
        const isTarget = idx === 1 || idx === 2;
        if (isTarget) {
          s.mat.color.lerpColors(myelinColor, plaqueColor, demyelination * 0.75);
          s.mat.opacity = 0.92 - demyelination * 0.65;
          const r = 1 - demyelination * 0.42;
          s.mesh.scale.set(r, 1, r);
        } else {
          s.mat.color.copy(myelinColor);
          s.mat.opacity = 0.92;
          s.mesh.scale.set(1, 1, 1);
        }
      });

      immuneGroup.visible = demyelination > 0.15;
      immuneGroup.scale.setScalar(0.75 + demyelination * 0.45);
    };

    const tick = (_dt: number, elapsed: number) => {
      // Action potential slows across demyelinated gap
      const baseSpeed = 0.7 + speedFactor * 1.4;
      const slowPenalty = 1 - demyelination * 0.68;
      const phase = ((elapsed * baseSpeed * slowPenalty) % 2) / 2; // 0..1
      impulseRing.position.x = THREE.MathUtils.lerp(-2.0, 2.0, phase);
      const inGap = Math.abs(impulseRing.position.x) < 0.75;
      impulseMat.color.setHex(inGap && demyelination > 0.4 ? 0xf59e0b : highlight ? 0xc9a24b : 0x38bdf8);
    };

    return {
      updateState,
      tick,
      dispose: () => {},
    };
  },
};
