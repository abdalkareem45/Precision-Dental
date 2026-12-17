import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { ThreeSandboxConfig } from '../../types/lecture';
import { createOrthodonticMaterials, detectSoftwareWebGL } from '../../three/materials';
import {
  ControlValues,
  createSceneForConfig,
  SceneReadout,
} from '../../three/scenes';

interface ThreeSandboxCardProps {
  config: ThreeSandboxConfig;
  indexLabel: string;
  isDark: boolean;
}

export const ThreeSandboxCard: React.FC<ThreeSandboxCardProps> = ({
  config,
  indexLabel,
  isDark,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const initialValues = useMemo<ControlValues>(() => {
    const out: ControlValues = {};
    for (const c of config.controls) {
      out[c.id] = c.defaultValue;
    }
    return out;
  }, [config]);

  const clinicalTitle = config.title
    .replace(/\b3D\s+models?\b/gi, 'Clinical topics & cases')
    .replace(/\b(?:2D|3D(?!-Master)|Sandboxes?)\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  const [values, setValues] = useState<ControlValues>(initialValues);
  const [activePresetId, setActivePresetId] = useState<string>('default');
  const [readouts, setReadouts] = useState<SceneReadout[]>([]);
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [cameraResetTick, setCameraResetTick] = useState<number>(0);

  // Ref holds live values for RAF without rebuilding WebGL context
  const valuesRef = useRef<ControlValues>(values);
  valuesRef.current = values;

  const isDarkRef = useRef<boolean>(isDark);
  isDarkRef.current = isDark;

  const requestRenderRef = useRef<() => void>(() => {});
  const resetCamFnRef = useRef<() => void>(() => {});

  // Sync state when config changes
  useEffect(() => {
    setValues(initialValues);
    setActivePresetId('default');
  }, [initialValues]);

  // Mount Three.js WebGL context once per sandbox config
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        alpha: true,
      });
    } catch {
      setWebglError(
        'WebGL hardware/software context is unavailable in this browser session.'
      );
      return;
    }
    renderer.setClearColor(0x000000, 0);

    setWebglError(null);
    const isSoftware = detectSoftwareWebGL(renderer);
    const width = Math.max(300, container.clientWidth);
    const height = Math.max(260, container.clientHeight);

    renderer.setPixelRatio(isSoftware ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = !isSoftware;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.setAttribute('aria-label', `Clinical anatomy model: ${clinicalTitle || 'interactive model'}`);
    container.innerHTML = '';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = null;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(...config.cameraPreset.position);

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(...config.cameraPreset.target);
    controls.enableDamping = !isSoftware;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.6;
    controls.maxDistance = 16;
    controls.maxPolarAngle = Math.PI * 0.88;
    controls.update();

    resetCamFnRef.current = () => {
      camera.position.set(...config.cameraPreset.position);
      controls.target.set(...config.cameraPreset.target);
      controls.update();
      requestRenderRef.current();
    };

    // Lighting rig
    const hemi = new THREE.HemisphereLight(0xfaf8f3, 0x1b3a8c, 0.72);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.45);
    keyLight.position.set(5, 8, 6);
    if (!isSoftware) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
    }
    const rimLight = new THREE.DirectionalLight(0xc9a24b, 0.55);
    rimLight.position.set(-5, 3, -4);
    scene.add(hemi, keyLight, rimLight);

    // Subtle ground reference grid
    const grid = new THREE.GridHelper(
      12,
      16,
      isDarkRef.current ? 0x3b5eb5 : 0x1b3a8c,
      isDarkRef.current ? 0x132b66 : 0xd5dbe8
    );
    grid.position.y = -2.4;
    grid.material.opacity = 0.32;
    grid.material.transparent = true;
    scene.add(grid);

    const mats = createOrthodonticMaterials(isDarkRef.current);
    const handle = createSceneForConfig(config.sceneKind, config.mode, mats);
    scene.add(handle.root);

    // Initial update + readout
    const initReadouts = handle.update(valuesRef.current, 0, 0);
    setReadouts(initReadouts);

    let rafId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let frameThrottle = 0;
    let activeFrames = isSoftware ? 6 : 24;

    const renderFrame = (now: number) => {
      if (disposed || !renderer) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      scene.background = new THREE.Color(isDarkRef.current ? '#09193D' : '#EEF1F7');
      const nextReadouts = handle.update(valuesRef.current, dt, now / 1000);
      controls.update();
      renderer.render(scene, camera);

      frameThrottle++;
      if (frameThrottle % 6 === 0) {
        setReadouts(nextReadouts);
      }

      activeFrames--;
      if (activeFrames > 0) {
        rafId = requestAnimationFrame(renderFrame);
      } else {
        rafId = 0;
        setReadouts(nextReadouts);
      }
    };

    const wakeRender = (frames = isSoftware ? 4 : 28) => {
      if (disposed) return;
      activeFrames = Math.max(activeFrames, frames);
      if (rafId === 0) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    requestRenderRef.current = () => wakeRender();

    const onControlChange = () => wakeRender(isSoftware ? 2 : 16);
    controls.addEventListener('change', onControlChange);

    // ResizeObserver
    const ro = new ResizeObserver((entries) => {
      if (disposed || !renderer) return;
      for (const entry of entries) {
        const w = Math.max(260, entry.contentRect.width);
        const h = Math.max(240, entry.contentRect.height);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        wakeRender(3);
      }
    });
    ro.observe(container);

    wakeRender(isSoftware ? 4 : 22);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      handle.dispose();
      mats.dispose();
      grid.geometry.dispose();
      if (Array.isArray(grid.material)) {
        grid.material.forEach((m) => m.dispose());
      } else {
        grid.material.dispose();
      }
      envTarget.dispose();
      pmrem.dispose();
      renderer?.dispose();
      container.innerHTML = '';
    };
  }, [config]);

  // Wake renderer whenever values or dark theme change
  useEffect(() => {
    requestRenderRef.current();
  }, [values, isDark, cameraResetTick]);

  const handleControlChange = (id: string, val: number | boolean | string) => {
    setActivePresetId('custom');
    setValues((prev) => ({ ...prev, [id]: val }));
  };

  const handleApplyPreset = (presetId: string) => {
    const found = config.presets.find((p) => p.id === presetId);
    if (!found) return;
    setActivePresetId(presetId);
    setValues((prev) => ({ ...prev, ...found.values }));
  };

  const handleReset = () => {
    setValues(initialValues);
    setActivePresetId('default');
    resetCamFnRef.current();
    setCameraResetTick((t) => t + 1);
  };

  return (
    <section
      aria-label={clinicalTitle}
      data-lab-card
      className="lab-card model-card mx-auto w-full max-w-[1200px] rounded-xl border border-[#E6E8EC]/16 bg-[#0B1F4D] shadow-sm overflow-hidden flex flex-col"
    >
      <div className="px-4 py-4 border-b border-[#E6E8EC]/20 flex flex-wrap items-center justify-between gap-2 bg-[#071433]">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[13px] font-bold tracking-[0.12em] uppercase text-[#C9A24B]">
            <span>LAB {indexLabel} • CLINICAL {clinicalTitle.toUpperCase()} EXPLORER</span>
          </div>
          <h3 className="text-base font-bold text-[#FAF8F3] truncate">
            {clinicalTitle}
          </h3>
          <p className="text-sm text-[#E6E8EC]">
            {config.subtitle}
          </p>
        </div>
      </div>

      <div data-lab-card-body className="lab-card-body model-card-body">
      <div data-pd-viewport data-lab-stage data-model-stage className="sandbox-stage min-h-[380px]">
        {webglError ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
            <Eye className="w-8 h-8 text-[#C9A24B] mb-2" />
            <p className="text-sm font-semibold text-[#FAF8F3]">
              Clinical topic preview unavailable
            </p>
            <p className="text-sm text-[#E6E8EC] max-w-md mt-1">
              {webglError} {config.clinicalNote}
            </p>
          </div>
        ) : (
          <div ref={mountRef} className="w-full h-full" />
        )}
      </div>

      <aside data-model-controls className="model-card-controls min-w-0 space-y-3 rounded-lg border border-[#E6E8EC]/16 bg-[#071433] p-3">
        {readouts.length > 0 && (
          <div data-model-readouts className="space-y-2 p-3">
            {readouts.map((r) => (
              <div
                key={r.label}
                className="px-3 py-2 rounded-md bg-[rgba(7,20,51,0.92)] border border-[#C9A24B]/45 text-sm leading-relaxed"
              >
                <span className="text-[#E6E8EC] mr-1.5 font-medium">
                  {r.label}:
                </span>
                <span
                  className={`font-mono-tabular font-semibold ${
                    r.tone === 'warn'
                      ? 'text-[#D97757]'
                      : r.tone === 'accent'
                        ? 'text-[#C9A24B]'
                        : 'text-[#FAF8F3]'
                  }`}
                >
                  {r.value}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Collapsible bottom dock */}
          <div className="px-3 py-2 flex items-center justify-between gap-2 border-b border-[#E6E8EC]/80 dark:border-[#1B3A8C]/40">
            <div className="flex items-center gap-2 overflow-x-auto pd-scroll">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#C9A24B] shrink-0" />
              {config.presets.map((preset) => {
                const active = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleApplyPreset(preset.id)}
                    className={`min-h-[40px] min-w-0 max-w-full px-3 py-2 rounded border text-sm font-semibold whitespace-normal transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                        : 'bg-[#E6E8EC]/70 text-[#0B1F4D] hover:bg-[#1B3A8C]/10 dark:bg-[#102863] dark:text-[#E6E8EC] dark:hover:bg-[#1B3A8C]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setDockOpen((o) => !o)}
              className="p-1.5 rounded text-[#0B1F4D] dark:text-[#FAF8F3] hover:bg-[#1B3A8C]/10 cursor-pointer shrink-0"
              aria-expanded={dockOpen}
               aria-label={dockOpen ? 'Collapse interactive controls' : 'Expand interactive controls'}
            >
              {dockOpen ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronUp className="w-4 h-4" />
              )}
            </button>
          </div>

          {dockOpen && (
            <div className="p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-2.5">
              {config.controls.map((ctrl) => {
                const val = values[ctrl.id] ?? ctrl.defaultValue;
                if (ctrl.type === 'slider') {
                  const numVal = typeof val === 'number' ? val : ctrl.defaultValue;
                  return (
                    <label key={ctrl.id} className="flex flex-col gap-1 text-xs">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-[#0B1F4D] dark:text-[#E6E8EC]">
                          {ctrl.label}
                        </span>
                        <span className="font-mono-tabular font-semibold text-[#1B3A8C] dark:text-[#D9B764]">
                          {numVal}
                          {ctrl.unit ? ` ${ctrl.unit}` : ''}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={ctrl.min}
                        max={ctrl.max}
                        step={ctrl.step}
                        value={numVal}
                        onChange={(e) =>
                          handleControlChange(ctrl.id, parseFloat(e.target.value))
                        }
                        className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B] cursor-pointer"
                      />
                    </label>
                  );
                }

                if (ctrl.type === 'toggle') {
                  const checked = Boolean(val);
                  return (
                    <div key={ctrl.id} className="flex items-center justify-between gap-2 text-xs py-1">
                      <span className="font-semibold text-[#0B1F4D] dark:text-[#E6E8EC]">
                        {ctrl.label}
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={checked}
                        onClick={() => handleControlChange(ctrl.id, !checked)}
                        className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer ${
                          checked
                            ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                            : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#102863] dark:text-[#E6E8EC]'
                        }`}
                      >
                        {checked ? 'Active' : 'Off'}
                      </button>
                    </div>
                  );
                }

                const strVal = typeof val === 'string' ? val : ctrl.defaultValue;
                return (
                  <label key={ctrl.id} className="flex flex-col gap-1 text-xs">
                    <span className="font-semibold text-[#0B1F4D] dark:text-[#E6E8EC]">
                      {ctrl.label}
                    </span>
                    <select
                      value={strVal}
                      onChange={(e) => handleControlChange(ctrl.id, e.target.value)}
                      className="rounded-md border border-[#1B3A8C]/25 dark:border-[#C9A24B]/35 bg-white dark:bg-[#09193D] px-2.5 py-1.5 text-xs font-medium text-[#0B1F4D] dark:text-[#FAF8F3]"
                    >
                      {ctrl.options.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>
                );
              })}
            </div>
          )}
        <div className="rounded-lg border border-[#E6E8EC]/16 bg-[#071433] p-3 text-sm text-[#E6E8EC] leading-relaxed">
          <strong className="mr-1 text-[#C9A24B]">Clinical Insight:</strong>{config.clinicalNote}
        </div>
        </aside>
      </div>
    </section>
  );
};
