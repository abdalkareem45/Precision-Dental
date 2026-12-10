import { useEffect, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Pause, Play, RotateCcw } from 'lucide-react';

export interface ThreeSceneContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  isSoftwareGl: boolean;
  isDark: boolean;
  requestRender: () => void;
  setPickables: (objects: THREE.Object3D[]) => void;
}

export interface ThreeSceneController {
  update?: (dt: number, elapsed: number) => void;
  onSelect?: (object: THREE.Object3D) => void;
  resetCamera?: () => void;
  dispose?: () => void;
}

interface ThreeViewportProps {
  title: string;
  heightClass?: string;
  isDark: boolean;
  hasAnimation?: boolean;
  fallbackSummary: string;
  legendText?: string;
  dockControls?: ReactNode;
  onSetup: (ctx: ThreeSceneContext) => ThreeSceneController | void;
}

function detectSoftwareWebGL(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const rendererStr = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|Software|Mesa/i.test(rendererStr);
  } catch {
    return false;
  }
}

function isObjectVisibleInHierarchy(obj: THREE.Object3D): boolean {
  let curr: THREE.Object3D | null = obj;
  while (curr) {
    if (!curr.visible) return false;
    curr = curr.parent;
  }
  return true;
}

export function ThreeViewport({
  title,
  heightClass = 'h-[310px] sm:h-[360px] lg:h-[400px]',
  isDark,
  hasAnimation = true,
  fallbackSummary,
  legendText,
  dockControls,
  onSetup,
}: ThreeViewportProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const requestRenderRef = useRef<() => void>(() => {});
  const resetCamRef = useRef<() => void>(() => {});
  const isPlayingRef = useRef<boolean>(hasAnimation);
  const [isPlaying, setIsPlaying] = useState<boolean>(hasAnimation);
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [webglError, setWebglError] = useState<string | null>(null);

  const onSetupRef = useRef(onSetup);
  onSetupRef.current = onSetup;

  useEffect(() => {
    isPlayingRef.current = isPlaying;
    requestRenderRef.current();
  }, [isPlaying]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    setWebglError(null);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced && hasAnimation) {
      isPlayingRef.current = false;
      setIsPlaying(false);
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglError('WebGL hardware acceleration is unavailable in this browser.');
      return;
    }

    const gl = renderer.getContext();
    const isSoftwareGl = detectSoftwareWebGL(gl);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = isDark ? 1.08 : 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    const initWidth = Math.max(mount.clientWidth, 280);
    const initHeight = Math.max(mount.clientHeight, 240);
    renderer.setSize(initWidth, initHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';

    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(isDark ? 0x071330 : 0xf4f1e8);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    // 3-Point Warm / Cool Clinical Studio Lighting
    const hemi = new THREE.HemisphereLight(
      isDark ? 0x9bb8ff : 0xfffaf0,
      isDark ? 0x0b1f4d : 0xd0d6e2,
      isDark ? 0.72 : 0.82
    );
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, isDark ? 1.65 : 1.85);
    keyLight.position.set(5, 7, 6);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x9dc4ff, isDark ? 0.7 : 0.58);
    fillLight.position.set(-6, 3, -3);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xe4c26b, isDark ? 0.72 : 0.48);
    rimLight.position.set(0, 4, -7);
    scene.add(rimLight);

    const camera = new THREE.PerspectiveCamera(42, initWidth / initHeight, 0.1, 120);
    camera.position.set(0, 2.4, 6.0);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 1.8;
    controls.maxDistance = 16.0;
    controls.maxPolarAngle = Math.PI * 0.9;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };

    let pickables: THREE.Object3D[] = [];
    const setPickables = (objs: THREE.Object3D[]) => {
      pickables = objs;
    };

    let renderQueued = false;
    let disposed = false;
    let rafId = 0;
    let softwareTimerId = 0;
    let animElapsed = 0;

    const requestRender = () => {
      if (disposed || renderQueued) return;
      renderQueued = true;
      rafId = window.requestAnimationFrame(drawFrame);
    };
    requestRenderRef.current = requestRender;

    const controller =
      onSetupRef.current({
        scene,
        camera,
        renderer,
        controls,
        isSoftwareGl,
        isDark,
        requestRender,
        setPickables,
      }) || {};

    const defaultCamPos = camera.position.clone();
    const defaultTarget = controls.target.clone();
    controls.update();

    resetCamRef.current = () => {
      if (controller.resetCamera) {
        controller.resetCamera();
      } else {
        camera.position.copy(defaultCamPos);
        controls.target.copy(defaultTarget);
        controls.update();
      }
      requestRender();
    };

    const timer = new THREE.Timer();
    const drawFrame = () => {
      renderQueued = false;
      if (disposed) return;

      timer.update();
      const rawDt = Math.min(timer.getDelta(), 0.05);
      const dt = isPlayingRef.current ? rawDt : 0;
      animElapsed += dt;

      // CRITICAL: Always invoke controller.update so state/slider changes sync immediately
      // even when hasAnimation={false} or paused!
      if (controller.update) {
        controller.update(dt, animElapsed);
      }

      const needsDamp = controls.update();
      renderer.render(scene, camera);

      if (disposed) return;
      if ((isPlayingRef.current && hasAnimation && controller.update) || needsDamp) {
        if (isSoftwareGl && isPlayingRef.current && hasAnimation) {
          softwareTimerId = window.setTimeout(() => {
            if (!disposed) requestRender();
          }, 55);
        } else {
          requestRender();
        }
      }
    };

    const onControlChange = () => requestRender();
    controls.addEventListener('change', onControlChange);

    // Raycast click without interfering with orbit/pinch drags
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let activePointerId: number | null = null;
    renderer.domElement.style.cursor = 'grab';

    const updateNdcFromEvent = (ev: PointerEvent): boolean => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return false;
      pointerNdc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      return true;
    };

    const handlePointerDown = (ev: PointerEvent) => {
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      activePointerId = ev.pointerId;
      downX = ev.clientX;
      downY = ev.clientY;
    };

    const handlePointerMove = (ev: PointerEvent) => {
      if (ev.pointerType !== 'mouse' || pickables.length === 0) return;
      if (ev.buttons !== 0) {
        renderer.domElement.style.cursor = 'grabbing';
        return;
      }
      if (!updateNdcFromEvent(ev)) return;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(pickables, true);
      const visibleHit = hits.find((h) => isObjectVisibleInHierarchy(h.object));
      renderer.domElement.style.cursor = visibleHit ? 'pointer' : 'grab';
    };

    const handlePointerUp = (ev: PointerEvent) => {
      const matchesPointer = activePointerId === null || activePointerId === ev.pointerId;
      activePointerId = null;
      if (!matchesPointer || !controller.onSelect || pickables.length === 0) return;
      const dist = Math.hypot(ev.clientX - downX, ev.clientY - downY);
      if (dist > 12) return;
      if (!updateNdcFromEvent(ev)) return;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(pickables, true);
      const visibleHit = hits.find((h) => isObjectVisibleInHierarchy(h.object));
      if (visibleHit) {
        controller.onSelect(visibleHit.object);
        requestRender();
      }
    };

    const handlePointerCancel = () => {
      activePointerId = null;
      renderer.domElement.style.cursor = 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);
    renderer.domElement.addEventListener('pointercancel', handlePointerCancel);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('3D graphics context paused. Switch tabs or reload to restore.');
    };
    const handleContextRestored = () => {
      setWebglError(null);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const ro = new ResizeObserver((entries) => {
      if (disposed) return;
      for (const entry of entries) {
        const w = Math.max(Math.floor(entry.contentRect.width), 240);
        const h = Math.max(Math.floor(entry.contentRect.height), 220);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      }
    });
    ro.observe(mount);

    // Sync initial state immediately on first frame
    requestRender();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(softwareTimerId);
      ro.disconnect();
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('pointercancel', handlePointerCancel);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      controller.dispose?.();

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Points) {
          obj.geometry?.dispose();
          const mat = obj.material;
          if (Array.isArray(mat)) {
            mat.forEach((m) => m.dispose());
          } else if (mat) {
            mat.dispose();
          }
        }
      });

      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      try {
        renderer.forceContextLoss();
      } catch {
        // ignore if already lost
      }
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [isDark, hasAnimation]);

  return (
    <div className="w-full rounded-xl overflow-hidden border border-[#E6E8EC] dark:border-[#1E3A7A] bg-[#F4F1E8] dark:bg-[#071330]">
      {/* Unobstructed 3D WebGL Stage */}
      <div className={`relative w-full ${heightClass}`}>
        {webglError ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center gap-3">
            <p className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">{title}</p>
            <p className="text-xs text-[#4B5873] dark:text-[#CBD5E1] max-w-md">{webglError}</p>
            <p className="text-xs text-[#1B3A8C] dark:text-[#DFB85E] max-w-md">{fallbackSummary}</p>
          </div>
        ) : (
          <div
            ref={mountRef}
            className="w-full h-full"
            role="img"
            aria-label={`${title}: ${fallbackSummary}`}
          />
        )}

        {/* Non-blocking Top-Left Orbit Hint */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-[#0B1F4D]/85 dark:text-[#FAF8F3]/90 bg-[#FAF8F3]/90 dark:bg-[#0B1F4D]/90 px-2.5 py-1 rounded-lg border border-[#E6E8EC] dark:border-[#1E3A7A]">
          <span>Drag to orbit</span>
          <span aria-hidden="true" className="text-[#C9A24B]">·</span>
          <span>Pinch / Scroll to zoom</span>
          {legendText && (
            <>
              <span aria-hidden="true" className="text-[#C9A24B]">·</span>
              <span className="font-semibold text-[#1B3A8C] dark:text-[#DFB85E]">{legendText}</span>
            </>
          )}
        </div>

        {/* Compact Top-Right Camera / Playback Controls */}
        <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
          {hasAnimation && (
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="min-h-[36px] px-2.5 rounded-lg bg-[#1B3A8C] text-[#FAF8F3] text-xs font-semibold flex items-center gap-1 cursor-pointer touch-manipulation shadow-sm hover:opacity-90"
              aria-label={isPlaying ? 'Pause 3D simulation' : 'Play 3D simulation'}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => resetCamRef.current()}
            className="min-h-[36px] px-2.5 rounded-lg border border-[#E6E8EC] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#0B1F4D] text-[#0B1F4D] dark:text-[#FAF8F3] text-xs font-semibold flex items-center gap-1 cursor-pointer touch-manipulation shadow-sm hover:border-[#C9A24B]"
            aria-label="Reset 3D camera view"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#C9A24B]" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Dedicated Unobstructed Control Deck Below the 3D Stage */}
      {dockControls && (
        <div className="border-t border-[#E6E8EC] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#0B1F4D]">
          <div className="flex items-center justify-between px-3.5 py-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#1B3A8C] dark:text-[#DFB85E]">
              Interactive 3D Controls
            </span>
            <button
              type="button"
              onClick={() => setDockOpen((v) => !v)}
              className="min-h-[34px] px-2 rounded-lg text-xs font-semibold text-[#1B3A8C] dark:text-[#DFB85E] flex items-center gap-1 cursor-pointer touch-manipulation"
              aria-expanded={dockOpen}
            >
              <span>{dockOpen ? 'Collapse' : 'Expand'}</span>
              {dockOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
          {dockOpen && (
            <div className="px-3.5 pb-3.5 pt-1 border-t border-[#E6E8EC]/70 dark:border-[#1E3A7A]/70">
              {dockControls}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
