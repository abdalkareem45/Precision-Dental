import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  Info,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type {
  PartInspectionInfo,
  Sandbox3DConfig,
  Sandbox3DState,
  Scene3DHandle,
} from '../../types/lecture';
import { createContactShadowPlane } from './anatomyHelpers';

interface ThreeSandboxShellProps {
  config: Sandbox3DConfig;
  isDark: boolean;
}

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const ThreeSandboxShell: React.FC<ThreeSandboxShellProps> = ({
  config,
  isDark,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [state, setState] = useState<Sandbox3DState>({
    modeId: config.modes[0]?.id ?? 'default',
    sliderA: 25,
    sliderB: 50,
    toggleFlag: false,
  });
  const stateRef = useRef<Sandbox3DState>(state);
  stateRef.current = state;

  const [activePresetId, setActivePresetId] = useState<string>(
    config.cameraPresets[0]?.id ?? 'default'
  );
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [selectedPart, setSelectedPart] = useState<PartInspectionInfo | null>(null);
  const [contextLost, setContextLost] = useState<boolean>(false);
  const [webglUnsupported, setWebglUnsupported] = useState<boolean>(false);

  const sceneHandleRef = useRef<Scene3DHandle | null>(null);
  const requestRenderRef = useRef<() => void>(() => {});
  const targetCamPosRef = useRef<THREE.Vector3 | null>(null);
  const targetCamLookRef = useRef<THREE.Vector3 | null>(null);
  const sceneBgRef = useRef<THREE.Scene | null>(null);

  // Sync mode/slider changes directly into the live 3D scene without rebuilding WebGL
  useEffect(() => {
    sceneHandleRef.current?.updateState(state);
    requestRenderRef.current();
  }, [state]);

  // Sync dark/light canvas background & fog smoothly
  useEffect(() => {
    const scene = sceneBgRef.current;
    if (!scene) return;
    const bgColor = isDark ? 0x07122c : 0xf2efe6;
    scene.background = new THREE.Color(bgColor);
    scene.fog = new THREE.FogExp2(bgColor, 0.032);
    requestRenderRef.current();
  }, [isDark]);

  // Initialize Three.js WebGLRenderer once per sandbox mount
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnsupported(true);
      return;
    }

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 300);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.touchAction = 'none';
    container.innerHTML = '';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    sceneBgRef.current = scene;
    const initialBg = isDark ? 0x07122c : 0xf2efe6;
    scene.background = new THREE.Color(initialBg);
    scene.fog = new THREE.FogExp2(initialBg, 0.032);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    const firstPreset = config.cameraPresets[0];
    const camPos = firstPreset?.position ?? [4.2, 3.0, 5.2];
    const camTarget = firstPreset?.target ?? [0, 0, 0];

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(camPos[0], camPos[1], camPos[2]);

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(camTarget[0], camTarget[1], camTarget[2]);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.0;
    controls.maxDistance = 13.5;
    controls.maxPolarAngle = Math.PI * 0.88;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    controls.update();

    // 3-Point Warm/Cool Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x3b2f2f, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.55);
    keyLight.position.set(4.5, 6.8, 5.0);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 22;
      const d = 4.2;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.68);
    rimLight.position.set(-5.0, 3.2, -4.5);
    scene.add(rimLight);

    // Subtle grounded contact shadow
    const contactShadow = createContactShadowPlane(3.2);
    scene.add(contactShadow);

    // Build lecture-specific 3D anatomical/pathology scene
    let disposed = false;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    const timer = new THREE.Timer();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const syncState = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (sync && syncState === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        timer.update();
        const dt = Math.min(timer.getDelta(), 0.1);
        const elapsed = timer.getElapsed();

        // Smooth camera preset transition
        if (targetCamPosRef.current && targetCamLookRef.current) {
          camera.position.x = THREE.MathUtils.damp(
            camera.position.x,
            targetCamPosRef.current.x,
            6.5,
            dt || 0.016
          );
          camera.position.y = THREE.MathUtils.damp(
            camera.position.y,
            targetCamPosRef.current.y,
            6.5,
            dt || 0.016
          );
          camera.position.z = THREE.MathUtils.damp(
            camera.position.z,
            targetCamPosRef.current.z,
            6.5,
            dt || 0.016
          );
          controls.target.x = THREE.MathUtils.damp(
            controls.target.x,
            targetCamLookRef.current.x,
            6.5,
            dt || 0.016
          );
          controls.target.y = THREE.MathUtils.damp(
            controls.target.y,
            targetCamLookRef.current.y,
            6.5,
            dt || 0.016
          );
          controls.target.z = THREE.MathUtils.damp(
            controls.target.z,
            targetCamLookRef.current.z,
            6.5,
            dt || 0.016
          );

          const distPos = camera.position.distanceTo(targetCamPosRef.current);
          const distLook = controls.target.distanceTo(targetCamLookRef.current);
          if (distPos < 0.02 && distLook < 0.02) {
            targetCamPosRef.current = null;
            targetCamLookRef.current = null;
          } else {
            renderDirty = true;
          }
        }

        controls.update();
        sceneHandleRef.current?.tick?.(dt, elapsed, stateRef.current);
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    requestRenderRef.current = requestRender;

    const handle = config.buildScene(scene, isSoftwareGl, isDark, requestRender);
    sceneHandleRef.current = handle;
    handle.updateState(stateRef.current);

    if (!isSoftwareGl) {
      try {
        renderer.compile(scene, camera);
      } catch {
        // Ignore shader pre-warm hiccup on restricted contexts
      }
    }

    // Continuous gentle animation loop if scene provides tick & reduced motion is not preferred
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let animLoopActive = Boolean(handle.tick) && !prefersReducedMotion;
    const tickLoop = () => {
      if (disposed || !animLoopActive) return;
      timer.update();
      const dt = Math.min(timer.getDelta(), 0.05);
      const elapsed = timer.getElapsed();
      if (targetCamPosRef.current && targetCamLookRef.current) {
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          targetCamPosRef.current.x,
          6.5,
          dt || 0.016
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          targetCamPosRef.current.y,
          6.5,
          dt || 0.016
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          targetCamPosRef.current.z,
          6.5,
          dt || 0.016
        );
        controls.target.x = THREE.MathUtils.damp(
          controls.target.x,
          targetCamLookRef.current.x,
          6.5,
          dt || 0.016
        );
        controls.target.y = THREE.MathUtils.damp(
          controls.target.y,
          targetCamLookRef.current.y,
          6.5,
          dt || 0.016
        );
        controls.target.z = THREE.MathUtils.damp(
          controls.target.z,
          targetCamLookRef.current.z,
          6.5,
          dt || 0.016
        );
        if (
          camera.position.distanceTo(targetCamPosRef.current) < 0.02 &&
          controls.target.distanceTo(targetCamLookRef.current) < 0.02
        ) {
          targetCamPosRef.current = null;
          targetCamLookRef.current = null;
        }
      }
      controls.update();
      handle.tick?.(dt, elapsed, stateRef.current);
      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tickLoop);
      else frameId = requestAnimationFrame(tickLoop);
    };

    const onControlChange = () => {
      if (!animLoopActive) requestRender();
    };
    const onControlStart = () => {
      targetCamPosRef.current = null;
      targetCamLookRef.current = null;
    };
    controls.addEventListener('change', onControlChange);
    controls.addEventListener('start', onControlStart);

    // Raycasting for tap/click inspection on Layer 1
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointerNdc = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (moved > 8) return; // Was a drag/orbit gesture
      const rect = canvas.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(scene.children, true);
      for (const hit of hits) {
        const info = hit.object.userData?.partInfo as PartInspectionInfo | undefined;
        if (info) {
          setSelectedPart(info);
          return;
        }
      }
    };

    let lastHover = 0;
    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHover < 65) return;
      lastHover = now;
      const rect = canvas.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(scene.children, true);
      const hitInfo = hits.find((h) => Boolean(h.object.userData?.partInfo));
      canvas.style.cursor = hitInfo ? 'pointer' : 'grab';
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointermove', onPointerMove);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      animLoopActive = false;
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
      requestRender();
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 280);
        const h = Math.max(entry.contentRect.height, 260);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      }
    });
    resizeObserver.observe(container);

    if (animLoopActive) {
      tickLoop();
    } else {
      requestRender();
    }

    return () => {
      disposed = true;
      animLoopActive = false;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('change', onControlChange);
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      handle.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Line) {
          obj.geometry?.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            if (!m) continue;
            if ('map' in m && m.map instanceof THREE.Texture) m.map.dispose();
            m.dispose();
          }
        }
      });
      envRT.dispose();
      renderer.dispose();
      sceneHandleRef.current = null;
      sceneBgRef.current = null;
    };
  }, [config]);

  const handleSelectPreset = (presetId: string) => {
    const preset = config.cameraPresets.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(preset.id);
    targetCamPosRef.current = new THREE.Vector3(...preset.position);
    targetCamLookRef.current = new THREE.Vector3(...preset.target);
    requestRenderRef.current();
  };

  const handleReset = () => {
    setState({
      modeId: config.modes[0]?.id ?? 'default',
      sliderA: 25,
      sliderB: 50,
      toggleFlag: false,
    });
    setSelectedPart(null);
    const first = config.cameraPresets[0];
    if (first) handleSelectPreset(first.id);
  };

  const currentMode = config.modes.find((m) => m.id === state.modeId) ?? config.modes[0];

  return (
    <section
      aria-label={config.title}
      className="relative w-full rounded-xl border border-[#E6E8EC] dark:border-[#1E3A8A]/70 bg-[#F2EFE6] dark:bg-[#07122C] overflow-hidden shadow-sm"
    >
      {/* Top Minimal Viewport Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[#E6E8EC] dark:border-[#1E3A8A]/60 bg-[#FAF8F3] dark:bg-[#0B1F4D]">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-medium text-[#1B3A8C] dark:text-[#C9A24B]">
            <span>{config.badgeText}</span>
            <span aria-hidden="true">·</span>
            <span>Interactive 3D Viewport</span>
          </div>
          <h3 className="text-base md:text-lg font-bold text-[#0B1F4D] dark:text-[#FAF8F3] truncate">
            {config.title}
          </h3>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#E6E8EC] dark:border-[#284594] bg-white dark:bg-[#10265E] text-[#0B1F4D] dark:text-[#FAF8F3] hover:border-[#C9A24B] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#C9A24B]"
            aria-label={`Reset ${config.title}`}
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#C9A24B]" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      {/* Unobstructed 3D Canvas Stage */}
      <div className="relative w-full h-[380px] sm:h-[430px] lg:h-[470px]">
        {webglUnsupported || contextLost ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#FAF8F3] dark:bg-[#0B1F4D]">
            <Eye className="w-8 h-8 text-[#1B3A8C] dark:text-[#C9A24B] mb-2" aria-hidden="true" />
            <p className="font-semibold text-sm text-[#0B1F4D] dark:text-[#FAF8F3]">
              3D WebGL viewport unavailable in this browser context
            </p>
            <p className="mt-2 max-w-xl text-xs text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80">
              {config.accessibleSummary}
            </p>
          </div>
        ) : (
          <div ref={mountRef} className="w-full h-full" />
        )}

        {/* Minimal Top-Left Annotation Readout */}
        <div className="pointer-events-none absolute top-3 left-3 max-w-[min(360px,82vw)] rounded-lg bg-[#FAF8F3]/92 dark:bg-[#0B1F4D]/92 border border-[#E6E8EC] dark:border-[#284594] px-3 py-2 shadow-sm">
          <p className="text-xs font-semibold text-[#1B3A8C] dark:text-[#C9A24B] truncate">
            {currentMode?.label}
          </p>
          <p className="text-[11px] leading-snug text-[#0B1F4D]/85 dark:text-[#FAF8F3]/85 mt-0.5">
            {currentMode?.summary ?? config.subtitle}
          </p>
        </div>

        {/* Top-Right Touch/Mouse Hint */}
        <div className="pointer-events-none hidden sm:flex absolute top-3 right-3 items-center gap-1.5 rounded-lg bg-[#FAF8F3]/90 dark:bg-[#0B1F4D]/90 border border-[#E6E8EC] dark:border-[#284594] px-2.5 py-1.5 text-[11px] font-medium text-[#0B1F4D]/80 dark:text-[#E6E8EC]/85">
          <Info className="w-3.5 h-3.5 text-[#C9A24B]" aria-hidden="true" />
          <span>Drag to orbit · Pinch/Scroll zoom · Tap structure</span>
        </div>

        {/* Click-Inspected Anatomical Structure Popover (anchored bottom-left above dock, never occluding center) */}
        {selectedPart && (
          <div
            role="status"
            className="absolute left-3 bottom-16 sm:bottom-20 z-20 max-w-[min(340px,86vw)] rounded-lg bg-[#0B1F4D] text-[#FAF8F3] border border-[#C9A24B] p-3 shadow-lg"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-[#C9A24B]">{selectedPart.title}</p>
                {selectedPart.subtitle && (
                  <p className="text-[11px] text-[#E6E8EC]/80">{selectedPart.subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedPart(null)}
                aria-label="Close structure details"
                className="p-1 rounded hover:bg-white/10 text-[#FAF8F3] focus-visible:outline-2 focus-visible:outline-[#C9A24B]"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
            <p className="text-xs leading-relaxed mt-1.5 text-[#FAF8F3]/95">
              {selectedPart.detail}
            </p>
            {selectedPart.clinicalNote && (
              <p className="text-[11px] mt-1.5 pt-1.5 border-t border-white/15 text-[#E6C97A]">
                {selectedPart.clinicalNote}
              </p>
            )}
          </div>
        )}

        {/* Collapsible Bottom Control Dock (Zero Mid-Screen Occlusion) */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 w-[min(900px,95%)] flex flex-col items-center">
          <button
            type="button"
            onClick={() => setDockCollapsed((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-t-lg text-[11px] font-semibold bg-[#FAF8F3]/95 dark:bg-[#0B1F4D]/95 text-[#0B1F4D] dark:text-[#FAF8F3] border border-b-0 border-[#E6E8EC] dark:border-[#284594] hover:text-[#1B3A8C] dark:hover:text-[#C9A24B] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#C9A24B]"
          >
            <SlidersHorizontal className="w-3 h-3 text-[#C9A24B]" aria-hidden="true" />
            <span>{dockCollapsed ? 'Show Controls' : 'Hide Controls'}</span>
            {dockCollapsed ? (
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>

          {!dockCollapsed && (
            <div className="w-full rounded-xl bg-[#FAF8F3]/95 dark:bg-[#0B1F4D]/95 border border-[#E6E8EC] dark:border-[#284594] p-2.5 sm:p-3 shadow-md">
              {/* Row 1: Mode / Condition Selector + Camera Presets */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E6E8EC] dark:border-[#1E3A8A]/70">
                <div className="flex items-center gap-1.5 overflow-x-auto pd-scroll-rail pb-0.5 max-w-full">
                  <span className="text-[11px] font-semibold text-[#0B1F4D]/70 dark:text-[#E6E8EC]/70 shrink-0 mr-1">
                    {config.modeLabel}:
                  </span>
                  {config.modes.map((m) => {
                    const active = state.modeId === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setState((s) => ({ ...s, modeId: m.id }))}
                        className={`min-h-[34px] px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#C9A24B] ${
                          active
                            ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                            : 'bg-[#E6E8EC]/60 dark:bg-[#10265E] text-[#0B1F4D] dark:text-[#E6E8EC] hover:bg-[#E6E8EC] dark:hover:bg-[#1B3A8C]/60'
                        }`}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {config.cameraPresets.map((preset) => {
                    const active = activePresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectPreset(preset.id)}
                        className={`min-h-[32px] px-2 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#C9A24B] ${
                          active
                            ? 'border border-[#C9A24B] bg-[#C9A24B]/15 text-[#0B1F4D] dark:text-[#E6C97A]'
                            : 'border border-transparent text-[#0B1F4D]/75 dark:text-[#E6E8EC]/75 hover:bg-[#E6E8EC]/50 dark:hover:bg-[#10265E]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Row 2: Parameter Sliders & Optional Action Toggle */}
              <div className="mt-2 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                <div className={config.sliderBLabel ? 'sm:col-span-5' : 'sm:col-span-8'}>
                  <label className="flex items-center justify-between text-[11px] font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] mb-1">
                    <span>{config.sliderALabel}</span>
                    <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">
                      {state.sliderA}
                      {config.sliderAUnit ?? '%'}
                    </span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={state.sliderA}
                    onChange={(e) =>
                      setState((s) => ({ ...s, sliderA: Number(e.target.value) }))
                    }
                    className="w-full h-2 accent-[#1B3A8C] dark:accent-[#C9A24B] cursor-pointer"
                    aria-label={config.sliderALabel}
                  />
                </div>

                {config.sliderBLabel && (
                  <div className="sm:col-span-4">
                    <label className="flex items-center justify-between text-[11px] font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] mb-1">
                      <span>{config.sliderBLabel}</span>
                      <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#C9A24B]">
                        {state.sliderB}
                        {config.sliderBUnit ?? '%'}
                      </span>
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={state.sliderB}
                      onChange={(e) =>
                        setState((s) => ({ ...s, sliderB: Number(e.target.value) }))
                      }
                      className="w-full h-2 accent-[#1B3A8C] dark:accent-[#C9A24B] cursor-pointer"
                      aria-label={config.sliderBLabel}
                    />
                  </div>
                )}

                {config.toggleLabel && (
                  <div className="sm:col-span-3 flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        setState((s) => ({ ...s, toggleFlag: !s.toggleFlag }))
                      }
                      aria-pressed={state.toggleFlag}
                      className={`w-full min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#C9A24B] ${
                        state.toggleFlag
                          ? 'bg-[#C9A24B] text-[#0B1F4D] border-[#C9A24B]'
                          : 'bg-white dark:bg-[#10265E] text-[#0B1F4D] dark:text-[#FAF8F3] border-[#E6E8EC] dark:border-[#284594]'
                      }`}
                    >
                      {config.toggleLabel}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Accessible Text Caption & Keyboard Alternative */}
      <details className="px-4 py-2 border-t border-[#E6E8EC] dark:border-[#1E3A8A]/60 bg-[#FAF8F3] dark:bg-[#0B1F4D]/80 text-xs text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80">
        <summary className="cursor-pointer font-semibold text-[#1B3A8C] dark:text-[#C9A24B] py-1 select-none">
          3D Structural Guide &amp; Accessible Summary
        </summary>
        <p className="pb-2 pt-1 leading-relaxed">{config.accessibleSummary}</p>
      </details>
    </section>
  );
};
