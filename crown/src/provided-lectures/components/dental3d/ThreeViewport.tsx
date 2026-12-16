import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import type { ThemeMode } from '../../types/lecture';

export interface CameraPreset {
  id: string;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface ThreeSceneContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  rootGroup: THREE.Group;
  isSoftwareGl: boolean;
  requestRender: () => void;
}

interface ThreeViewportProps {
  theme: ThemeMode;
  presets: CameraPreset[];
  initialPresetId?: string;
  heightClass?: string;
  titleBadge: string;
  interactionHint?: string;
  dockContent?: React.ReactNode;
  onInitScene: (ctx: ThreeSceneContext) => (() => void) | void;
  onUpdateScene?: (ctx: ThreeSceneContext, elapsed: number, delta: number) => void;
  onPointerClick?: (intersects: THREE.Intersection[]) => void;
  clickableObjectsRef?: React.MutableRefObject<THREE.Object3D[]>;
  continuousAnimation?: boolean;
  triggerRenderKey?: unknown;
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
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Points) {
      if (obj.geometry) {
        obj.geometry.dispose();
      }
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of mats) {
        if (!mat) continue;
        for (const val of Object.values(mat)) {
          if (val && typeof val === 'object' && 'isTexture' in val && (val as THREE.Texture).isTexture) {
            (val as THREE.Texture).dispose();
          }
        }
        mat.dispose();
      }
    }
  });
}

export const ThreeViewport: React.FC<ThreeViewportProps> = ({
  theme,
  presets,
  initialPresetId,
  heightClass = 'min-h-[400px] h-[400px] sm:h-[440px] lg:h-[480px]',
  titleBadge,
  interactionHint = 'Drag to orbit · Pinch or scroll to zoom',
  dockContent,
  onInitScene,
  onUpdateScene,
  onPointerClick,
  clickableObjectsRef,
  continuousAnimation = false,
  triggerRenderKey,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [activePresetId, setActivePresetId] = useState<string>(
    initialPresetId || presets[0]?.id || ''
  );

  const ctxRef = useRef<ThreeSceneContext | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const presetGoalRef = useRef<{
    active: boolean;
    pos: [number, number, number];
    target: [number, number, number];
  }>({
    active: false,
    pos: presets[0]?.position || [5, 4, 7],
    target: presets[0]?.target || [0, 0.5, 0],
  });

  const onInitRef = useRef(onInitScene);
  const onUpdateRef = useRef(onUpdateScene);
  const onClickRef = useRef(onPointerClick);
  onInitRef.current = onInitScene;
  onUpdateRef.current = onUpdateScene;
  onClickRef.current = onPointerClick;

  // Update background & fog cleanly when theme changes without recreating WebGL context
  useEffect(() => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    const fogHex = theme === 'dark' ? 0x061029 : 0xf1f3f7;
    ctx.scene.background = null;
    ctx.scene.fog = new THREE.FogExp2(fogHex, 0.018);
    ctx.renderer.setClearColor(0x000000, 0);
    ctx.requestRender();
  }, [theme]);

  // Trigger render when reactive props change
  useEffect(() => {
    ctxRef.current?.requestRender();
  }, [triggerRenderKey]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('This clinical topic preview is unavailable in this browser.');
      return;
    }
    renderer.setClearColor(0x000000, 0);

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 240);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initialFog = theme === 'dark' ? 0x061029 : 0xf1f3f7;
    scene.background = null;
    scene.fog = new THREE.FogExp2(initialFog, 0.018);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const firstPreset = presets.find((p) => p.id === (initialPresetId || presets[0]?.id)) || presets[0];
    const startPos = firstPreset?.position || [5, 4, 7];
    const startTarget = firstPreset?.target || [0, 0.5, 0];

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);
    camera.position.set(startPos[0], startPos[1], startPos[2]);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(startTarget[0], startTarget[1], startTarget[2]);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.5;
    controls.maxDistance = 20;
    controls.maxPolarAngle = Math.PI * 0.85;
    controls.minPolarAngle = 0.08;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    controls.update();
    controlsRef.current = controls;

    // 3-point warm/cool clinical studio lighting
    const hemiLight = new THREE.HemisphereLight(0xdce8ff, 0x3b2f26, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.85);
    keyLight.position.set(6, 10, 7);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 28;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xbcd3ff, 0.65);
    fillLight.position.set(-6, 4, 4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffe6b3, 0.9);
    rimLight.position.set(0, 5, -7);
    scene.add(rimLight);

    // Soft contact ground disc
    const groundGeo = new THREE.CircleGeometry(7.5, 48);
    groundGeo.rotateX(-Math.PI / 2);
    const groundMat = new THREE.MeshStandardMaterial({
      color: theme === 'dark' ? 0x0d1c3d : 0xe3e7ef,
      roughness: 0.92,
      metalness: 0.02,
      transparent: true,
      opacity: 0.55,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.position.y = -1.65;
    ground.receiveShadow = true;
    scene.add(ground);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    const clock = new THREE.Timer();

    function afterDraw(cb: () => void) {
      if (disposed) return;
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
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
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
        clock.update();
        const delta = Math.min(clock.getDelta(), 0.05);
        const elapsed = clock.getElapsed();

        if (presetGoalRef.current.active) {
          _targetPos.set(...presetGoalRef.current.pos);
          _targetLook.set(...presetGoalRef.current.target);
          const k = 7.5;
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, k, delta || 0.016);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, k, delta || 0.016);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, k, delta || 0.016);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, k, delta || 0.016);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, k, delta || 0.016);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, k, delta || 0.016);
          if (
            camera.position.distanceTo(_targetPos) < 0.02 &&
            controls.target.distanceTo(_targetLook) < 0.02
          ) {
            camera.position.copy(_targetPos);
            controls.target.copy(_targetLook);
            presetGoalRef.current.active = false;
          } else {
            renderDirty = true;
          }
        }

        controls.update();
        onUpdateRef.current?.(ctx, elapsed, delta || 0.016);
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || continuousAnimation)) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    };

    const ctx: ThreeSceneContext = {
      scene,
      camera,
      renderer,
      rootGroup,
      isSoftwareGl,
      requestRender,
    };
    ctxRef.current = ctx;

    const cleanupScene = onInitRef.current(ctx);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleControlStart = () => {
      presetGoalRef.current.active = false;
    };
    const handleControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', handleControlStart);
    controls.addEventListener('change', handleControlChange);

    // Raycasting pointer click (distinguish click from orbit drag)
    let pointerDownPos = { x: 0, y: 0 };
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const handlePointerDown = (ev: PointerEvent) => {
      pointerDownPos = { x: ev.clientX, y: ev.clientY };
    };
    const handlePointerUp = (ev: PointerEvent) => {
      if (!onClickRef.current) return;
      const dx = ev.clientX - pointerDownPos.x;
      const dy = ev.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 8) return; // Dragged, not clicked
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const targets = clickableObjectsRef?.current?.length
        ? clickableObjectsRef.current
        : rootGroup.children;
      const intersects = raycaster.intersectObjects(targets, true);
      if (intersects.length > 0) {
        onClickRef.current(intersects);
      }
    };
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    const handleContextLost = (ev: Event) => {
      ev.preventDefault();
      setWebglError('3D graphics context paused. Reload or switch tabs to restore.');
    };
    const handleContextRestored = () => {
      setWebglError(null);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed) return;
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 280);
        const h = Math.max(entry.contentRect.height, 220);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      }
    });
    resizeObserver.observe(container);

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      clock.dispose();
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.removeEventListener('change', handleControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      if (typeof cleanupScene === 'function') {
        cleanupScene();
      }
      disposeObject3D(scene);
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      ctxRef.current = null;
      controlsRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectPreset = (preset: CameraPreset) => {
    setActivePresetId(preset.id);
    presetGoalRef.current = {
      active: true,
      pos: preset.position,
      target: preset.target,
    };
    ctxRef.current?.requestRender();
  };

  return (
    <div data-pd-viewport className={`relative w-full ${heightClass} rounded-xl overflow-hidden border border-[#D4D9E2] dark:border-[#1E3361] bg-[#F1F3F7] dark:bg-[#08132B]`}>
      {/* Dedicated WebGL mount container */}
      <div ref={mountRef} className="w-full h-full" />

      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center p-6 text-center bg-[#FAF8F3] dark:bg-[#08132B] text-[#0B1F4D] dark:text-[#F5F3EE]">
          <div className="max-w-sm space-y-2">
            <p className="text-sm font-semibold">{titleBadge}</p>
            <p className="text-xs text-[#4A556E] dark:text-[#A9B7D6]">{webglError}</p>
          </div>
        </div>
      )}

      {/* Minimal top-left title badge */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
        <div className="px-3 py-1.5 rounded-lg bg-white/92 dark:bg-[#0B1733]/92 border border-[#D4D9E2] dark:border-[#243B6E] text-xs font-semibold text-[#0B1F4D] dark:text-[#F5F3EE] shadow-sm">
          {titleBadge}
        </div>
        <div className="hidden sm:block px-2.5 py-1 rounded-lg bg-white/88 dark:bg-[#0B1733]/88 border border-[#D4D9E2] dark:border-[#243B6E] text-[11px] font-medium text-[#55617A] dark:text-[#9CB0D9]">
          {interactionHint}
        </div>
      </div>

      {/* Collapsible bottom control dock (zero viewport occlusion, solid/rgba surface — no backdrop-filter) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[680px] z-10 flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          aria-expanded={!dockCollapsed}
          className="mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white/95 dark:bg-[#0D1C3D]/95 border border-[#D0D6E0] dark:border-[#28427A] text-[11px] font-semibold text-[#1B3A8C] dark:text-[#E6C675] shadow-sm cursor-pointer"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              Show Controls
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              Hide Controls
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="w-full rounded-xl bg-white/95 dark:bg-[#0B1733]/95 border border-[#D0D6E0] dark:border-[#263E72] px-3 py-2.5 shadow-md flex flex-wrap items-center justify-between gap-2">
            {/* Camera presets */}
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Camera views">
              {presets.map((preset) => {
                const isActive = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => selectPreset(preset)}
                    className={`min-h-[34px] px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#C9A24B] text-[#0B1F4D] font-bold'
                        : 'bg-[#F1F3F7] text-[#28385E] hover:bg-[#E4E8F0] dark:bg-[#14254D] dark:text-[#D5DFF5] dark:hover:bg-[#1B3266]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
              {presets[0] && (
                <button
                  type="button"
                  onClick={() => selectPreset(presets[0])}
                  aria-label="Reset camera view"
                  title="Reset camera view"
                  className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-md bg-[#F1F3F7] text-[#28385E] hover:bg-[#E4E8F0] dark:bg-[#14254D] dark:text-[#D5DFF5] dark:hover:bg-[#1B3266] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {dockContent && <div className="flex items-center gap-2 flex-wrap">{dockContent}</div>}
          </div>
        )}
      </div>
    </div>
  );
};
