import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport, type CameraPreset, type ThreeSceneContext } from '../dental3d/ThreeViewport';
import {
  createDentalMaterials,
  createSculptedCrownGeometry,
  createToothRootGroup,
} from '../dental3d/toothGeometry';
import { SandboxShell } from '../SandboxShell';
import type { ThemeMode } from '../../types/lecture';

type RootCompareId =
  | 'elliptic-vs-circular'
  | 'parallel-vs-conical'
  | 'curved-vs-taper'
  | 'separated-vs-conjoined';

interface CompareSpec {
  id: RootCompareId;
  title: string;
  favorableLabel: string;
  unfavorableLabel: string;
  explanation: string;
}

const COMPARISONS: CompareSpec[] = [
  {
    id: 'elliptic-vs-circular',
    title: 'Cross-Section: Elliptic vs. Circular',
    favorableLabel: 'Wider Labiolingually (Elliptic)',
    unfavorableLabel: 'Circular Cross-Section',
    explanation:
      'A root wider labiolingually than mesiodistally with an elliptic cross-section resists buccolingual and rotational occlusal forces far better than a circular root of equal surface area.',
  },
  {
    id: 'parallel-vs-conical',
    title: 'Wall Form: Parallel Grooved vs. Conical',
    favorableLabel: 'Parallel-Sided + Depressions',
    unfavorableLabel: 'Smooth-Sided Conical',
    explanation:
      'Parallel-sided roots with developmental depressions resist occlusal torque; smooth-sided conical roots are limited to short-span bridges only if other factors are optimal.',
  },
  {
    id: 'curved-vs-taper',
    title: 'Apex Form: Apical Curvature vs. Perfect Taper',
    favorableLabel: 'Irregular / Apical Curvature',
    unfavorableLabel: 'Nearly Perfect Straight Taper',
    explanation:
      'A single-rooted tooth with irregular configuration or curvature in the apical third provides better mechanical anchorage than a nearly perfect straight taper.',
  },
  {
    id: 'separated-vs-conjoined',
    title: 'Multi-Rooted: Separated vs. Conjoined',
    favorableLabel: 'Separated Divergent Roots',
    unfavorableLabel: 'Conjoined / Fused Roots',
    explanation:
      'Multi-rooted teeth with widely separated roots distribute occlusal loads across a broader alveolar base than single-rooted or conjoined-root teeth.',
  },
];

const PRESETS: CameraPreset[] = [
  { id: 'iso', label: 'Isometric', position: [0.5, 2.2, 5.8], target: [0, -0.3, 0] },
  { id: 'apical', label: 'Cross-Section / Apex', position: [0, -3.8, 3.8], target: [0, -0.8, 0] },
  { id: 'buccal', label: 'Buccal', position: [0, 0.2, 6.2], target: [0, -0.3, 0] },
];

interface Props {
  theme: ThemeMode;
}

export const RootConfig3DSandbox: React.FC<Props> = ({ theme }) => {
  const [comparison, setComparison] = useState<RootCompareId>('elliptic-vs-circular');
  const [forceLoad, setForceLoad] = useState<number>(45);
  const [showSocket, setShowSocket] = useState<boolean>(true);

  const stateRef = useRef({
    comparison,
    forceLoad,
    showSocket,
    currentTiltFav: 0,
    currentTiltUnfav: 0,
  });
  stateRef.current.comparison = comparison;
  stateRef.current.forceLoad = forceLoad;
  stateRef.current.showSocket = showSocket;

  const refs = useRef<{
    ctx: ThreeSceneContext;
    pairs: Record<RootCompareId, { fav: THREE.Group; unfav: THREE.Group }>;
    sockets: THREE.Mesh[];
  } | null>(null);

  useEffect(() => {
    const r = refs.current;
    if (!r) return;
    (Object.keys(r.pairs) as RootCompareId[]).forEach((k) => {
      const vis = k === comparison;
      r.pairs[k].fav.visible = vis;
      r.pairs[k].unfav.visible = vis;
    });
    r.sockets.forEach((s) => {
      s.visible = showSocket;
    });
    r.ctx.requestRender();
  }, [comparison, showSocket, forceLoad]);

  const handleInitScene = (ctx: ThreeSceneContext) => {
    const mats = createDentalMaterials(ctx.isSoftwareGl);
    const { rootGroup } = ctx;

    const sockets: THREE.Mesh[] = [];
    [-1.4, 1.4].forEach((px) => {
      const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.85, 2.0, 28), mats.alveolarBone);
      sock.position.set(px, -0.95, 0);
      sock.renderOrder = 5;
      sockets.push(sock);
      rootGroup.add(sock);
    });

    const buildToothUnit = (
      rootType: Parameters<typeof createToothRootGroup>[0],
      xPos: number
    ) => {
      const g = new THREE.Group();
      g.position.set(xPos, 0.05, 0);
      const root = createToothRootGroup(rootType, mats.rootCementum);
      const crown = new THREE.Mesh(createSculptedCrownGeometry(1.02, 1.15, 0.98), mats.enamel);
      crown.castShadow = true;
      g.add(root, crown);
      return g;
    };

    const pairs: Record<RootCompareId, { fav: THREE.Group; unfav: THREE.Group }> = {
      'elliptic-vs-circular': {
        fav: buildToothUnit('elliptic', -1.4),
        unfav: buildToothUnit('circular', 1.4),
      },
      'parallel-vs-conical': {
        fav: buildToothUnit('parallel-grooved', -1.4),
        unfav: buildToothUnit('conical', 1.4),
      },
      'curved-vs-taper': {
        fav: buildToothUnit('curved-apex', -1.4),
        unfav: buildToothUnit('conical', 1.4),
      },
      'separated-vs-conjoined': {
        fav: buildToothUnit('multi-separated', -1.4),
        unfav: buildToothUnit('multi-conjoined', 1.4),
      },
    };

    (Object.keys(pairs) as RootCompareId[]).forEach((k) => {
      const vis = k === stateRef.current.comparison;
      pairs[k].fav.visible = vis;
      pairs[k].unfav.visible = vis;
      rootGroup.add(pairs[k].fav, pairs[k].unfav);
    });

    refs.current = { ctx, pairs, sockets };
    return () => {
      refs.current = null;
    };
  };

  const handleUpdateScene = (ctx: ThreeSceneContext, _elapsed: number, delta: number) => {
    const r = refs.current;
    if (!r) return;
    const norm = stateRef.current.forceLoad / 100;
    const targetFav = norm * 0.04; // Favorable root barely tilts
    const targetUnfav = norm * 0.24; // Unfavorable conical/circular root deflects substantially

    const nextFav = THREE.MathUtils.damp(stateRef.current.currentTiltFav, targetFav, 9, delta);
    const nextUnfav = THREE.MathUtils.damp(stateRef.current.currentTiltUnfav, targetUnfav, 9, delta);
    stateRef.current.currentTiltFav = nextFav;
    stateRef.current.currentTiltUnfav = nextUnfav;

    const activePair = r.pairs[stateRef.current.comparison];
    if (activePair) {
      activePair.fav.rotation.x = nextFav;
      activePair.unfav.rotation.x = nextUnfav;
    }

    if (Math.abs(targetFav - nextFav) > 0.002 || Math.abs(targetUnfav - nextUnfav) > 0.002) {
      ctx.requestRender();
    }
  };

  const spec = COMPARISONS.find((c) => c.id === comparison) || COMPARISONS[0];

  return (
    <SandboxShell
      indexLabel="Lab 3.1"
      modeLabel="3D Interactive Sandbox"
      title="Root Configuration & Occlusal Stability Comparator"
      subtitle="Compare favorable (left) vs. unfavorable (right) root shapes in 3D and apply lateral occlusal torque to observe socket stability."
      footerNote="Source: Lecture 3, pp. 5–6 (Factors Related to Root — Root Configuration)."
      stage={
        <ThreeViewport
          theme={theme}
          presets={PRESETS}
          initialPresetId="iso"
          titleBadge={`Left: ${spec.favorableLabel} · Right: ${spec.unfavorableLabel}`}
          onInitScene={handleInitScene}
          onUpdateScene={handleUpdateScene}
          triggerRenderKey={`${comparison}-${forceLoad}-${showSocket}`}
          dockContent={
            <button
              type="button"
              onClick={() => setShowSocket((v) => !v)}
              className={`min-h-[34px] px-3 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showSocket
                  ? 'bg-[#C9A24B] text-[#0B1F4D]'
                  : 'bg-[#F1F3F7] text-[#28385E] dark:bg-[#14254D] dark:text-[#D5DFF5]'
              }`}
            >
              {showSocket ? 'Alveolar Socket: Visible' : 'Alveolar Socket: Hidden'}
            </button>
          }
        />
      }
      controls={
        <div className="flex flex-col justify-between h-full gap-4">
          <div className="space-y-4">
            <div className="space-y-1.5">
              {COMPARISONS.map((c) => {
                const active = c.id === comparison;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setComparison(c.id)}
                    className={`w-full min-h-[40px] px-3 py-2 rounded-lg text-xs font-semibold text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                        : 'bg-[#F4F5F8] text-[#0B1F4D] hover:bg-[#E6E8EC] dark:bg-[#132347] dark:text-[#DDE5F7]'
                    }`}
                  >
                    {c.title}
                  </button>
                );
              })}
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#E9EDF5] mb-1">
                <label htmlFor="l3-root-torque">Buccolingual Lateral Force</label>
                <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#E6C675]">
                  {forceLoad}%
                </span>
              </div>
              <input
                id="l3-root-torque"
                type="range"
                min={0}
                max={100}
                step={1}
                value={forceLoad}
                onChange={(e) => setForceLoad(parseInt(e.target.value, 10))}
                className="pd-slider"
              />
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-[#FAF8F3] dark:bg-[#08132B] border border-[#E6E8EC] dark:border-[#1E3361] space-y-1.5 text-xs">
            <div className="flex items-center justify-between font-bold">
              <span className="text-emerald-700 dark:text-emerald-400">Left: {spec.favorableLabel}</span>
              <span className="text-rose-700 dark:text-rose-400">Right: {spec.unfavorableLabel}</span>
            </div>
            <p className="text-[#0B1F4D] dark:text-[#E5EAF5] leading-relaxed">
              {spec.explanation}
            </p>
          </div>
        </div>
      }
    />
  );
};
