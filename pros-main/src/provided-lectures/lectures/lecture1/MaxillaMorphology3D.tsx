import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport } from '../../components/three/ThreeViewport';
import { createDentalMaterials } from '../../components/three/dentalMaterials';
import { createArchRidgeGeometry } from '../../components/three/dentalGeometry';
import { CameraPreset, ThemeMode } from '../../types/lecture';

type MaxillaType = 'A' | 'B' | 'C' | 'D';

interface MaxillaMorphology3DProps {
  theme: ThemeMode;
}

const PRESETS: CameraPreset[] = [
  { id: 'palatal', label: 'Palatal View', position: [0, 7.6, 5.2], target: [0, -0.2, 0.2] },
  { id: 'post-malar', label: 'Post-Malar', position: [6.4, 2.2, -3.2], target: [1.8, -0.2, -1.3] },
  { id: 'anterior', label: 'Anterior', position: [0, 1.8, 8.2], target: [0, 0, 0.8] },
  { id: 'three-quarter', label: '3/4 View', position: [5.4, 4.8, 7.2], target: [0, 0, 0.2] },
];

const MAXILLA_SPECS: Record<
  MaxillaType,
  { title: string; acpClass: string; features: string }
> = {
  A: {
    title: 'Type A — Most Favorable Maxilla',
    acpClass: 'Class I / II',
    features:
      'Deep anterior labial & posterior buccal vestibules, well-defined tuberosities & hamular notches, palatal vault resists movement, no tori.',
  },
  B: {
    title: 'Type B — Posterior Vestibular & Tuberosity Loss',
    acpClass: 'Class II',
    features:
      'Loss of posterior buccal vestibule, poorly defined tuberosity & hamular notch; rounded palatal tori/exostoses do not affect posterior border.',
  },
  C: {
    title: 'Type C — Anterior Loss, Mobile Ridge & Coronoid Impingement',
    acpClass: 'Class III',
    features:
      'Loss of anterior labial vestibule, minimal palatal resistance, hyperplastic mobile anterior ridge, undercut tori, coronoid reduces post-malar space.',
  },
  D: {
    title: 'Type D — Severely Compromised Maxilla',
    acpClass: 'Class IV',
    features:
      'Loss of anterior labial & posterior buccal vestibules, flat non-resistant palate, tori interfering with posterior border, prominent anterior nasal spine.',
  },
};

export const MaxillaMorphology3D: React.FC<MaxillaMorphology3DProps> = ({ theme }) => {
  const [maxillaType, setMaxillaType] = useState<MaxillaType>('A');
  const [jawOpening, setJawOpening] = useState<number>(20);
  const [showDentureBase, setShowDentureBase] = useState<boolean>(false);
  const [presetId, setPresetId] = useState<string>('palatal');

  const stateRef = useRef({ maxillaType: 'A' as MaxillaType, jawOpening: 20, showDentureBase: false });
  stateRef.current = { maxillaType, jawOpening, showDentureBase };
  const requestRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    requestRenderRef.current?.();
  }, [maxillaType, jawOpening, showDentureBase]);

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

    // Palatal Vault Dome
    const palateGeo = new THREE.SphereGeometry(2.35, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.46);
    const palateMesh = new THREE.Mesh(palateGeo, mats.attachedMucosa);
    palateMesh.scale.set(1.02, 0.55, 1.18);
    palateMesh.position.set(0, -0.35, -0.15);
    palateMesh.receiveShadow = true;
    root.add(palateMesh);

    // Maxillary Alveolar Ridge
    const ridgeGeo = createArchRidgeGeometry({
      width: 2.55,
      depth: 2.95,
      ridgeHeight: 0.72,
      ridgeWidth: 0.65,
    });
    const ridgeMesh = new THREE.Mesh(ridgeGeo, mats.attachedMucosa);
    ridgeMesh.position.y = -0.35;
    ridgeMesh.castShadow = true;
    ridgeMesh.receiveShadow = true;
    root.add(ridgeMesh);

    // Left & Right Maxillary Tuberosities + Hamular Notch markers
    const tuberosities: THREE.Mesh[] = [];
    const hamularNotches: THREE.Mesh[] = [];
    [-1, 1].forEach((side) => {
      const tub = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 12), mats.attachedMucosa);
      tub.scale.set(0.95, 0.85, 1.25);
      tub.position.set(side * 2.45, 0.12, -1.65);
      tub.castShadow = true;
      root.add(tub);
      tuberosities.push(tub);

      const notch = new THREE.Mesh(
        new THREE.TorusGeometry(0.24, 0.055, 8, 16, Math.PI),
        mats.precisionGold
      );
      notch.rotation.x = Math.PI / 2;
      notch.position.set(side * 2.42, 0.05, -2.18);
      root.add(notch);
      hamularNotches.push(notch);
    });

    // Anterior Nasal Spine (prominent in Type D)
    const nasSpine = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.65, 10), mats.corticalBone);
    nasSpine.rotation.x = -Math.PI / 2.2;
    nasSpine.position.set(0, 0.02, 1.98);
    root.add(nasSpine);

    // Hyperplastic mobile anterior ridge tissue (Type C & D)
    const flabbyAnt = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.18, 12, 24, Math.PI * 0.42),
      mats.flabbyTissue
    );
    flabbyAnt.rotation.x = Math.PI / 2;
    flabbyAnt.rotation.z = Math.PI * 0.29;
    flabbyAnt.position.set(0, 0.28, 0.72);
    root.add(flabbyAnt);

    // Palatal Torus (Type B rounded, Type C undercut, Type D interferes posteriorly)
    const torusMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.9, 8, 16), mats.corticalBone);
    torusMesh.rotation.x = Math.PI / 2;
    torusMesh.position.set(0, 0.35, -0.35);
    root.add(torusMesh);

    // Animated Coronoid Processes flanking the post-malar space
    const coronoids: THREE.Mesh[] = [];
    [-1, 1].forEach((side) => {
      const cor = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.15, 12), mats.corticalBone);
      cor.position.set(side * 3.15, -0.45, -1.65);
      cor.rotation.z = side * 0.22;
      cor.rotation.x = 0.28;
      root.add(cor);
      coronoids.push(cor);
    });

    // Translucent Maxillary Denture Base Overlay
    const dentureOverlay = new THREE.Group();
    const dPalate = new THREE.Mesh(
      new THREE.SphereGeometry(2.42, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.44),
      mats.acrylicBaseTranslucent
    );
    dPalate.scale.set(1.03, 0.56, 1.18);
    dPalate.position.set(0, -0.25, -0.15);
    dentureOverlay.add(dPalate);
    root.add(dentureOverlay);

    let vaultScale = 0.55;

    return {
      onFrame: (dt: number) => {
        const s = stateRef.current;
        const targetVault =
          s.maxillaType === 'A' ? 0.62 : s.maxillaType === 'B' ? 0.46 : s.maxillaType === 'C' ? 0.24 : 0.08;
        const prev = vaultScale;
        vaultScale = THREE.MathUtils.damp(vaultScale, targetVault, 8, dt);

        palateMesh.scale.y = vaultScale;
        ridgeMesh.scale.y = 0.35 + vaultScale * 1.15;

        // Tuberosities & Hamular notches shrink as maxilla worsens
        const tubScale = s.maxillaType === 'A' ? 1.0 : s.maxillaType === 'B' ? 0.6 : s.maxillaType === 'C' ? 0.52 : 0.35;
        tuberosities.forEach((t) => t.scale.set(tubScale, tubScale * 0.85, tubScale * 1.25));
        hamularNotches.forEach((n) => {
          n.visible = s.maxillaType === 'A' || s.maxillaType === 'B';
          n.scale.setScalar(s.maxillaType === 'A' ? 1 : 0.65);
        });

        // Torus configuration
        torusMesh.visible = s.maxillaType !== 'A';
        if (s.maxillaType === 'B') {
          torusMesh.position.set(0, 0.16, -0.1);
          torusMesh.scale.set(0.85, 0.75, 0.75);
        } else if (s.maxillaType === 'C') {
          torusMesh.position.set(0, 0.05, -0.1);
          torusMesh.scale.set(1.1, 0.9, 1.05);
        } else if (s.maxillaType === 'D') {
          torusMesh.position.set(0, -0.05, -1.05);
          torusMesh.scale.set(1.3, 1.25, 1.0);
        }

        flabbyAnt.visible = s.maxillaType === 'C' || s.maxillaType === 'D';
        nasSpine.visible = s.maxillaType === 'D';

        // Coronoid encroachment into post-malar space during opening/excursion
        const openNorm = s.jawOpening / 100;
        const medialInward = s.maxillaType === 'C' || s.maxillaType === 'D' ? 0.55 : 0.15;
        coronoids.forEach((cor, idx) => {
          const side = idx === 0 ? -1 : 1;
          cor.position.x = side * (3.25 - openNorm * medialInward);
          cor.position.z = -1.9 + openNorm * 0.85;
          cor.position.y = -0.7 + openNorm * 0.52;
        });

        dentureOverlay.visible = s.showDentureBase;

        return Math.abs(prev - vaultScale) > 0.002;
      },
      onDispose: () => {
        mats.dispose();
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
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1B3A8C] dark:text-[#E2BE68]">
            <span>{MAXILLA_SPECS[maxillaType].title}</span>
          </div>
          <p className="text-[11px] font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
            ACP Mapping: {MAXILLA_SPECS[maxillaType].acpClass}
          </p>
          <p className="text-[11px] leading-snug text-[#4A5A78] dark:text-[#B8C5E0]">
            {MAXILLA_SPECS[maxillaType].features}
          </p>
        </div>
      }
      dockContent={
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-5 space-y-1">
            <span className="block text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              Maxillary Residual Ridge Morphology
            </span>
            <div className="flex items-center gap-1.5">
              {(['A', 'B', 'C', 'D'] as MaxillaType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setMaxillaType(t)}
                  className={`flex-1 min-h-[38px] text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                    maxillaType === t
                      ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D] dark:border-[#C9A24B]'
                      : 'bg-[#FAF8F3] dark:bg-[#081533] text-[#0B1F4D] dark:text-[#FAF8F3] border-[#D8DCE6] dark:border-[#243E7D]'
                  }`}
                >
                  Type {t}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-5 space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              <label htmlFor="lec1-coronoid-slider">Mandibular Opening (Post-Malar Space)</label>
              <span className="font-mono-num text-[#1B3A8C] dark:text-[#E2BE68]">
                {jawOpening}%
              </span>
            </div>
            <input
              id="lec1-coronoid-slider"
              type="range"
              min={0}
              max={100}
              value={jawOpening}
              onChange={(e) => setJawOpening(Number(e.target.value))}
              className="pd-slider w-full"
            />
          </div>

          <div className="md:col-span-2 flex justify-end">
            <button
              type="button"
              onClick={() => setShowDentureBase((v) => !v)}
              className={`w-full min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                showDentureBase
                  ? 'bg-[#C9A24B] border-[#C9A24B] text-[#0B1F4D]'
                  : 'bg-[#FAF8F3] dark:bg-[#081533] border-[#D8DCE6] dark:border-[#243E7D] text-[#0B1F4D] dark:text-[#FAF8F3]'
              }`}
            >
              {showDentureBase ? 'Base Overlay: On' : 'Base Overlay: Off'}
            </button>
          </div>
        </div>
      }
    />
  );
};
