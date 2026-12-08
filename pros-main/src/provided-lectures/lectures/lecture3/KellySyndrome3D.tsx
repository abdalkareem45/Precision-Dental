import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport } from '../../components/three/ThreeViewport';
import { createDentalMaterials } from '../../components/three/dentalMaterials';
import { createArchRidgeGeometry, createToothCrownGroup } from '../../components/three/dentalGeometry';
import { CameraPreset, ThemeMode } from '../../types/lecture';
import { Pause, Play, RotateCcw } from 'lucide-react';

interface KellySyndrome3DProps {
  theme: ThemeMode;
}

const PRESETS: CameraPreset[] = [
  { id: 'sagittal', label: 'Lateral Sagittal', position: [8.4, 2.2, 2.2], target: [0, 0, 0] },
  { id: 'three-quarter', label: '3/4 View', position: [5.8, 3.8, 6.8], target: [0, 0, 0.2] },
  { id: 'anterior', label: 'Anterior', position: [0, 1.4, 8.6], target: [0, 0, 0.6] },
  { id: 'palatal', label: 'Palate & Tuberosity', position: [2.2, -5.2, 5.2], target: [0, 0.4, -0.4] },
];

const CYCLE_STAGES = [
  {
    id: 'a',
    threshold: 0,
    title: 'Stage a · Baseline Prosthesis & Proprioception',
    desc: 'Maxillary complete denture opposes mandibular anterior natural teeth & distal extension RPD; patient concentrates load anteriorly.',
  },
  {
    id: 'b',
    threshold: 25,
    title: 'Stage b · Anterior Maxillary Bone Loss & Flabby Tissue',
    desc: 'Excess anterior force resorbs anterior maxillary ridge, replacing bone with flabby tissue; labial flange irritates vestibule (epulis fissuratum).',
  },
  {
    id: 'c',
    threshold: 50,
    title: 'Stage c · Occlusal Plane Tilt & Mandibular RPD Resorption',
    desc: 'Occlusal plane tilts anteriorly upwards & posteriorly downwards; posterior mandibular distal extension ridge resorbs.',
  },
  {
    id: 'd',
    threshold: 75,
    title: 'Stage d · Tuberosity Downgrowth & Papillary Hyperplasia',
    desc: 'Fibrous overgrowth (downgrowth) of maxillary tuberosities & palatal papillary hyperplasia develop as VDO decreases.',
  },
  {
    id: 'e',
    threshold: 95,
    title: 'Stage e · Lower Anterior Supraeruption (Vicious Cycle)',
    desc: 'Disocclusion of lower anteriors causes them to super-erupt, intensifying anterior maxillary load & continuing Kelly’s syndrome.',
  },
];

export const KellySyndrome3D: React.FC<KellySyndrome3DProps> = ({ theme }) => {
  const [severity, setSeverity] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(false);
  const [showDenture, setShowDenture] = useState<boolean>(true);
  const [presetId, setPresetId] = useState<string>('sagittal');

  const stateRef = useRef({ severity: 0, playing: false, showDenture: true });
  stateRef.current = { severity, playing, showDenture };
  const requestRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    requestRenderRef.current?.();
  }, [severity, playing, showDenture]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setSeverity((prev) => {
        if (prev >= 100) {
          setPlaying(false);
          return 100;
        }
        return Math.min(100, prev + 2);
      });
    }, 90);
    return () => window.clearInterval(id);
  }, [playing]);

  const currentStage =
    [...CYCLE_STAGES].reverse().find((st) => severity >= st.threshold) ?? CYCLE_STAGES[0];

  const onMountScene = ({
    scene,
    requestRender,
  }: {
    scene: THREE.Scene;
    requestRender: () => void;
  }) => {
    requestRenderRef.current = requestRender;
    const mats = createDentalMaterials();

    const root = new THREE.Group();
    scene.add(root);

    // Maxillary Palate & Posterior Bone
    const maxRidge = new THREE.Mesh(
      createArchRidgeGeometry({ width: 2.45, depth: 2.85, ridgeHeight: 0.65, ridgeWidth: 0.6 }),
      mats.corticalBone
    );
    maxRidge.rotation.x = Math.PI;
    maxRidge.position.y = 1.65;
    root.add(maxRidge);

    // Anterior Maxillary Bone block (resorbs upward as severity climbs)
    const antMaxBone = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.72, 0.75), mats.corticalBone);
    antMaxBone.position.set(0, 1.28, 1.35);
    root.add(antMaxBone);

    // Flabby Anterior Tissue + Epulis Fissuratum fold
    const flabbyMax = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 1.45, 8, 14), mats.flabbyTissue);
    flabbyMax.rotation.z = Math.PI / 2;
    flabbyMax.position.set(0, 1.18, 1.38);
    root.add(flabbyMax);

    const epulisFold = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 1.3, 6, 12), mats.unattachedMucosa);
    epulisFold.rotation.z = Math.PI / 2;
    epulisFold.position.set(0, 1.48, 1.72);
    root.add(epulisFold);

    // Palatal Papillary Hyperplasia nodules
    const papNodes: THREE.Mesh[] = [];
    for (let i = 0; i < 8; i++) {
      const nod = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), mats.flabbyTissue);
      const angle = (i / 8) * Math.PI * 2;
      nod.position.set(Math.cos(angle) * 0.65, 1.35, -0.25 + Math.sin(angle) * 0.65);
      root.add(nod);
      papNodes.push(nod);
    }

    // Maxillary Tuberosities (enlarge downward as severity increases)
    const tuberosities: THREE.Mesh[] = [];
    [-1, 1].forEach((side) => {
      const tub = new THREE.Mesh(new THREE.SphereGeometry(0.38, 14, 12), mats.flabbyTissue);
      tub.position.set(side * 2.25, 1.15, -1.55);
      root.add(tub);
      tuberosities.push(tub);
    });

    // Upper Complete Denture Group (tilts anteriorly upwards, posteriorly downwards)
    const upperDenture = new THREE.Group();
    const uBase = new THREE.Mesh(
      createArchRidgeGeometry({ width: 2.5, depth: 2.9, ridgeHeight: 0.48, ridgeWidth: 0.72 }),
      mats.acrylicBaseTranslucent
    );
    uBase.rotation.x = Math.PI;
    uBase.position.y = 1.32;
    upperDenture.add(uBase);

    for (let i = -5; i <= 5; i++) {
      const t = i / 5.5;
      const x = t * 2.38;
      const z = 2.85 * (1 - t * t) - 1.3;
      const tooth = createToothCrownGroup({
        type: Math.abs(i) <= 1 ? 'incisor' : Math.abs(i) === 2 ? 'canine' : Math.abs(i) <= 4 ? 'premolar' : 'molar',
        width: Math.abs(i) <= 2 ? 0.34 : 0.44,
        height: 0.52,
        depth: Math.abs(i) <= 2 ? 0.28 : 0.48,
        material: mats.enamelTooth,
      });
      tooth.rotation.x = Math.PI;
      tooth.position.set(x, 0.85, z);
      upperDenture.add(tooth);
    }
    root.add(upperDenture);

    // Mandibular Basal Bone + Posterior Resorbing Distal Extension Ridges
    const mandBasal = new THREE.Mesh(
      createArchRidgeGeometry({ width: 2.6, depth: 3.0, ridgeHeight: 0.68, ridgeWidth: 0.68 }),
      mats.corticalBone
    );
    mandBasal.position.y = -1.65;
    root.add(mandBasal);

    const postMandRidges: THREE.Mesh[] = [];
    const rpdSaddles: THREE.Group[] = [];
    [-1, 1].forEach((side) => {
      const pRidge = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.58, 1.85), mats.trabecularBone);
      pRidge.position.set(side * 2.15, -0.95, -0.85);
      root.add(pRidge);
      postMandRidges.push(pRidge);

      const saddleGroup = new THREE.Group();
      const saddleBase = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.35, 1.8), mats.acrylicBase);
      saddleBase.position.set(side * 2.15, -0.65, -0.85);
      saddleGroup.add(saddleBase);

      [-0.25, -0.85, -1.45].forEach((zOff, idx) => {
        const pt = createToothCrownGroup({
          type: idx === 0 ? 'premolar' : 'molar',
          width: 0.42,
          height: 0.5,
          depth: 0.46,
          material: mats.enamelTooth,
        });
        pt.position.set(side * 2.15, -0.45, zOff);
        saddleGroup.add(pt);
      });
      root.add(saddleGroup);
      rpdSaddles.push(saddleGroup);
    });

    // Natural Mandibular Anterior Teeth (super-erupt upward as severity rises)
    const lowerAntGroup = new THREE.Group();
    for (let i = -2; i <= 2; i++) {
      const t = i / 5.5;
      const x = t * 2.38;
      const z = 2.85 * (1 - t * t) - 1.3;
      const natTooth = createToothCrownGroup({
        type: Math.abs(i) === 2 ? 'canine' : 'incisor',
        width: 0.32,
        height: 0.62,
        depth: 0.26,
        material: mats.enamelTooth,
      });
      natTooth.position.set(x, -0.92, z);
      lowerAntGroup.add(natTooth);
    }
    root.add(lowerAntGroup);

    // Occlusal Plane Reference Line
    const planeLineMat = new THREE.LineBasicMaterial({ color: 0xc9a24b });
    const planeLineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-2.6, 0, -2.0),
      new THREE.Vector3(0, 0, 1.8),
      new THREE.Vector3(2.6, 0, -2.0),
    ]);
    const planeLine = new THREE.Line(planeLineGeo, planeLineMat);
    root.add(planeLine);

    return {
      onFrame: () => {
        const s = stateRef.current;
        const k = s.severity / 100;

        // 1. Anterior maxillary resorption + flabby tissue + epulis
        antMaxBone.scale.y = Math.max(0.28, 1 - k * 0.72);
        antMaxBone.position.y = 1.28 + k * 0.26;
        flabbyMax.scale.setScalar(0.35 + k * 0.95);
        flabbyMax.visible = k > 0.12;
        epulisFold.scale.setScalar(0.35 + k * 0.9);
        epulisFold.visible = k > 0.2;

        // 2. Tuberosity downgrowth
        tuberosities.forEach((tub) => {
          tub.scale.set(1 + k * 0.3, 0.75 + k * 1.15, 1 + k * 0.3);
          tub.position.y = 1.15 - k * 0.42;
        });

        // 3. Papillary hyperplasia
        papNodes.forEach((n, idx) => {
          n.visible = k > 0.45;
          n.scale.setScalar(0.5 + k * (0.6 + (idx % 2) * 0.25));
        });

        // 4. Upper denture occlusal plane tilt (anteriorly up, posteriorly down)
        upperDenture.visible = s.showDenture;
        upperDenture.rotation.x = -k * 0.22; // tilts front upward (+Y at +Z) and back downward
        upperDenture.position.y = -k * 0.16; // VDO loss

        // 5. Lower distal extension resorption & RPD drop + lower anterior extrusion
        postMandRidges.forEach((pr) => {
          pr.scale.y = Math.max(0.32, 1 - k * 0.68);
          pr.position.y = -0.95 - k * 0.24;
        });
        rpdSaddles.forEach((sg) => {
          sg.position.y = -k * 0.36;
          sg.rotation.x = -k * 0.12;
        });

        lowerAntGroup.position.y = k * 0.44;
        lowerAntGroup.position.z = k * 0.14; // anterior shift

        planeLine.rotation.x = -k * 0.22;
        planeLine.position.y = 0.08 - k * 0.1;

        return false;
      },
      onDispose: () => {
        mats.dispose();
        planeLineMat.dispose();
      },
    };
  };

  return (
    <ThreeViewport
      theme={theme}
      presets={PRESETS}
      activePresetId={presetId}
      onSelectPreset={setPresetId}
      onMountScene={onMountScene}
      topLeftOverlay={
        <div className="space-y-1">
          <div className="text-xs font-semibold text-[#1B3A8C] dark:text-[#E2BE68]">
            {currentStage.title}
          </div>
          <p className="text-[11px] leading-snug text-[#4A5A78] dark:text-[#B8C5E0]">
            {currentStage.desc}
          </p>
          <p className="text-[10px] font-mono-num text-[#0B1F4D] dark:text-[#FAF8F3]">
            Occlusal Plane Tilt: +{(severity * 0.14).toFixed(1)}° · VDO Loss: -{(severity * 0.045).toFixed(1)} mm
          </p>
        </div>
      }
      dockContent={
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-6 space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              <label htmlFor="kelly-slider">Kelly’s Syndrome Progression (Stages a → e)</label>
              <span className="font-mono-num text-[#1B3A8C] dark:text-[#E2BE68]">{severity}%</span>
            </div>
            <input
              id="kelly-slider"
              type="range"
              min={0}
              max={100}
              value={severity}
              onChange={(e) => {
                setPlaying(false);
                setSeverity(Number(e.target.value));
              }}
              className="pd-slider w-full"
            />
          </div>

          <div className="md:col-span-6 flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                if (severity >= 100) setSeverity(0);
                setPlaying((p) => !p);
              }}
              className="min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-md bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D] inline-flex items-center gap-1.5 cursor-pointer"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{playing ? 'Pause Cycle' : 'Play Vicious Cycle'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setSeverity(0);
              }}
              className="min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-md border border-[#D8DCE6] dark:border-[#243E7D] inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={() => setShowDenture((v) => !v)}
              className="min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-md border border-[#D8DCE6] dark:border-[#243E7D] cursor-pointer"
            >
              {showDenture ? 'Denture: On' : 'Denture: Off'}
            </button>
          </div>
        </div>
      }
    />
  );
};
