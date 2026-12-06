import * as THREE from 'three';
import { createTrabecularTexture, tagInspectable } from '../../components/three/anatomyHelpers';
import type { Sandbox3DConfig, Sandbox3DState } from '../../types/lecture';

export const lec28TmjRa3D: Sandbox3DConfig = {
  id: 'lec28-3d-tmj-ra',
  title: 'Articulating TMJ in Rheumatoid Arthritis',
  subtitle: 'Contrast healthy TMJ vs acute widened inflammatory space vs chronic condylar flattening & osteopenia',
  badgeText: 'Lecture 28 · 3D Joint Biomechanics',
  modeLabel: 'TMJ Stage',
  modes: [
    {
      id: 'healthy',
      label: 'Healthy TMJ',
      summary: 'Smooth rounded mandibular condyle, intact biconcave articular disc & preserved joint space.',
    },
    {
      id: 'acute-ra',
      label: 'Acute RA Synovitis',
      summary: 'Synovial effusion WIDENS joint space initially, causing bilateral preauricular tenderness & morning stiffness.',
    },
    {
      id: 'chronic-ra',
      label: 'Chronic Erosion & Ankylosis',
      summary: 'Pannus narrows space → condylar head flattening/irregularity, osteoporotic ramus & anterior open bite risk.',
    },
  ],
  sliderALabel: 'Mandibular Opening Cycle',
  sliderBLabel: 'Synovial Pannus / Erosion Severity',
  toggleLabel: 'Insert Flat-Plane Occlusal Appliance',
  cameraPresets: [
    { id: 'sagittal', label: 'Sagittal Joint', position: [0.4, 1.3, 4.7], target: [0, 0.2, 0] },
    { id: 'iso', label: '3/4 Ramus', position: [3.6, 2.2, 4.0], target: [0, 0.1, 0] },
    { id: 'condyle', label: 'Condylar Head', position: [2.2, 1.4, 2.8], target: [0, 0.45, 0] },
  ],
  accessibleSummary:
    'Interactive 3D temporomandibular joint featuring the temporal glenoid fossa and articular eminence, biconcave articular disc, synovial capsule, mandibular condyle and ramus, articulating smoothly while demonstrating acute joint-space widening vs chronic condylar flattening and occlusal splint unloading.',
  buildScene: (scene) => {
    const root = new THREE.Group();
    scene.add(root);

    const boneTex = createTrabecularTexture('#EAE3CF', '#8D6E63', false);
    const temporalMat = new THREE.MeshStandardMaterial({ map: boneTex, color: 0xeae3cf, roughness: 0.62 });
    const condyleMat = new THREE.MeshStandardMaterial({ map: boneTex, color: 0xebe4d0, roughness: 0.58 });

    // Temporal Glenoid Fossa + Articular Eminence
    const fossaGroup = new THREE.Group();
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.48, 1.4), temporalMat);
    roof.position.set(0.1, 1.42, 0);
    const eminence = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.38, 18), temporalMat);
    eminence.rotation.x = Math.PI / 2;
    eminence.position.set(0.95, 1.05, 0);
    fossaGroup.add(roof, eminence);
    tagInspectable(
      fossaGroup,
      'glenoid-fossa',
      'Temporal Glenoid Fossa & Eminence',
      'Superior Articular Surface',
      'Condylar translation forward onto the articular eminence occurs during normal mouth opening; severely restricted in RA fibrous/bony ankylosis.'
    );
    root.add(fossaGroup);

    // Articular Disc
    const discMat = new THREE.MeshPhysicalMaterial({ color: 0x93c5fd, roughness: 0.35, clearcoat: 0.4 });
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.14, 20), discMat);
    disc.scale.set(1.15, 1, 0.9);
    disc.position.set(0, 0.92, 0);
    tagInspectable(
      disc,
      'articular-disc',
      'Articular Disc & Synovial Space',
      '40–80% RA Involvement',
      'Acute RA effusion widens the joint space; chronic destructive synovitis thins/perforates the disc and narrows the space.'
    );
    root.add(disc);

    // Synovial Pannus / Effusion Ring
    const pannusMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.55,
      roughness: 0.4,
    });
    const pannus = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.16, 12, 24), pannusMat);
    pannus.rotation.x = Math.PI / 2;
    pannus.position.set(0, 0.78, 0);
    root.add(pannus);

    // Articulating Condyle + Mandibular Ramus Pivot
    const jawPivot = new THREE.Group();
    jawPivot.position.set(0, 0.6, 0);

    const condyleHead = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 16), condyleMat);
    condyleHead.scale.set(0.85, 1.0, 1.12);
    condyleHead.position.set(0, 0, 0);
    tagInspectable(
      condyleHead,
      'condyle-head',
      'Mandibular Condyle',
      'Subchondral Erosion Target',
      'Chronic RA causes anterior/superior flattening of the condylar head, irregular cortical margins, and osteoporotic trabeculae.'
    );

    const ramus = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.85, 0.55), condyleMat);
    ramus.position.set(0.08, -1.05, 0);

    const bodyExtension = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.65, 0.52), condyleMat);
    bodyExtension.position.set(0.95, -1.65, 0);

    // Flat-Plane Occlusal Splint
    const splint = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 0.14, 0.62),
      new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.75,
        roughness: 0.1,
      })
    );
    splint.position.set(1.1, -1.25, 0);
    tagInspectable(
      splint,
      'occlusal-splint',
      'Flat-Plane Occlusal Appliance',
      'Conservative TMJ Unloading',
      'Reduces intra-articular loading alongside NSAIDs, occlusal equilibration, intra-articular steroids/PRP, or prosthetic joint replacement.'
    );

    jawPivot.add(condyleHead, ramus, bodyExtension, splint);
    root.add(jawPivot);

    let openAmt = 0.25;

    const updateState = (state: Sandbox3DState) => {
      openAmt = state.sliderA / 100;
      const severity = state.sliderB / 100;

      splint.visible = state.toggleFlag;
      // Rotate & slightly translate forward on opening
      jawPivot.rotation.z = -openAmt * 0.42;
      jawPivot.position.x = openAmt * 0.68;
      disc.position.x = openAmt * 0.42;

      if (state.modeId === 'healthy') {
        jawPivot.position.y = 0.58 - openAmt * 0.14;
        condyleHead.scale.set(0.85, 1.0, 1.12);
        condyleMat.color.setHex(0xebe4d0);
        pannus.visible = false;
        discMat.color.setHex(0x93c5fd);
      } else if (state.modeId === 'acute-ra') {
        // Widened space + red inflammatory effusion
        jawPivot.position.y = 0.42 - severity * 0.16 - openAmt * 0.1;
        condyleHead.scale.set(0.85, 1.0, 1.12);
        condyleMat.color.setHex(0xebe4d0);
        pannus.visible = true;
        pannus.scale.setScalar(0.85 + severity * 0.4);
        pannusMat.color.setHex(0xef4444);
        discMat.color.setHex(0xfca5a5);
      } else {
        // Chronic narrowed space + flattened condyle + osteoporotic hue
        jawPivot.position.y = 0.72 + severity * 0.14 - openAmt * 0.04; // Reduced motion
        condyleHead.scale.set(0.95, 0.72 - severity * 0.24, 1.12); // Flattened top
        condyleMat.color.lerpColors(new THREE.Color(0xebe4d0), new THREE.Color(0xbdb49c), severity);
        pannus.visible = true;
        pannus.scale.setScalar(0.65);
        pannusMat.color.setHex(0x991b1b);
        discMat.color.setHex(0x64748b);
      }
    };

    const tick = (_dt: number, elapsed: number) => {
      // Gentle respiratory/physiologic micro-motion when slider is > 0
      const breath = Math.sin(elapsed * 1.8) * 0.025;
      jawPivot.rotation.z = -openAmt * 0.42 + breath;
    };

    return {
      updateState,
      tick,
      dispose: () => {
        boneTex.dispose();
      },
    };
  },
};

export const lec28RaVsOaHands3D: Sandbox3DConfig = {
  id: 'lec28-3d-ra-vs-oa-joints',
  title: '3D Finger Joint Comparator: RA (Bouchard) vs OA (Heberden)',
  subtitle: 'Contrast symmetrical PIP synovitis (RA) against asymmetrical DIP osteophytes (OA)',
  badgeText: 'Lecture 28 · 3D Differential Joints',
  modeLabel: 'Comparison View',
  modes: [
    {
      id: 'split',
      label: 'Side-by-Side RA vs OA',
      summary: 'Left digit models RA (PIP Bouchard synovitis); Right digit models OA (DIP Heberden osteophytes).',
    },
    {
      id: 'ra-focus',
      label: 'RA (RF / Anti-CCP 80%)',
      summary: 'Symmetrical small-joint inflammatory synovitis sparing DIP; treated early with Methotrexate.',
    },
    {
      id: 'oa-focus',
      label: 'OA (Degenerative Wear)',
      summary: 'Asymmetrical cartilage loss & bony DIP Heberden spurs with non-inflammatory presentation.',
    },
  ],
  sliderALabel: 'Disease Progression / Node Size',
  sliderBLabel: 'Joint Flexion Test',
  toggleLabel: 'Transparent Synovial Capsule',
  cameraPresets: [
    { id: 'iso', label: 'Dorsal Hands', position: [3.2, 2.8, 4.2], target: [0, 0, 0] },
    { id: 'top', label: 'PIP vs DIP Alignment', position: [0, 5.2, 1.2], target: [0, 0, 0] },
    { id: 'side', label: 'Joint Profile', position: [4.6, 1.0, 0.2], target: [0, 0, 0] },
  ],
  accessibleSummary:
    'Interactive 3D finger phalanges (proximal, middle, and distal) comparing Rheumatoid Arthritis symmetrical PIP Bouchard synovial swelling with Osteoarthritis distal DIP Heberden bony osteophyte enlargement.',
  buildScene: (scene) => {
    const root = new THREE.Group();
    scene.add(root);

    const boneMat = new THREE.MeshStandardMaterial({ color: 0xeee7d5, roughness: 0.55 });

    const buildFinger = (xOffset: number, isRa: boolean) => {
      const grp = new THREE.Group();
      grp.position.set(xOffset, 0, 0);

      // Proximal Phalanx
      const prox = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 1.2, 14), boneMat);
      prox.rotation.x = Math.PI / 2;
      prox.position.set(0, 0, 1.15);

      // PIP Joint Pivot
      const pipPivot = new THREE.Group();
      pipPivot.position.set(0, 0, 0.5);
      const mid = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.95, 14), boneMat);
      mid.rotation.x = Math.PI / 2;
      mid.position.set(0, 0, -0.5);

      // PIP Swelling (Bouchard's Node / RA Synovitis)
      const pipMat = new THREE.MeshStandardMaterial({
        color: isRa ? 0xdc2626 : 0x94a3b8,
        transparent: true,
        opacity: 0.72,
      });
      const pipNode = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 14), pipMat);
      pipNode.position.set(0, 0, 0);
      tagInspectable(
        pipNode,
        isRa ? 'ra-pip' : 'oa-pip',
        isRa ? "Bouchard's Node (PIP Synovitis)" : 'OA PIP Joint',
        isRa ? 'Rheumatoid Arthritis Hallmark' : 'Secondary OA Involvement',
        isRa
          ? 'Symmetrical fusiform inflammatory swelling of MCP & PIP joints (spares DIP).'
          : 'OA primarily targets weight-bearing or distal joints rather than symmetrical MCP/PIP synovitis.'
      );

      // DIP Joint Pivot
      const dipPivot = new THREE.Group();
      dipPivot.position.set(0, 0, -1.0);
      const dist = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.72, 14), boneMat);
      dist.rotation.x = Math.PI / 2;
      dist.position.set(0, 0, -0.4);

      const dipMat = new THREE.MeshStandardMaterial({
        color: isRa ? 0x94a3b8 : 0xc9a24b,
        transparent: true,
        opacity: 0.85,
      });
      const dipNode = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), dipMat);
      dipNode.position.set(0, 0, 0);
      tagInspectable(
        dipNode,
        isRa ? 'ra-dip' : 'oa-dip',
        isRa ? 'RA Distal Interphalangeal (Spared)' : "Heberden's Node (DIP Osteophyte)",
        isRa ? 'Usually Spared in RA' : 'Osteoarthritis Hallmark',
        isRa
          ? 'DIP joints are characteristically spared in classic Rheumatoid Arthritis.'
          : 'Hard bony osteophyte enlargements at the DIP joint due to articular cartilage wear and tear.'
      );

      dipPivot.add(dist, dipNode);
      pipPivot.add(mid, pipNode, dipPivot);
      grp.add(prox, pipPivot);

      return { grp, pipPivot, dipPivot, pipNode, dipNode, pipMat, dipMat };
    };

    const raFinger = buildFinger(-0.95, true);
    const oaFinger = buildFinger(0.95, false);
    root.add(raFinger.grp, oaFinger.grp);

    const updateState = (state: Sandbox3DState) => {
      const sev = state.sliderA / 100;
      const flex = (state.sliderB / 100) * 0.55;

      raFinger.grp.visible = state.modeId !== 'oa-focus';
      oaFinger.grp.visible = state.modeId !== 'ra-focus';

      raFinger.grp.position.x = state.modeId === 'ra-focus' ? 0 : -0.95;
      oaFinger.grp.position.x = state.modeId === 'oa-focus' ? 0 : 0.95;

      raFinger.pipPivot.rotation.x = flex;
      raFinger.dipPivot.rotation.x = flex * 0.6;
      oaFinger.pipPivot.rotation.x = flex * 0.7;
      oaFinger.dipPivot.rotation.x = flex * 0.8;

      raFinger.pipNode.scale.setScalar(0.85 + sev * 0.75);
      raFinger.dipNode.scale.setScalar(0.65);
      oaFinger.pipNode.scale.setScalar(0.75 + sev * 0.2);
      oaFinger.dipNode.scale.setScalar(0.8 + sev * 0.85);

      const capOpacity = state.toggleFlag ? 0.42 : 0.85;
      raFinger.pipMat.opacity = capOpacity;
      oaFinger.dipMat.opacity = capOpacity;
    };

    return {
      updateState,
      dispose: () => {},
    };
  },
};
