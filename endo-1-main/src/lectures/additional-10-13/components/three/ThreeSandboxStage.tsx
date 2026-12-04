import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Eye,
  ZoomIn,
  ZoomOut,
  Move3d,
  Hand,
  Info,
} from 'lucide-react';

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
  requestRender: () => void;
  isSoftwareGl: boolean;
}

interface ThreeSandboxStageProps {
  title: string;
  subtitle: string;
  badgeText?: string;
  darkMode: boolean;
  heightClass?: string;
  continuous?: boolean;
  cameraPresets?: CameraPreset[];
  defaultCameraPosition?: [number, number, number];
  defaultCameraTarget?: [number, number, number];
  onBuildScene: (ctx: ThreeSceneContext) => {
    update?: (elapsed: number, delta: number) => void;
    onClickMesh?: (obj: THREE.Object3D) => void;
    dispose?: () => void;
  };
  renderDockControls: (requestRender: () => void) => React.ReactNode;
  inspectorCard?: React.ReactNode;
}

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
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

function isObjectChainVisible(obj: THREE.Object3D, stopAt: THREE.Object3D): boolean {
  let curr: THREE.Object3D | null = obj;
  while (curr) {
    if (!curr.visible) return false;
    if (curr === stopAt) break;
    curr = curr.parent;
  }
  return true;
}

export function disposeObject3D(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const mat = mesh.material;
    if (Array.isArray(mat)) {
      mat.forEach((m) => {
        disposeMaterialTextures(m);
        m.dispose();
      });
    } else if (mat) {
      disposeMaterialTextures(mat);
      mat.dispose();
    }
  });
}

function disposeMaterialTextures(mat: THREE.Material): void {
  const rec = mat as unknown as Record<string, unknown>;
  for (const key of Object.keys(rec)) {
    const val = rec[key];
    if (val && typeof val === 'object' && 'isTexture' in val && (val as THREE.Texture).isTexture) {
      (val as THREE.Texture).dispose();
    }
  }
}

export const ThreeSandboxStage: React.FC<ThreeSandboxStageProps> = ({
  title,
  subtitle,
  badgeText,
  darkMode,
  heightClass = 'h-[360px] sm:h-[420px] md:h-[460px] lg:h-[500px]',
  continuous = false,
  cameraPresets = [],
  defaultCameraPosition = [4.2, 2.4, 5.2],
  defaultCameraTarget = [0, 0.2, 0],
  onBuildScene,
  renderDockControls,
  inspectorCard,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const requestRenderRef = useRef<() => void>(() => {});
  const startTickRef = useRef<() => void>(() => {});
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  const darkModeRef = useRef(darkMode);
  darkModeRef.current = darkMode;

  const continuousRef = useRef(continuous);
  continuousRef.current = continuous;

  const camAnimRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(...defaultCameraPosition),
    target: new THREE.Vector3(...defaultCameraTarget),
  });

  const [dockOpen, setDockOpen] = useState(true);
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [orbitActive, setOrbitActive] = useState(true);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<string>(cameraPresets[0]?.id ?? 'default');

  const onBuildSceneRef = useRef(onBuildScene);
  onBuildSceneRef.current = onBuildScene;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('WebGL is unavailable in this browser environment.');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 300);
    renderer.setSize(width, height, false);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.outline = 'none';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    const bgHex = darkModeRef.current ? 0x071433 : 0xf2ede3;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.032);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envScene = new RoomEnvironment();
    const envTex = pmremGenerator.fromScene(envScene, 0.04).texture;
    envScene.dispose();
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(...defaultCameraPosition);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...defaultCameraTarget);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.0;
    controls.maxDistance = 14.0;
    controls.maxPolarAngle = Math.PI * 0.88;
    controls.update();
    controlsRef.current = controls;

    // 3-Point Warm/Cool Studio Rig
    const hemiLight = new THREE.HemisphereLight(0xf6f8ff, 0x8d8373, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.85);
    keyLight.position.set(5.5, 7.5, 5.0);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    const d = 4.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xa9c8ff, 0.95);
    rimLight.position.set(-5.0, 3.5, -5.0);
    scene.add(rimLight);

    // Grounded studio stage disc
    const stageGeo = new THREE.CylinderGeometry(3.4, 3.55, 0.08, 64);
    const stageMat = new THREE.MeshStandardMaterial({
      color: darkModeRef.current ? 0x0d2152 : 0xe4dfd4,
      roughness: 0.78,
      metalness: 0.08,
    });
    const stageDisc = new THREE.Mesh(stageGeo, stageMat);
    stageDisc.position.y = -2.25;
    stageDisc.receiveShadow = true;
    stageDisc.name = '__studio_stage';
    scene.add(stageDisc);

    // Gold accent ring on stage perimeter
    const ringGeo = new THREE.TorusGeometry(3.44, 0.018, 12, 80);
    ringGeo.rotateX(Math.PI / 2);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xc9a24b,
      roughness: 0.25,
      metalness: 0.85,
    });
    const stageRing = new THREE.Mesh(ringGeo, ringMat);
    stageRing.position.y = -2.21;
    stageRing.name = '__studio_ring';
    scene.add(stageRing);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    let rafId = 0;
    let timerId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let loopRunning = false;
    let inRenderFrame = false;
    const clock = new THREE.Clock();
    const rayMouse = new THREE.Vector2();
    const prevCamPos = new THREE.Vector3();
    const prevTarget = new THREE.Vector3();

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (state === gl.UNSIGNALED) {
            timerId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            timerId = window.setTimeout(cb, 80);
          }
        };
        timerId = window.setTimeout(poll, 5);
      } else {
        timerId = window.setTimeout(cb, 80);
      }
    }

    let sceneCallbacks: {
      update?: (elapsed: number, delta: number) => void;
      onClickMesh?: (obj: THREE.Object3D) => void;
      dispose?: () => void;
    } = {};

    function stepCameraTransition(delta: number): boolean {
      const anim = camAnimRef.current;
      if (!anim.active) return false;
      const lambda = 7.5;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, anim.pos.x, lambda, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, anim.pos.y, lambda, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, anim.pos.z, lambda, delta);
      controls.target.x = THREE.MathUtils.damp(controls.target.x, anim.target.x, lambda, delta);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, anim.target.y, lambda, delta);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, anim.target.z, lambda, delta);

      const done =
        camera.position.distanceTo(anim.pos) < 0.02 &&
        controls.target.distanceTo(anim.target) < 0.02;
      if (done) {
        camera.position.copy(anim.pos);
        controls.target.copy(anim.target);
        anim.active = false;
      }
      return !done;
    }

    function requestRender() {
      if (disposed || continuousRef.current) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      rafId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const delta = Math.min(clock.getDelta(), 0.05);
        const elapsed = clock.getElapsedTime();
        const camStillMoving = stepCameraTransition(delta);
        sceneCallbacks.update?.(elapsed, delta);

        prevCamPos.copy(camera.position);
        prevTarget.copy(controls.target);
        inRenderFrame = true;
        controls.update();
        inRenderFrame = false;
        const dampingActive =
          prevCamPos.distanceToSquared(camera.position) > 1e-8 ||
          prevTarget.distanceToSquared(controls.target) > 1e-8;

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (!continuousRef.current && (camStillMoving || dampingActive || renderDirty)) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    function tick() {
      if (disposed || !continuousRef.current) {
        loopRunning = false;
        return;
      }
      loopRunning = true;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      stepCameraTransition(delta);
      sceneCallbacks.update?.(elapsed, delta);
      inRenderFrame = true;
      controls.update();
      inRenderFrame = false;
      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    }

    function startLoopIfNeeded() {
      if (disposed) return;
      if (continuousRef.current) {
        if (!loopRunning) {
          clock.getDelta();
          tick();
        }
      } else {
        loopRunning = false;
        requestRender();
      }
    }

    requestRenderRef.current = requestRender;
    startTickRef.current = startLoopIfNeeded;

    sceneCallbacks = onBuildSceneRef.current({
      scene,
      camera,
      renderer,
      rootGroup,
      requestRender,
      isSoftwareGl,
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onControlStart = () => {
      camAnimRef.current.active = false;
      setActivePreset('');
    };
    const onControlChange = () => {
      if (!continuousRef.current && !inRenderFrame) requestRender();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    // Raycasting click support (respecting ancestor visibility)
    const raycaster = new THREE.Raycaster();
    let pointerDownPos = { x: 0, y: 0 };
    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!sceneCallbacks.onClickMesh) return;
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 8) return;
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      rayMouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      rayMouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(rayMouse, camera);
      const hits = raycaster.intersectObjects(rootGroup.children, true);
      const visibleHit = hits.find((h) => isObjectChainVisible(h.object, rootGroup));
      if (visibleHit) {
        sceneCallbacks.onClickMesh(visibleHit.object);
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('3D graphics context paused. Click Reset to restore.');
    };
    const onContextRestored = () => {
      setWebglError(null);
      startLoopIfNeeded();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const handleResize = () => {
      if (!container || disposed) return;
      const w = Math.max(container.clientWidth, 300);
      const h = Math.max(container.clientHeight, 300);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      if (!continuousRef.current) requestRender();
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    startLoopIfNeeded();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      sceneCallbacks.dispose?.();
      disposeObject3D(scene);
      envTex.dispose();
      renderer.dispose();
      container.innerHTML = '';
      sceneRef.current = null;
      cameraRef.current = null;
      controlsRef.current = null;
    };
    // WebGL context initializes once and stays alive across continuous/theme toggles
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Toggle continuous vs on-demand render loop cleanly without destroying WebGL
  useEffect(() => {
    startTickRef.current();
  }, [continuous]);

  // Toggle OrbitControls enabled/disabled for smooth page scrolling on iPad & trackpad
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.enabled = orbitActive;
    }
  }, [orbitActive]);

  // Sync theme background/fog/stage disc smoothly without rebuilding WebGL
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const bgHex = darkMode ? 0x071433 : 0xf2ede3;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.032);
    const stage = scene.getObjectByName('__studio_stage') as THREE.Mesh | undefined;
    if (stage && stage.material instanceof THREE.MeshStandardMaterial) {
      stage.material.color.setHex(darkMode ? 0x0d2152 : 0xe4dfd4);
    }
    requestRenderRef.current();
  }, [darkMode]);

  const moveCameraTo = (pos: [number, number, number], target: [number, number, number], id: string) => {
    camAnimRef.current.pos.set(...pos);
    camAnimRef.current.target.set(...target);
    camAnimRef.current.active = true;
    setActivePreset(id);
    requestRenderRef.current();
  };

  const zoomStep = (factor: number) => {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;
    const offset = camera.position.clone().sub(controls.target);
    const dist = offset.length();
    const nextDist = THREE.MathUtils.clamp(dist * factor, controls.minDistance, controls.maxDistance);
    offset.setLength(nextDist);
    camAnimRef.current.pos.copy(controls.target).add(offset);
    camAnimRef.current.target.copy(controls.target);
    camAnimRef.current.active = true;
    setActivePreset('');
    requestRenderRef.current();
  };

  return (
    <section
      className="relative rounded-xl border border-[#D4D7DF] dark:border-[#1E3A7A] bg-[#F2EDE3] dark:bg-[#071433] overflow-hidden shadow-sm"
      aria-label={title}
    >
      {/* Solid Top Header Band: Title + Camera Presets + Zoom + Specimen Info Toggle */}
      <div className="border-b border-[#D4D7DF] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#0B1F4D] px-4 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2 text-[11px] font-semibold tracking-wide text-[#1B3A8C] dark:text-[#C9A24B]">
            <span>3D INTERACTIVE SANDBOX</span>
            {badgeText && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#475569] dark:text-[#CBD5E1] font-medium">{badgeText}</span>
              </>
            )}
          </div>
          <h3 className="text-sm sm:text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3] leading-snug">
            {title}
          </h3>
          <p className="text-xs text-[#475569] dark:text-[#CBD5E1] leading-snug">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg p-1 bg-[#E6E8EC]/80 dark:bg-[#08173A] border border-[#D4D7DF] dark:border-[#1E3A7A] shrink-0 self-start lg:self-center">
          {cameraPresets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => moveCameraTo(preset.position, preset.target, preset.id)}
              className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[36px] flex items-center gap-1 cursor-pointer ${
                activePreset === preset.id
                  ? 'bg-[#1B3A8C] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'text-[#0B1F4D] dark:text-[#E6E8EC] hover:bg-white/70 dark:hover:bg-[#143072]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{preset.label}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => zoomStep(0.8)}
            aria-label="Zoom in"
            title="Zoom in"
            className="p-2 rounded-md text-xs font-semibold text-[#0B1F4D] dark:text-[#E6E8EC] hover:bg-white/70 dark:hover:bg-[#143072] transition-colors shrink-0 min-h-[36px] min-w-[36px] flex items-center justify-center cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => zoomStep(1.25)}
            aria-label="Zoom out"
            title="Zoom out"
            className="p-2 rounded-md text-xs font-semibold text-[#0B1F4D] dark:text-[#E6E8EC] hover:bg-white/70 dark:hover:bg-[#143072] transition-colors shrink-0 min-h-[36px] min-w-[36px] flex items-center justify-center cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => moveCameraTo(defaultCameraPosition, defaultCameraTarget, 'default')}
            aria-label="Reset camera view"
            title="Reset camera view"
            className="px-2.5 py-1.5 rounded-md text-xs font-semibold text-[#0B1F4D] dark:text-[#E6E8EC] hover:bg-white/70 dark:hover:bg-[#143072] transition-colors whitespace-nowrap shrink-0 min-h-[36px] flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
          {inspectorCard && (
            <button
              type="button"
              onClick={() => setInspectorOpen((v) => !v)}
              aria-label={inspectorOpen ? 'Hide specimen readout' : 'Show specimen readout'}
              aria-expanded={inspectorOpen}
              className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[36px] cursor-pointer ${
                inspectorOpen
                  ? 'bg-[#1B3A8C]/12 text-[#1B3A8C] dark:bg-[#C9A24B]/18 dark:text-[#C9A24B]'
                  : 'text-[#0B1F4D] dark:text-[#E6E8EC] hover:bg-white/70 dark:hover:bg-[#143072]'
              }`}
            >
              <Info className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{inspectorOpen ? 'Hide Info' : 'Info'}</span>
            </button>
          )}
        </div>
      </div>

      {/* WebGL Viewport Container */}
      <div className={`relative w-full ${heightClass}`}>
        <div
          ref={containerRef}
          className={`w-full h-full overflow-hidden ${
            orbitActive
              ? 'cursor-grab active:cursor-grabbing'
              : 'pointer-events-none touch-pan-y opacity-95'
          }`}
        />
        {inspectorCard && inspectorOpen && (
          <div className="hidden sm:block sm:absolute sm:top-3 sm:left-3 z-10 sm:max-w-[280px] pointer-events-auto">
            {inspectorCard}
          </div>
        )}
        {!orbitActive && (
          <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-10 rounded-lg px-3 py-1.5 bg-[#0B1F4D]/90 text-[#FAF8F3] text-xs font-semibold border border-[#C9A24B] whitespace-nowrap">
            Page Scroll Mode active — tap &ldquo;Unlock 3D Orbit&rdquo; below
          </div>
        )}
        {webglError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#FAF8F3] dark:bg-[#0B1F4D]">
            <p className="text-sm font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] mb-2">
              {webglError}
            </p>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1] max-w-md">
              Use the 2D interactive sandboxes below or enable hardware acceleration to inspect the 3D specimen.
            </p>
          </div>
        )}
      </div>

      {/* Phone Inspector Card (kept off canvas on <640px so model stays unobstructed) */}
      {inspectorCard && (
        <div className="sm:hidden px-3 py-2.5 border-t border-[#E6E8EC] dark:border-[#162D66] bg-[#FAF8F3] dark:bg-[#08173A]">
          {inspectorCard}
        </div>
      )}

      {/* Collapsible Bottom Control Dock */}
      <div className="relative z-20 border-t border-[#D4D7DF] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#0B1F4D]">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-b border-[#E6E8EC] dark:border-[#162D66]">
          <span className="text-[11px] font-semibold tracking-wide text-[#475569] dark:text-[#CBD5E1]">
            Drag / touch to orbit · Pinch / scroll or +/- to zoom · Right-drag / 2-finger to pan
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOrbitActive((v) => !v)}
              aria-pressed={!orbitActive}
              title="Switch between 3D camera interaction and unobstructed page scrolling on touch/trackpad"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 min-h-[34px] cursor-pointer ${
                orbitActive
                  ? 'border-[#D4D7DF] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3] hover:bg-[#E6E8EC] dark:hover:bg-[#143072]'
                  : 'border-[#C9A24B] bg-[#C9A24B] text-[#0B1F4D]'
              }`}
            >
              {orbitActive ? (
                <>
                  <Hand className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Scroll Page</span>
                </>
              ) : (
                <>
                  <Move3d className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Unlock 3D Orbit</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setDockOpen((v) => !v)}
              aria-expanded={dockOpen}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold text-[#1B3A8C] dark:text-[#C9A24B] hover:bg-[#E6E8EC] dark:hover:bg-[#143072] transition-colors whitespace-nowrap shrink-0 min-h-[34px] cursor-pointer"
            >
              {dockOpen ? (
                <>
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Hide Controls</span>
                </>
              ) : (
                <>
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Show Controls</span>
                </>
              )}
            </button>
          </div>
        </div>

        {dockOpen && (
          <div className="p-4">
            {renderDockControls(() => requestRenderRef.current())}
          </div>
        )}
      </div>
    </section>
  );
};
