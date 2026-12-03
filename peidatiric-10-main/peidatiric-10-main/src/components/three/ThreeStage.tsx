import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Eye, RotateCcw, ChevronDown, ChevronUp, Info } from 'lucide-react';
import type { Sandbox3DConfig } from '../../types/lecture';
import { buildSceneForKey } from './builders';
import {
  disposeSceneResources,
  type PartMetadata,
  type Built3DScene,
} from './builders/dentalPrimitives';

interface ThreeStageProps {
  config: Sandbox3DConfig;
  isDark: boolean;
}

function detectSoftwareWebGL(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      const renderer = String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '');
      return /swiftshader|llvmpipe|software|mesa offscreen/i.test(renderer);
    }
  } catch {
    // Ignore extension restriction
  }
  return false;
}

export const ThreeStage: React.FC<ThreeStageProps> = ({ config, isDark }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [activeMode, setActiveMode] = useState<string>(config.modes[0]?.id ?? 'default');
  const [sliderValue, setSliderValue] = useState<number>(config.sliderDefault);
  const [activePresetId, setActivePresetId] = useState<string>(
    config.cameraPresets[0]?.id ?? 'front',
  );
  const [selectedPart, setSelectedPart] = useState<PartMetadata | null>(null);
  const [hudCollapsed, setHudCollapsed] = useState<boolean>(false);
  const [webglFailed, setWebglFailed] = useState<boolean>(false);
  const [statusReadout, setStatusReadout] = useState<string>('');

  const modeRef = useRef(activeMode);
  const sliderRef = useRef(sliderValue);
  const isDarkRef = useRef(isDark);
  const builtRef = useRef<Built3DScene | null>(null);
  const cameraTargetRef = useRef<{
    pos: THREE.Vector3;
    look: THREE.Vector3;
    lerping: boolean;
  }>({
    pos: new THREE.Vector3(...(config.cameraPresets[0]?.position ?? [0, 1.5, 5.5])),
    look: new THREE.Vector3(...(config.cameraPresets[0]?.target ?? [0, 0, 0])),
    lerping: false,
  });
  const requestRenderRef = useRef<() => void>(() => {});

  // Sync local interactive state whenever lecture/sandbox changes
  useEffect(() => {
    setActiveMode(config.modes[0]?.id ?? 'default');
    setSliderValue(config.sliderDefault);
    setActivePresetId(config.cameraPresets[0]?.id ?? 'front');
    setSelectedPart(null);
    cameraTargetRef.current = {
      pos: new THREE.Vector3(...(config.cameraPresets[0]?.position ?? [0, 1.5, 5.5])),
      look: new THREE.Vector3(...(config.cameraPresets[0]?.target ?? [0, 0, 0])),
      lerping: false,
    };
  }, [config]);

  useEffect(() => {
    modeRef.current = activeMode;
    if (builtRef.current) {
      setStatusReadout(builtRef.current.getStatusReadout(activeMode, sliderValue));
    }
    requestRenderRef.current();
  }, [activeMode, sliderValue]);

  useEffect(() => {
    sliderRef.current = sliderValue;
    if (builtRef.current) {
      setStatusReadout(builtRef.current.getStatusReadout(activeMode, sliderValue));
    }
    requestRenderRef.current();
  }, [sliderValue, activeMode]);

  useEffect(() => {
    isDarkRef.current = isDark;
    requestRenderRef.current();
  }, [isDark]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    setWebglFailed(false);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const gl = renderer.getContext();
    const isSoftwareGl = detectSoftwareWebGL(gl);

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1.5 : 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(isDarkRef.current ? 0x0b1f4d : 0xf4f1e8);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    const initPreset = config.cameraPresets[0] ?? {
      position: [0, 1.5, 5.5] as [number, number, number],
      target: [0, 0, 0] as [number, number, number],
    };
    camera.position.set(...initPreset.position);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.4;
    controls.maxDistance = 12;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.target.set(...initPreset.target);
    controls.update();

    // 3-point warm/cool clinical lighting
    const hemi = new THREE.HemisphereLight(0xfaf8f3, 0x1b3a8c, 0.55);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 2.2);
    keyLight.position.set(4.5, 6.5, 4.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0004;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 20;
      const d = 4.5;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xb8d0ff, 0.95);
    rimLight.position.set(-4.5, 3.0, -4.0);
    scene.add(rimLight);

    // Build clinical scene
    const built = buildSceneForKey(config.sceneKey, isDarkRef.current);
    builtRef.current = built;
    scene.add(built.root);
    setStatusReadout(built.getStatusReadout(modeRef.current, sliderRef.current));

    // Raycaster for interactive inspection of 3D parts
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(built.root.children, true);
      const hitWithInfo = hits.find((h) => h.object.userData?.partInfo);
      if (hitWithInfo) {
        setSelectedPart(hitWithInfo.object.userData.partInfo as PartMetadata);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let disposed = false;
    const clock = new THREE.Timer();

    const animate = () => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      clock.update();

      const elapsed = reduceMotion ? 0 : clock.getElapsed();
      scene.background = new THREE.Color(isDarkRef.current ? 0x0b1f4d : 0xf4f1e8);

      if (cameraTargetRef.current.lerping) {
        camera.position.lerp(cameraTargetRef.current.pos, 0.14);
        controls.target.lerp(cameraTargetRef.current.look, 0.14);
        if (
          camera.position.distanceTo(cameraTargetRef.current.pos) < 0.04 &&
          controls.target.distanceTo(cameraTargetRef.current.look) < 0.04
        ) {
          cameraTargetRef.current.lerping = false;
        }
      }

      built.update({
        mode: modeRef.current,
        slider: sliderRef.current,
        time: elapsed,
        isDark: isDarkRef.current,
      });

      controls.update();
      renderer.render(scene, camera);
    };

    requestRenderRef.current = () => {
      if (disposed) return;
      built.update({
        mode: modeRef.current,
        slider: sliderRef.current,
        time: clock.getElapsed(),
        isDark: isDarkRef.current,
      });
      renderer.render(scene, camera);
    };

    // Initial synchronous draw + loop
    animate();

    const ro = new ResizeObserver(() => {
      if (!container || disposed) return;
      const w = Math.max(container.clientWidth, 280);
      const h = Math.max(container.clientHeight, 280);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      clock.dispose();
      disposeSceneResources(scene);
      envTarget.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      builtRef.current = null;
    };
  }, [config]);

  const handlePresetClick = (presetId: string) => {
    const preset = config.cameraPresets.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(presetId);
    cameraTargetRef.current = {
      pos: new THREE.Vector3(...preset.position),
      look: new THREE.Vector3(...preset.target),
      lerping: true,
    };
  };

  const handleReset = () => {
    setActiveMode(config.modes[0]?.id ?? 'default');
    setSliderValue(config.sliderDefault);
    setSelectedPart(null);
    if (config.cameraPresets[0]) {
      handlePresetClick(config.cameraPresets[0].id);
    }
  };

  const currentModeObj = config.modes.find((m) => m.id === activeMode) ?? config.modes[0];

  return (
    <div className="rounded-xl border border-[#1B3A8C]/15 bg-white shadow-sm dark:border-[#C9A24B]/25 dark:bg-[#0B1F4D]">
      {/* Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E8EC] px-4 py-3 dark:border-[#1B3A8C]/40">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold tracking-widest text-[#C9A24B] uppercase dark:text-[#D8B45A]">
              3D Interactive Sandbox
            </span>
            <span className="text-xs text-[#1B3A8C]/40 dark:text-[#E6E8EC]/40">·</span>
            <span className="truncate text-xs font-medium text-[#1B3A8C] dark:text-[#E6E8EC]/80">
              {config.objectiveTag}
            </span>
          </div>
          <h3 className="text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
            {config.title}
          </h3>
          <p className="text-xs text-[#0B1F4D]/70 dark:text-[#E6E8EC]/70">
            {config.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#1B3A8C]/20 bg-[#FAF8F3] px-3 py-1.5 text-xs font-semibold text-[#1B3A8C] transition hover:border-[#C9A24B] hover:bg-[#C9A24B]/10 dark:border-[#C9A24B]/30 dark:bg-[#07122B] dark:text-[#FAF8F3]"
          aria-label={`Reset ${config.title}`}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset 3D View
        </button>
      </div>

      {/* 3D Viewport + Controls Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* WebGL Stage (65%) */}
        <div className="relative h-[360px] w-full overflow-hidden bg-[#F4F1E8] sm:h-[420px] lg:col-span-8 dark:bg-[#07122B]">
          {webglFailed ? (
            <div className="flex h-full flex-col items-center justify-center p-6 text-center">
              <Info className="mb-2 h-8 w-8 text-[#C9A24B]" />
              <p className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                WebGL Context Unavailable — Interactive Structural Summary
              </p>
              <p className="mt-1 max-w-md text-xs text-[#0B1F4D]/75 dark:text-[#E6E8EC]/75">
                {config.clinicalNote} Active simulation state: {statusReadout}
              </p>
            </div>
          ) : (
            <div
              ref={mountRef}
              className="h-full w-full cursor-grab active:cursor-grabbing"
              aria-label={`Interactive 3D scene for ${config.title}. Drag to orbit, scroll to zoom, click structures to inspect.`}
            />
          )}

          {/* Top-left concise live readout */}
          <div className="pointer-events-none absolute top-3 left-3 max-w-[78%] rounded-lg border border-[#1B3A8C]/20 bg-[#FAF8F3]/95 px-2.5 py-1.5 text-[11px] font-medium text-[#0B1F4D] shadow-sm dark:border-[#C9A24B]/30 dark:bg-[#07122B]/95 dark:text-[#FAF8F3]">
            <span className="font-mono-num font-semibold text-[#1B3A8C] dark:text-[#D8B45A]">
              {statusReadout}
            </span>
          </div>

          {/* Click-to-inspect anatomical callout */}
          {selectedPart && (
            <div
              className="absolute top-3 right-3 max-w-[230px] rounded-lg border border-[#C9A24B] bg-[#FAF8F3]/98 p-2.5 text-left shadow-md dark:bg-[#07122B]/98"
              role="status"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-bold text-[#1B3A8C] dark:text-[#D8B45A]">
                  {selectedPart.label}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedPart(null)}
                  className="text-[11px] font-bold text-[#0B1F4D]/60 hover:text-[#0B1F4D] dark:text-[#E6E8EC]/60"
                  aria-label="Close structure details"
                >
                  ×
                </button>
              </div>
              <p className="mt-1 text-[11px] leading-snug text-[#0B1F4D]/80 dark:text-[#E6E8EC]/85">
                {selectedPart.clinicalRole}
              </p>
            </div>
          )}

          {/* Bottom-center collapsible HUD dock (No backdrop-blur over WebGL) */}
          <div className="absolute bottom-2.5 left-1/2 z-10 w-[92%] max-w-[540px] -translate-x-1/2 rounded-[10px] border border-[#1B3A8C]/25 bg-[#FAF8F3]/96 px-3 py-2 shadow-md dark:border-[#C9A24B]/35 dark:bg-[#07122B]/96">
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">
                {config.cameraPresets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handlePresetClick(preset.id)}
                    className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold transition ${
                      activePresetId === preset.id
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#D8B45A] dark:text-[#07122B]'
                        : 'text-[#0B1F4D]/75 hover:bg-[#1B3A8C]/10 dark:text-[#E6E8EC]/80 dark:hover:bg-[#1B3A8C]/30'
                    }`}
                  >
                    <Eye className="h-3 w-3" />
                    {preset.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setHudCollapsed((c) => !c)}
                className="inline-flex items-center gap-0.5 rounded px-1.5 py-1 text-[11px] font-semibold text-[#1B3A8C] hover:bg-[#1B3A8C]/10 dark:text-[#D8B45A]"
                aria-label={hudCollapsed ? 'Expand 3D hint bar' : 'Collapse 3D hint bar'}
              >
                {hudCollapsed ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
            {!hudCollapsed && (
              <p className="mt-1 text-[10.5px] text-[#0B1F4D]/65 dark:text-[#E6E8EC]/65">
                Drag to orbit · Scroll to zoom · Click any 3D structure to inspect its pediatric clinical role.
              </p>
            )}
          </div>
        </div>

        {/* Control Deck (35%) */}
        <div className="flex flex-col justify-between gap-4 border-t border-[#E6E8EC] p-4 lg:col-span-4 lg:border-t-0 lg:border-l dark:border-[#1B3A8C]/40">
          <div className="space-y-4">
            {/* Mode Switcher */}
            <div>
              <span className="block text-[11px] font-bold tracking-wider text-[#1B3A8C] uppercase dark:text-[#D8B45A]">
                Clinical State / Model View
              </span>
              <div className="mt-2 grid grid-cols-1 gap-1.5">
                {config.modes.map((mode) => {
                  const selected = mode.id === activeMode;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setActiveMode(mode.id)}
                      className={`rounded-lg border px-3 py-2 text-left text-xs transition ${
                        selected
                          ? 'border-[#C9A24B] bg-[#1B3A8C] font-semibold text-white dark:bg-[#1B3A8C] dark:text-[#FAF8F3]'
                          : 'border-[#E6E8EC] bg-[#FAF8F3] font-medium text-[#0B1F4D] hover:border-[#1B3A8C]/40 dark:border-[#1B3A8C]/40 dark:bg-[#07122B] dark:text-[#E6E8EC]'
                      }`}
                    >
                      {mode.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Parameter Slider */}
            <div>
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor={`slider-${config.id}`}
                  className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3]"
                >
                  {config.sliderLabel}
                </label>
                <span className="font-mono-num font-semibold text-[#1B3A8C] dark:text-[#D8B45A]">
                  {sliderValue} {config.sliderUnit}
                </span>
              </div>
              <input
                id={`slider-${config.id}`}
                type="range"
                min={config.sliderMin}
                max={config.sliderMax}
                step={config.sliderStep}
                value={sliderValue}
                onChange={(e) => setSliderValue(Number(e.target.value))}
                className="pd-slider mt-2 w-full"
              />
              <div className="mt-1 flex justify-between text-[10px] text-[#0B1F4D]/55 dark:text-[#E6E8EC]/55">
                <span>
                  {config.sliderMin} {config.sliderUnit}
                </span>
                <span>
                  {config.sliderMax} {config.sliderUnit}
                </span>
              </div>
            </div>

            {/* Active Mode Summary */}
            {currentModeObj && (
              <div className="rounded-lg bg-[#FAF8F3] p-3 text-xs leading-relaxed text-[#0B1F4D]/85 dark:bg-[#07122B] dark:text-[#E6E8EC]/85">
                <p className="font-bold text-[#1B3A8C] dark:text-[#D8B45A]">
                  Visual Focus: {currentModeObj.label}
                </p>
                <p className="mt-1">{currentModeObj.summary}</p>
              </div>
            )}
          </div>

          <p className="border-t border-[#E6E8EC] pt-3 text-[11px] leading-snug text-[#0B1F4D]/70 dark:border-[#1B3A8C]/40 dark:text-[#E6E8EC]/70">
            <strong className="text-[#1B3A8C] dark:text-[#D8B45A]">Key Principle:</strong>{' '}
            {config.clinicalNote}
          </p>
        </div>
      </div>
    </div>
  );
};
