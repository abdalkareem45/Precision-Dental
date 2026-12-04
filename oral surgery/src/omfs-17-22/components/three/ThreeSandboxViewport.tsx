import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';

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
  controls: OrbitControls;
  isSoftwareGl: boolean;
  requestRender: () => void;
  setCameraTarget: (pos: [number, number, number], target: [number, number, number]) => void;
}

interface ThreeSandboxViewportProps {
  title: string;
  subtitle: string;
  presets?: CameraPreset[];
  defaultCamera?: { position: [number, number, number]; target: [number, number, number] };
  continuousAnimation?: boolean;
  heightClass?: string;
  isDark?: boolean;
  /** Called once when the scene mounts; returns an optional cleanup & per-frame tick */
  onSetup: (ctx: ThreeSceneContext) => {
    onFrame?: (elapsed: number, delta: number) => void;
    onClickMesh?: (object: THREE.Object3D, point: THREE.Vector3) => void;
    onThemeChange?: (dark: boolean) => void;
    dispose?: () => void;
  };
  /** Optional React HUD readout overlaid at top-left or bottom-left inside dock */
  activeAnnotation?: {
    title: string;
    detail: string;
    tag?: string;
  } | null;
  /** Interactive controls rendered inside the collapsible bottom dock */
  children?: React.ReactNode;
}

let cachedSoftwareGl: boolean | null = null;
function detectSoftwareGl(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = true;
    return true;
  }
}

export function disposeObject3D(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const mat = mesh.material;
    if (mat) {
      const mats = Array.isArray(mat) ? mat : [mat];
      for (const m of mats) {
        for (const key of Object.keys(m)) {
          const val = (m as unknown as Record<string, unknown>)[key];
          if (val && typeof val === 'object' && 'isTexture' in val) {
            (val as THREE.Texture).dispose();
          }
        }
        m.dispose();
      }
    }
  });
}

export const ThreeSandboxViewport: React.FC<ThreeSandboxViewportProps> = ({
  title,
  subtitle,
  presets = [],
  defaultCamera = { position: [5.5, 3.8, 6.5], target: [0, 0.3, 0] },
  continuousAnimation = true,
  heightClass = 'h-[470px] sm:h-[520px]',
  isDark = false,
  onSetup,
  activeAnnotation,
  children,
}) => {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const [dockOpen, setDockOpen] = useState(true);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [activePresetId, setActivePresetId] = useState<string>(presets[0]?.id ?? '');

  const onSetupRef = useRef(onSetup);
  onSetupRef.current = onSetup;

  const cameraSetterRef = useRef<((pos: [number, number, number], target: [number, number, number]) => void) | null>(null);
  const themeCallbackRef = useRef<((dark: boolean) => void) | null>(null);
  const sceneBgRef = useRef<THREE.Scene | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('WebGL rendering is unavailable on this browser context.');
      return;
    }

    const width = Math.max(mount.clientWidth, 320);
    const height = Math.max(mount.clientHeight, 320);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('aria-label', `${title} interactive 3D viewport`);

    const scene = new THREE.Scene();
    const bgHex = isDark ? 0x07122c : 0xf1f4fa;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.022);
    sceneBgRef.current = scene;

    // Studio PMREM Environment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(...defaultCamera.position);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...defaultCamera.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.4;
    controls.maxDistance = 18;
    controls.maxPolarAngle = Math.PI * 0.85;
    controls.update();

    // 3-Point Studio Lighting Rig
    const hemi = new THREE.HemisphereLight(0xeef4ff, 0x243356, 0.72);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff6e5, 1.55);
    keyLight.position.set(6, 9, 6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    const d = 6;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 25;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7aa4ff, 0.7);
    rimLight.position.set(-6, 4, -5);
    scene.add(rimLight);

    // Grounded Surgical Pedestal & Radial Contact Shadow Plane
    const pedestalGroup = new THREE.Group();
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sctx = shadowCanvas.getContext('2d');
    if (sctx) {
      const grad = sctx.createRadialGradient(64, 64, 6, 64, 64, 60);
      grad.addColorStop(0, 'rgba(11, 31, 77, 0.34)');
      grad.addColorStop(0.55, 'rgba(11, 31, 77, 0.12)');
      grad.addColorStop(1, 'rgba(11, 31, 77, 0)');
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 128, 128);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    shadowTex.colorSpace = THREE.SRGBColorSpace;
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(9.5, 9.5),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.7 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.62;
    pedestalGroup.add(shadowPlane);

    const ringGeo = new THREE.RingGeometry(2.65, 2.72, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xc9a24b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.35,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = -1.6;
    pedestalGroup.add(ringMesh);
    scene.add(pedestalGroup);

    // Smooth camera preset transition state
    let camTransitionActive = false;
    const desiredCamPos = new THREE.Vector3(...defaultCamera.position);
    const desiredTarget = new THREE.Vector3(...defaultCamera.target);

    const setCameraTarget = (pos: [number, number, number], target: [number, number, number]) => {
      desiredCamPos.set(...pos);
      desiredTarget.set(...target);
      camTransitionActive = true;
      requestRender();
    };
    cameraSetterRef.current = setCameraTarget;

    const onControlStart = () => {
      camTransitionActive = false;
    };
    controls.addEventListener('start', onControlStart);

    // Paced rendering & on-demand coalescing
    let disposed = false;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    const clock = new THREE.Clock();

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
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    const requestRender = () => {
      if (disposed || continuousAnimation) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const delta = Math.min(clock.getDelta(), 0.08);
        if (camTransitionActive) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredCamPos.x, 7, delta);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredCamPos.y, 7, delta);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredCamPos.z, 7, delta);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, desiredTarget.x, 7, delta);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, desiredTarget.y, 7, delta);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, desiredTarget.z, 7, delta);
          if (camera.position.distanceTo(desiredCamPos) < 0.02 && controls.target.distanceTo(desiredTarget) < 0.02) {
            camTransitionActive = false;
          }
        }
        controls.update();
        setupResult.onFrame?.(clock.getElapsedTime(), delta);
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty || camTransitionActive) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };
    requestRenderRef.current = requestRender;

    const setupResult = onSetupRef.current({
      scene,
      camera,
      renderer,
      controls,
      isSoftwareGl,
      requestRender,
      setCameraTarget,
    });
    themeCallbackRef.current = setupResult.onThemeChange ?? null;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onControlsChange = () => {
      if (!continuousAnimation) requestRender();
    };
    controls.addEventListener('change', onControlsChange);

    // Raycasting on pointer click (only if user did not drag)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!setupResult.onClickMesh) return;
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      if (dist > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(scene.children, true);
      for (const hit of hits) {
        if (hit.object.userData?.interactiveId || hit.object.parent?.userData?.interactiveId) {
          setupResult.onClickMesh(hit.object, hit.point);
          break;
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Context loss safety
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('WebGL context lost. Switch tabs or reload to restore 3D view.');
    };
    const onContextRestored = () => {
      setWebglError(null);
      if (!continuousAnimation) requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Resize observer
    const ro = new ResizeObserver((entries) => {
      if (disposed) return;
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 280);
        const h = Math.max(entry.contentRect.height, 280);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        if (!continuousAnimation) requestRender();
      }
    });
    ro.observe(mount);

    // Continuous loop or initial render
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.06);
      const elapsed = clock.getElapsedTime();
      if (camTransitionActive) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredCamPos.x, 7, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredCamPos.y, 7, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredCamPos.z, 7, delta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, desiredTarget.x, 7, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, desiredTarget.y, 7, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, desiredTarget.z, 7, delta);
        if (camera.position.distanceTo(desiredCamPos) < 0.02 && controls.target.distanceTo(desiredTarget) < 0.02) {
          camTransitionActive = false;
        }
      }
      controls.update();
      setupResult.onFrame?.(elapsed, reducedMotion ? 0 : delta);
      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    if (continuousAnimation) {
      if (isSoftwareGl) {
        renderer.render(scene, camera);
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    } else {
      requestRender();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlsChange);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      setupResult.dispose?.();
      disposeObject3D(scene);
      envTarget.dispose();
      renderer.dispose();
      mount.innerHTML = '';
    };
  }, []);

  // Sync theme changes to existing 3D background/fog without tearing down canvas
  useEffect(() => {
    const scene = sceneBgRef.current;
    if (!scene) return;
    const bgHex = isDark ? 0x07122c : 0xf1f4fa;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.022);
    themeCallbackRef.current?.(isDark);
    requestRenderRef.current?.();
  }, [isDark]);

  const handlePreset = (preset: CameraPreset) => {
    setActivePresetId(preset.id);
    cameraSetterRef.current?.(preset.position, preset.target);
  };

  const handleResetCamera = () => {
    setActivePresetId(presets[0]?.id ?? '');
    cameraSetterRef.current?.(defaultCamera.position, defaultCamera.target);
  };

  return (
    <section className="relative overflow-hidden rounded-xl border border-[#E6E8EC] bg-white shadow-sm dark:border-[#1E356D] dark:bg-[#0B1F4D]">
      {/* Viewport Canvas Wrapper */}
      <div className={`relative w-full ${heightClass} bg-[#F1F4FA] dark:bg-[#07122C]`}>
        {/* Isolated empty mount container for WebGL */}
        <div ref={canvasMountRef} className="h-full w-full" />

        {webglError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#F1F4FA] p-6 text-center dark:bg-[#07122C]">
            <p className="text-sm font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
              3D WebGL Viewport Unavailable
            </p>
            <p className="max-w-md text-xs text-[#475569] dark:text-[#CBD5E1]">{webglError}</p>
          </div>
        )}

        {/* Top-Left Minimal Spec Header (No backdrop-blur over WebGL) */}
        <div className="pointer-events-none absolute top-3 left-3 z-10 max-w-[78%] sm:max-w-md">
          <div className="pointer-events-auto inline-flex flex-col gap-0.5 rounded-lg border border-[#E6E8EC] bg-white/95 px-3.5 py-2 shadow-sm dark:border-[#1E356D] dark:bg-[#0B1F4D]/95">
            <div className="flex items-center gap-2 text-[11px] font-medium text-[#1B3A8C] dark:text-[#C9A24B]">
              <span>Interactive 3D Sandbox</span>
              <span aria-hidden="true">·</span>
              <span>Drag to Orbit / Scroll to Zoom</span>
            </div>
            <h3 className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3] sm:text-base">
              {title}
            </h3>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">{subtitle}</p>
          </div>
        </div>

        {/* Top-Right Compact Camera Reset + Presets */}
        <div className="absolute top-3 right-3 z-10 flex flex-wrap items-center justify-end gap-1.5">
          {presets.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => handlePreset(p)}
              className={`min-h-[34px] rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] ${
                activePresetId === p.id
                  ? 'border-[#C9A24B] bg-[#0B1F4D] text-[#FAF8F3] dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                  : 'border-[#E6E8EC] bg-white/95 text-[#0B1F4D] hover:border-[#C9A24B] dark:border-[#1E356D] dark:bg-[#0B1F4D]/95 dark:text-[#FAF8F3]'
              }`}
            >
              {p.label}
            </button>
          ))}
          <button
            type="button"
            onClick={handleResetCamera}
            aria-label="Reset camera view"
            title="Reset camera view"
            className="flex min-h-[34px] min-w-[34px] items-center justify-center rounded-md border border-[#E6E8EC] bg-white/95 text-[#0B1F4D] transition-colors hover:border-[#C9A24B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] dark:border-[#1E356D] dark:bg-[#0B1F4D]/95 dark:text-[#FAF8F3]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Optional Live Clinical Callout (Positioned cleanly at top-left below title, never blocking center) */}
        {activeAnnotation && (
          <div className="pointer-events-none absolute bottom-14 left-3 z-10 max-w-xs sm:max-w-sm">
            <div className="pointer-events-auto rounded-lg border border-[#C9A24B]/60 bg-white/95 px-3 py-2 shadow-sm dark:bg-[#0B1F4D]/95">
              {activeAnnotation.tag && (
                <div className="text-[11px] font-semibold text-[#1B3A8C] dark:text-[#C9A24B]">
                  {activeAnnotation.tag}
                </div>
              )}
              <div className="text-xs font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">
                {activeAnnotation.title}
              </div>
              <div className="mt-0.5 text-[11px] leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                {activeAnnotation.detail}
              </div>
            </div>
          </div>
        )}

        {/* Collapsible Bottom Control Dock Toggle */}
        <div className="absolute bottom-2 left-1/2 z-20 -translate-x-1/2">
          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E6E8EC] bg-white/95 px-3 py-1 text-xs font-semibold text-[#0B1F4D] shadow-sm transition-colors hover:border-[#C9A24B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] dark:border-[#1E356D] dark:bg-[#0B1F4D]/95 dark:text-[#FAF8F3]"
          >
            {dockOpen ? (
              <>
                <ChevronDown className="h-3.5 w-3.5 text-[#C9A24B]" />
                <span className="whitespace-nowrap">Hide Controls</span>
              </>
            ) : (
              <>
                <ChevronUp className="h-3.5 w-3.5 text-[#C9A24B]" />
                <span className="whitespace-nowrap">Show Controls</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Dock Content (Placed cleanly beneath viewport when expanded so center 3D model is never occluded!) */}
      {dockOpen && children && (
        <div className="border-t border-[#E6E8EC] bg-[#FAF8F3] px-4 py-3.5 dark:border-[#1E356D] dark:bg-[#081638]">
          {children}
        </div>
      )}
    </section>
  );
};
