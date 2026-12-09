import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Layers, Maximize2, Minimize2, RotateCcw, Sparkles } from 'lucide-react';
import { Sandbox3DSpec } from '../../types/lecture';
import { buildBiofilmMicrobiologyScene, buildHygieneErgonomicsScene } from './buildersBiofilmAndHygiene';
import { buildCounselingDietEcologyScene, buildSalivaFluorideSystemicScene } from './buildersSystemicAndEcology';
import { buildLaserOpticsScene, buildToothCariesCrystalScene } from './buildersToothAndLaser';
import { BuiltDentalScene, createGridFloorTexture, createRadialShadowTexture } from './sceneMaterials';

interface ThreeSandboxViewportProps {
  spec: Sandbox3DSpec;
  isDark: boolean;
}

const _raycaster = new THREE.Raycaster();
const _pointer = new THREE.Vector2();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createSceneByFamily(spec: Sandbox3DSpec, isSoftwareGl: boolean): BuiltDentalScene {
  switch (spec.family) {
    case 'tooth-caries-crystal':
      return buildToothCariesCrystalScene(isSoftwareGl);
    case 'laser-optics':
      return buildLaserOpticsScene();
    case 'biofilm-microbiology':
      return buildBiofilmMicrobiologyScene();
    case 'hygiene-ergonomics':
      return buildHygieneErgonomicsScene();
    case 'saliva-fluoride-systemic':
      return buildSalivaFluorideSystemicScene();
    case 'counseling-diet-ecology':
    default:
      return buildCounselingDietEcologyScene();
  }
}

export const ThreeSandboxViewport: React.FC<ThreeSandboxViewportProps> = ({ spec, isDark }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [primaryVal, setPrimaryVal] = useState<number>(spec.slider.defaultValue);
  const [secondaryVal, setSecondaryVal] = useState<number>(spec.secondarySlider?.defaultValue ?? 50);
  const [activeMode, setActiveMode] = useState<string>(spec.modes[0]?.id ?? 'default');
  const [exploded, setExploded] = useState<boolean>(false);
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [selectedPartKey, setSelectedPartKey] = useState<string | null>(null);
  const [webglError, setWebglError] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen]);

  // Keep mutable simulation parameters in refs so React UI changes never tear down WebGL
  const stateRef = useRef({
    variant: spec.variant,
    mode: activeMode,
    primary: primaryVal,
    secondary: secondaryVal,
    exploded,
    isDark,
  });

  const resetCamTriggerRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    setPrimaryVal(spec.slider.defaultValue);
    setSecondaryVal(spec.secondarySlider?.defaultValue ?? 50);
    setActiveMode(spec.modes[0]?.id ?? 'default');
    setExploded(false);
    setSelectedPartKey(null);
  }, [spec]);

  useEffect(() => {
    stateRef.current = {
      variant: spec.variant,
      mode: activeMode,
      primary: primaryVal,
      secondary: secondaryVal,
      exploded,
      isDark,
    };
  }, [spec.variant, activeMode, primaryVal, secondaryVal, exploded, isDark]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglError(true);
      return;
    }

    setWebglError(false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 260);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const bgLight = new THREE.Color(0xf6f3eb);
    const bgDark = new THREE.Color(0x0b193c);
    scene.background = stateRef.current.isDark ? bgDark : bgLight;
    scene.fog = new THREE.FogExp2(stateRef.current.isDark ? 0x0b193c : 0xf6f3eb, 0.045);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    const defaultCamPos = new THREE.Vector3(3.4, 2.35, 4.35);
    camera.position.copy(defaultCamPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.2;
    controls.maxDistance = 9.0;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.target.set(0, 0.15, 0);
    controls.update();

    resetCamTriggerRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.set(0, 0.15, 0);
      controls.update();
    };

    // Balanced 3-point studio lighting
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x3b2f2f, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.85);
    keyLight.position.set(4.5, 6.5, 4.0);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.85);
    rimLight.position.set(-4.5, 3.0, -4.0);
    scene.add(rimLight);

    // Contact shadow & grounded subtle stage disc
    const shadowTex = createRadialShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 4.4),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.7 }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.84;
    scene.add(shadowPlane);

    const gridTex = createGridFloorTexture(stateRef.current.isDark);
    const stageMat = new THREE.MeshStandardMaterial({ map: gridTex, roughness: 0.88, metalness: 0.05 });
    const stageDisc = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 0.08, 48), stageMat);
    stageDisc.position.y = -1.91;
    stageDisc.receiveShadow = true;
    scene.add(stageDisc);

    // Build domain-specific 3D dental assembly
    const built = createSceneByFamily(spec, isSoftwareGl);
    scene.add(built.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycaster inspection on tap/click (distinguish click from orbit drag)
    let pointerDownX = 0;
    let pointerDownY = 0;
    const onPointerDown = (e: PointerEvent) => {
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
      if (moved > 8) return;
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_pointer, camera);
      const hits = _raycaster.intersectObjects(built.interactables, true);
      if (hits.length > 0) {
        const key = hits[0].object.userData.partKey as string | undefined;
        if (key) {
          setSelectedPartKey(key);
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      setWebglError(true);
    };
    const onContextRestored = () => {
      setWebglError(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 280);
      const h = Math.max(container.clientHeight, 240);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    const clock = new THREE.Timer();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      clock.update();
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsed();
      const st = stateRef.current;

      scene.background = st.isDark ? bgDark : bgLight;
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(st.isDark ? bgDark : bgLight);
      }

      built.update({
        variant: st.variant,
        mode: st.mode,
        primary: st.primary,
        secondary: st.secondary,
        exploded: st.exploded,
        elapsed,
        delta,
        isDark: st.isDark,
      });

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      clock.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      built.dispose();
      shadowPlane.geometry.dispose();
      (shadowPlane.material as THREE.Material).dispose();
      shadowTex.dispose();
      stageDisc.geometry.dispose();
      stageMat.dispose();
      gridTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      resetCamTriggerRef.current = null;
    };
  }, [spec]);

  const inspectorEntries = Object.entries(spec.partInspectorNotes);
  const activeInspectorText =
    selectedPartKey && spec.partInspectorNotes[selectedPartKey]
      ? spec.partInspectorNotes[selectedPartKey]
      : inspectorEntries[0]?.[1] ?? spec.learningGoal;

  return (
    <div
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 flex h-dvh w-screen flex-col bg-white dark:bg-[#162E6E]'
          : 'rounded-2xl border border-[#0B1F4D]/12 dark:border-[#C9A24B]/25 bg-white dark:bg-[#162E6E] overflow-hidden shadow-sm'
      }
    >
      {/* Header strip above canvas (zero occlusion) */}
      <div className="px-4 py-3 sm:px-5 border-b border-[#0B1F4D]/10 dark:border-white/12 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#DFBE72]">
            <span>Clinical Case Model</span>
            <span aria-hidden="true">·</span>
            <span className="normal-case tracking-normal text-[#0B1F4D]/65 dark:text-[#E6E8EC] truncate">{spec.subtitle}</span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-[#0B1F4D] dark:text-white leading-snug">
            {spec.title}
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setExploded((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors min-h-[40px] whitespace-nowrap shrink-0 cursor-pointer ${
              exploded
                ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D] dark:border-[#C9A24B]'
                : 'bg-[#FAF8F3] dark:bg-[#102563] text-[#0B1F4D] dark:text-white border-[#0B1F4D]/15 dark:border-white/15 hover:border-[#1B3A8C] dark:hover:border-[#C9A24B]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{exploded ? 'Collapse Layers' : 'Explode View'}</span>
          </button>
          <button
            type="button"
            onClick={() => resetCamTriggerRef.current?.()}
            aria-label="Reset camera view"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-[#0B1F4D]/15 dark:border-white/15 bg-[#FAF8F3] dark:bg-[#102563] text-[#0B1F4D] dark:text-white hover:border-[#1B3A8C] dark:hover:border-[#C9A24B] transition-colors min-h-[40px] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Reset View</span>
          </button>
          <button
            type="button"
            onClick={() => setIsFullscreen((v) => !v)}
            aria-label={isFullscreen ? 'Exit Full Screen' : 'Full Screen'}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg bg-[#0B1F4D] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D] hover:opacity-90 transition-opacity min-h-[40px] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" /> : <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />}
            <span>{isFullscreen ? 'Exit' : 'Full Screen'}</span>
          </button>
        </div>
      </div>

      {/* Interactive Clinical Case Canvas Viewport with collapsible bottom dock */}
      <div className={`relative w-full bg-[#F6F3EB] dark:bg-[#0B193C] ${isFullscreen ? 'flex-1 min-h-0' : 'h-[370px] sm:h-[430px] lg:h-[460px]'}`}>
        {webglError ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
            <Sparkles className="w-8 h-8 text-[#C9A24B] mb-2" aria-hidden="true" />
            <p className="text-sm font-semibold text-[#0B1F4D] dark:text-white max-w-md">
              Interactive model rendering is paused on this device context. Clinical notes remain available below.
            </p>
            <p className="text-xs text-[#0B1F4D]/70 dark:text-[#E6E8EC] mt-2 max-w-lg">{spec.learningGoal}</p>
          </div>
        ) : (
          <div ref={mountRef} className="w-full h-full" aria-label={`Clinical case model: ${spec.title}`} />
        )}

        {/* Top-left subtle hint */}
        <div className="pointer-events-none absolute top-3 left-3 max-w-[85%] rounded-lg bg-[#FAF8F3]/92 dark:bg-[#0B1F4D]/92 border border-[#0B1F4D]/12 dark:border-[#C9A24B]/35 px-3 py-1.5 text-[11px] font-medium text-[#0B1F4D] dark:text-white shadow-xs">
          {spec.initialPromptHint}
        </div>

        {/* Collapsible Bottom Control Dock */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[95%] max-w-[860px] flex flex-col items-center">
          <button
            type="button"
            onClick={() => setDockOpen((o) => !o)}
            className="mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-t-lg rounded-b-md text-[11px] font-semibold bg-[#0B1F4D] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D] shadow-sm cursor-pointer"
          >
            {dockOpen ? <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" /> : <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />}
            <span>{dockOpen ? 'Hide Controls' : 'Show Controls'}</span>
          </button>

          {dockOpen && (
            <div className="w-full rounded-xl bg-[#FAF8F3]/96 dark:bg-[#0B1F4D]/96 border border-[#0B1F4D]/15 dark:border-[#C9A24B]/40 p-3 shadow-md space-y-2.5">
              {/* Sliders row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                <label className="block">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#0B1F4D] dark:text-white mb-1">
                    <span>{spec.slider.label}</span>
                    <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#DFBE72]">
                      {primaryVal} {spec.slider.unit ?? ''}
                    </span>
                  </div>
                  <input
                    type="range"
                    className="pd-slider w-full"
                    min={spec.slider.min}
                    max={spec.slider.max}
                    step={spec.slider.step}
                    value={primaryVal}
                    onChange={(e) => setPrimaryVal(Number(e.target.value))}
                  />
                </label>

                {spec.secondarySlider ? (
                  <label className="block">
                    <div className="flex items-center justify-between text-xs font-semibold text-[#0B1F4D] dark:text-white mb-1">
                      <span>{spec.secondarySlider.label}</span>
                      <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#DFBE72]">
                        {secondaryVal} {spec.secondarySlider.unit ?? ''}
                      </span>
                    </div>
                    <input
                      type="range"
                      className="pd-slider w-full"
                      min={spec.secondarySlider.min}
                      max={spec.secondarySlider.max}
                      step={spec.secondarySlider.step}
                      value={secondaryVal}
                      onChange={(e) => setSecondaryVal(Number(e.target.value))}
                    />
                  </label>
                ) : (
                  <div className="text-xs text-[#0B1F4D]/75 dark:text-[#E6E8EC] leading-snug">
                    {spec.learningGoal}
                  </div>
                )}
              </div>

              {/* Clinical Step / Mode Switcher buttons */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[#0B1F4D]/10 dark:border-white/15">
                {spec.modes.map((m) => {
                  const active = activeMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setActiveMode(m.id)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors min-h-[36px] whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                          : 'bg-[#E6E8EC] dark:bg-[#162E6E] text-[#0B1F4D] dark:text-white hover:bg-[#1B3A8C]/15 dark:hover:bg-[#1B3A8C]'
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Part Inspector Strip below canvas */}
      <div className="px-4 py-3 sm:px-5 bg-[#FAF8F3] dark:bg-[#102563] border-t border-[#0B1F4D]/10 dark:border-white/12">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className="text-xs font-bold text-[#1B3A8C] dark:text-[#DFBE72]">Clinical Structure Inspector:</span>
          {inspectorEntries.map(([key]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSelectedPartKey(key)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors capitalize cursor-pointer ${
                (selectedPartKey ?? inspectorEntries[0]?.[0]) === key
                  ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D] dark:border-[#C9A24B]'
                  : 'bg-white dark:bg-[#162E6E] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#0B1F4D]/15 dark:border-white/15'
              }`}
            >
              {key.replace(/([A-Z])/g, ' $1')}
            </button>
          ))}
        </div>
        <p className="text-xs sm:text-sm text-[#0B1F4D]/85 dark:text-[#E6E8EC] leading-relaxed">
          {activeInspectorText}
        </p>
      </div>
    </div>
  );
};
