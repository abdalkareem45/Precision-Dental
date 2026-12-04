import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, RotateCcw, Eye } from 'lucide-react';
import { ThreeCameraPreset } from '../types/lecture';

export interface ThreeSceneContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  isSoftwareGl: boolean;
  requestRender: () => void;
}

interface ThreeViewportProps {
  title: string;
  subtitle?: string;
  isDark: boolean;
  presets: ThreeCameraPreset[];
  initialPresetId?: string;
  animated?: boolean;
  heightClass?: string;
  legendItems?: Array<{ color: string; label: string }>;
  onBuildScene: (ctx: ThreeSceneContext) => {
    onFrame?: (dt: number, elapsed: number) => void;
    onPointerClick?: (raycaster: THREE.Raycaster, camera: THREE.PerspectiveCamera) => void;
    onDispose?: () => void;
  };
  renderControls?: () => React.ReactNode;
  statusReadout?: React.ReactNode;
  fallbackDescription: string;
}

const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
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

function disposeObjectTree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of mats) {
        const record = mat as unknown as Record<string, unknown>;
        for (const key of Object.keys(record)) {
          const val = record[key];
          if (val && typeof val === 'object' && 'isTexture' in val) {
            (val as THREE.Texture).dispose();
          }
        }
        mat.dispose();
      }
    }
  });
}

export const ThreeViewport: React.FC<ThreeViewportProps> = ({
  title,
  subtitle,
  isDark,
  presets,
  initialPresetId,
  animated = false,
  heightClass = 'h-[460px] sm:h-[520px]',
  legendItems,
  onBuildScene,
  renderControls,
  statusReadout,
  fallbackDescription,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [dockExpanded, setDockExpanded] = useState(true);
  const [activePresetId, setActivePresetId] = useState<string>(
    initialPresetId || presets[0]?.id || 'default'
  );

  // Refs for stable scene communication without tearing down WebGL on React state changes
  const buildSceneRef = useRef(onBuildScene);
  buildSceneRef.current = onBuildScene;

  const sceneRef = useRef<THREE.Scene | null>(null);
  const requestRenderRef = useRef<() => void>(() => {});
  const cameraTransitionRef = useRef<{
    active: boolean;
    pos: [number, number, number];
    target: [number, number, number];
  }>({
    active: false,
    pos: presets[0]?.position ?? [6, 4, 8],
    target: presets[0]?.target ?? [0, 0, 0],
  });

  // Sync background and fog with Light/Dark theme smoothly without recreating renderer
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const bgColor = isDark ? 0x071330 : 0xf3f5fa;
    scene.background = new THREE.Color(bgColor);
    if (scene.fog instanceof THREE.FogExp2 || scene.fog instanceof THREE.Fog) {
      scene.fog.color.setHex(bgColor);
    }
    requestRenderRef.current();
  }, [isDark]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    const isSoftwareGl = detectSoftwareWebGL();

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('WebGL 3D context could not be initialized in this browser.');
      return;
    }

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    const initialBg = isDark ? 0x071330 : 0xf3f5fa;
    scene.background = new THREE.Color(initialBg);
    scene.fog = new THREE.FogExp2(initialBg, 0.018);

    // Mandatory studio environment reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3-Point Studio Lighting (Warm Key + Cool Hemisphere Fill + Crisp Rim)
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.85);
    hemiLight.position.set(0, 12, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.55);
    keyLight.position.set(6, 10, 7);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 30;
      const d = 8;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.75);
    rimLight.position.set(-7, 5, -6);
    scene.add(rimLight);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 150);
    const startPreset = presets.find((p) => p.id === (initialPresetId || presets[0]?.id)) || presets[0];
    if (startPreset) {
      camera.position.set(...startPreset.position);
    } else {
      camera.position.set(6, 4.5, 8);
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.4;
    controls.maxDistance = 24;
    controls.maxPolarAngle = Math.PI * 0.82;
    if (startPreset) {
      controls.target.set(...startPreset.target);
    }
    controls.update();

    let frameId = 0;
    let isDisposed = false;
    let renderBusy = false;
    let renderDirty = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      if (isDisposed) return;
      try {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (gl && typeof gl.fenceSync === 'function') {
          const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl.flush();
          const poll = () => {
            if (isDisposed) {
              if (sync) gl.deleteSync(sync);
              return;
            }
            const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
            if (state === gl.UNSIGNALED) {
              frameId = window.setTimeout(poll, 5);
            } else {
              if (sync) gl.deleteSync(sync);
              frameId = window.setTimeout(cb, 80);
            }
          };
          frameId = window.setTimeout(poll, 5);
          return;
        }
      } catch {
        // Fallback if WebGL1
      }
      frameId = window.setTimeout(cb, 80);
    }

    const onControlStart = () => {
      cameraTransitionRef.current.active = false;
    };
    controls.addEventListener('start', onControlStart);

    const advanceCameraTransition = (dt: number): boolean => {
      const tr = cameraTransitionRef.current;
      if (!tr.active) return false;
      if (prefersReducedMotion || isSoftwareGl) {
        camera.position.set(...tr.pos);
        controls.target.set(...tr.target);
        tr.active = false;
        controls.update();
        return false;
      }
      _targetPos.set(...tr.pos);
      _targetLook.set(...tr.target);
      const lambda = 7.5;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, lambda, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, lambda, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, lambda, dt);
      controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, lambda, dt);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, lambda, dt);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, lambda, dt);

      if (
        camera.position.distanceTo(_targetPos) < 0.025 &&
        controls.target.distanceTo(_targetLook) < 0.025
      ) {
        camera.position.copy(_targetPos);
        controls.target.copy(_targetLook);
        tr.active = false;
      }
      return tr.active;
    };

    const requestRender = () => {
      if (isDisposed || animated) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (isDisposed) return;
        renderDirty = false;
        const dt = Math.min(clock.getDelta(), 0.1);
        const stillTransitioning = advanceCameraTransition(dt);
        const dampingActive = controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty || stillTransitioning || (!isSoftwareGl && dampingActive)) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    requestRenderRef.current = requestRender;

    const sceneHooks = buildSceneRef.current({
      scene,
      camera,
      renderer,
      controls,
      isSoftwareGl,
      requestRender,
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener('change', onControlChange);

    // Raycasting pointer click handler
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!sceneHooks.onPointerClick) return;
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return; // Ignore orbit drag
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      sceneHooks.onPointerClick(raycaster, camera);
      requestRender();
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // ResizeObserver for crisp container tracking
    const resizeObserver = new ResizeObserver((entries) => {
      if (isDisposed) return;
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 280);
        const h = Math.max(entry.contentRect.height, 280);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      }
    });
    resizeObserver.observe(container);

    // WebGL context loss/restore listeners
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('3D graphics context temporarily suspended. Restoring...');
    };
    const onContextRestored = () => {
      setWebglError(null);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Start either continuous loop or initial on-demand render
    const tick = () => {
      if (isDisposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      advanceCameraTransition(dt);
      controls.update();
      sceneHooks.onFrame?.(prefersReducedMotion ? 0 : dt, elapsed);
      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (animated) {
      tick();
    } else {
      requestRender();
    }

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      sceneHooks.onDispose?.();
      controls.dispose();
      disposeObjectTree(scene);
      envTarget.dispose();
      renderer.dispose();
      sceneRef.current = null;
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animated]);

  const applyPreset = (preset: ThreeCameraPreset) => {
    setActivePresetId(preset.id);
    cameraTransitionRef.current = {
      active: true,
      pos: preset.position,
      target: preset.target,
    };
    requestRenderRef.current();
  };

  return (
    <div className="rounded-xl border border-[#D4D8E2] dark:border-[#1E3368] bg-white dark:bg-[#0B1B42] overflow-hidden shadow-sm">
      {/* Top Viewport Header Bar (above canvas, never occluding center) */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#081536]">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-medium text-[#1B3A8C] dark:text-[#DFB860]">
            <span>3D Interactive Sandbox</span>
            {subtitle && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#475569] dark:text-[#94A3B8] truncate">{subtitle}</span>
              </>
            )}
          </div>
          <h3 className="font-display text-base sm:text-lg font-bold text-[#0B1F4D] dark:text-white tracking-tight truncate">
            {title}
          </h3>
        </div>

        {/* Camera Presets */}
        <div className="flex flex-wrap items-center gap-1.5">
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24B] ${
                activePresetId === preset.id
                  ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                  : 'bg-[#E6E8EC] text-[#0B1F4D] hover:bg-[#D5D9E4] dark:bg-[#14295E] dark:text-[#CBD5E1] dark:hover:bg-[#1D377A]'
              }`}
            >
              {preset.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => applyPreset(presets[0] || { id: 'reset', label: 'Reset', position: [6, 4, 8], target: [0, 0, 0] })}
            title="Reset camera view"
            aria-label="Reset camera view"
            className="p-1.5 rounded-md bg-[#E6E8EC] text-[#0B1F4D] hover:bg-[#D5D9E4] dark:bg-[#14295E] dark:text-[#CBD5E1] dark:hover:bg-[#1D377A] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24B]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Unobstructed 3D Canvas Stage */}
      <div className={`relative w-full ${heightClass} bg-[#F3F5FA] dark:bg-[#071330]`}>
        <div
          ref={mountRef}
          className="w-full h-full cursor-grab active:cursor-grabbing"
          aria-label={`Interactive 3D scene: ${title}`}
        />

        {/* Top-left subtle solid HUD readout (never backdrop-blur over WebGL) */}
        {statusReadout && (
          <div className="pointer-events-none absolute top-3 left-3 max-w-[85%] sm:max-w-md rounded-lg border border-[#D4D8E2] dark:border-[#243E7E] bg-white/95 dark:bg-[#09183B]/95 px-3 py-2 text-xs text-[#0B1F4D] dark:text-[#F1F5F9] shadow-sm">
            {statusReadout}
          </div>
        )}

        {/* Top-right orbit hint */}
        <div className="pointer-events-none hidden sm:flex items-center gap-1.5 absolute top-3 right-3 rounded-md border border-[#D4D8E2] dark:border-[#243E7E] bg-white/90 dark:bg-[#09183B]/90 px-2.5 py-1 text-[11px] font-medium text-[#475569] dark:text-[#CBD5E1]">
          <Eye className="w-3 h-3 text-[#C9A24B]" />
          <span>Drag to orbit · Scroll to zoom</span>
        </div>

        {/* Non-WebGL / Context-Lost Fallback */}
        {webglError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#FAF8F3] dark:bg-[#071330]">
            <p className="font-display text-sm font-bold text-[#0B1F4D] dark:text-white mb-2">
              {webglError}
            </p>
            <p className="text-sm text-[#475569] dark:text-[#CBD5E1] max-w-lg">
              {fallbackDescription}
            </p>
          </div>
        )}
      </div>

      {/* Legend Strip */}
      {legendItems && legendItems.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-4 py-2 border-t border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#081536] text-xs text-[#334155] dark:text-[#CBD5E1]">
          {legendItems.map((item) => (
            <div key={item.label} className="flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-sm shrink-0 border border-black/15 dark:border-white/20"
                style={{ backgroundColor: item.color }}
                aria-hidden="true"
              />
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      )}

      {/* Collapsible Bottom Control Deck (Zero Center Viewport Occlusion) */}
      {renderControls && (
        <div className="border-t border-[#E6E8EC] dark:border-[#1B3166] bg-white dark:bg-[#0B1B42]">
          <div className="flex items-center justify-between px-4 py-2 bg-[#F4F6FA] dark:bg-[#0D2150]">
            <span className="text-xs font-semibold text-[#0B1F4D] dark:text-[#E2E8F0]">
              Interactive Parameters & Surgical Controls
            </span>
            <button
              type="button"
              onClick={() => setDockExpanded((prev) => !prev)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md text-[#1B3A8C] dark:text-[#DFB860] hover:bg-[#E6E8EC] dark:hover:bg-[#162F6E] transition-colors cursor-pointer whitespace-nowrap"
            >
              {dockExpanded ? (
                <>
                  <span>Hide Controls</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  <span>Show Controls</span>
                  <ChevronUp className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
          {dockExpanded && <div className="p-4">{renderControls()}</div>}
        </div>
      )}
    </div>
  );
};
