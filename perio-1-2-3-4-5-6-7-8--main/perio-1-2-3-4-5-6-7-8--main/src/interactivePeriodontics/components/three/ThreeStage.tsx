import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Maximize2, Minimize2, RotateCcw, SlidersHorizontal, ChevronDown } from 'lucide-react';

export interface ThreeStageHandle {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  requestRender: () => void;
  isDark: boolean;
}

interface ThreeStageProps {
  title: string;
  subtitle: string;
  badgeText?: string;
  isDark: boolean;
  /** Optional continuous tick function; when provided, updates at paced intervals on software GL or 60fps on hardware */
  onTick?: (elapsedSec: number, deltaSec: number) => void;
  /** Setup callback invoked once renderer & scene are ready. Return a cleanup function for custom geometries/materials. */
  onSetup: (handle: ThreeStageHandle) => (() => void) | void;
  /** Sync reactive props/state into the 3D scene without tearing down WebGL */
  onUpdate?: (handle: ThreeStageHandle) => void;
  /** Accessible description of what the 3D diagram demonstrates (also serves as non-WebGL fallback) */
  accessibleSummary: string;
  /** Compact interactive controls rendered in a collapsible bottom bar inside the sandbox */
  controls?: React.ReactNode;
  /** Optional compact legend items overlaid subtly at top-left */
  legend?: { label: string; color: string }[];
  defaultCameraPos?: [number, number, number];
  defaultTarget?: [number, number, number];
  heightClassName?: string;
}

export const ThreeStage: React.FC<ThreeStageProps> = ({
  title,
  subtitle,
  badgeText = 'Clinical Model',
  isDark,
  onTick,
  onSetup,
  onUpdate,
  accessibleSummary,
  controls,
  legend,
  defaultCameraPos = [4.6, 3.2, 5.8],
  defaultTarget = [0, 0.2, 0],
  heightClassName = 'h-[360px] sm:h-[420px] lg:h-[460px]',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<ThreeStageHandle | null>(null);
  const controlsOrbitRef = useRef<OrbitControls | null>(null);
  const onTickRef = useRef(onTick);
  onTickRef.current = onTick;

  const [webglError, setWebglError] = useState<string | null>(null);
  const [controlsOpen, setControlsOpen] = useState<boolean>(true);
  const [expanded, setExpanded] = useState<boolean>(false);
  const clinicalBadgeText = badgeText
    .replace(/\b(?:2D|3D)\s+model\b/gi, 'CLINICAL MODEL')
    .replace(/\b(?:2D|3D)\s+(?:interactive\s+)?lab\b/gi, 'CLINICAL LAB')
    .replace(/\b(?:2D|3D)\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  // Sync dark background without recreating WebGL context
  useEffect(() => {
    const h = handleRef.current;
    if (!h) return;
    h.isDark = isDark;
    h.scene.background = null;
    h.requestRender();
  }, [isDark]);

  // Sync reactive updates when props/sliders change
  useEffect(() => {
    const h = handleRef.current;
    if (!h || !onUpdate) return;
    onUpdate(h);
    h.requestRender();
  });

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        alpha: true,
      });
    } catch {
      setWebglError('WebGL rendering is unavailable in this browser context.');
      return;
    }

    const gl = renderer.getContext();
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = debugInfo ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '') : '';
    const isSoftwareGl = /SwiftShader|llvmpipe|Software|Mesa/i.test(rendererStr);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1.25 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';

    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);

    renderer.setClearColor(0x000000, 0);
    const scene = new THREE.Scene();
    scene.background = null;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const width = Math.max(mount.clientWidth, 300);
    const height = Math.max(mount.clientHeight, 240);
    renderer.setSize(width, height, false);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(...defaultCameraPos);

    // Three-point clinical studio rig
    const hemi = new THREE.HemisphereLight(0xdce8ff, 0x8a7d6c, 0.82);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff6e9, 1.85);
    keyLight.position.set(5.5, 7.5, 6.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xc3d8ff, 0.75);
    rimLight.position.set(-5.0, 4.0, -5.0);
    scene.add(rimLight);

    const orbit = new OrbitControls(camera, renderer.domElement);
    orbit.target.set(...defaultTarget);
    orbit.enableDamping = true;
    orbit.dampingFactor = 0.08;
    orbit.minDistance = 2.4;
    orbit.maxDistance = 14.0;
    orbit.maxPolarAngle = Math.PI * 0.82;
    orbit.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    orbit.update();
    controlsOrbitRef.current = orbit;

    let rafId = 0;
    let disposed = false;
    let renderScheduled = false;
    let lastTime = performance.now();
    let elapsed = 0;

    const renderFrame = () => {
      if (disposed) return;
      renderScheduled = false;
      orbit.update();
      renderer.render(scene, camera);
    };

    const requestRender = () => {
      if (disposed || renderScheduled) return;
      renderScheduled = true;
      rafId = window.requestAnimationFrame(renderFrame);
    };

    const handle: ThreeStageHandle = {
      scene,
      camera,
      requestRender,
      isDark,
    };
    handleRef.current = handle;

    const userCleanup = onSetup(handle);
    if (onUpdate) {
      onUpdate(handle);
    }

    const onOrbitChange = () => {
      if (!onTickRef.current) {
        requestRender();
      }
    };
    orbit.addEventListener('change', onOrbitChange);

    // ResizeObserver for crisp layout across iPad rotation / expand toggle
    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed) return;
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(Math.floor(entry.contentRect.width), 100);
      const h = Math.max(Math.floor(entry.contentRect.height), 100);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      requestRender();
    });
    resizeObserver.observe(mount);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('3D graphics context paused. Tap Reset View or reload to restore.');
    };
    const onContextRestored = () => {
      setWebglError(null);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Loop or single render depending on whether onTick is provided
    let timerId = 0;
    const tickLoop = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;
      if (onTickRef.current) {
        onTickRef.current(elapsed, dt);
        orbit.update();
        renderer.render(scene, camera);
        if (isSoftwareGl) {
          timerId = window.setTimeout(() => {
            if (!disposed) rafId = window.requestAnimationFrame(tickLoop);
          }, 34);
        } else {
          rafId = window.requestAnimationFrame(tickLoop);
        }
      }
    };

    if (onTickRef.current) {
      rafId = window.requestAnimationFrame(tickLoop);
    } else {
      requestRender();
    }

    return () => {
      disposed = true;
      handleRef.current = null;
      controlsOrbitRef.current = null;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      resizeObserver.disconnect();
      orbit.removeEventListener('change', onOrbitChange);
      orbit.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      if (typeof userCleanup === 'function') {
        userCleanup();
      }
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
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleResetView = () => {
    const h = handleRef.current;
    const orbit = controlsOrbitRef.current;
    if (!h || !orbit) return;
    h.camera.position.set(...defaultCameraPos);
    orbit.target.set(...defaultTarget);
    orbit.update();
    h.requestRender();
  };

  return (
    <section
      aria-label={title}
      className={
        expanded
          ? 'fixed inset-3 z-50 flex flex-col rounded-2xl border border-[#C9A24B]/50 bg-[#071433] shadow-2xl overflow-auto'
          : 'flex flex-col rounded-2xl border border-[#E6E8EC] dark:border-[#1E3A7A] bg-white/90 dark:bg-[#0B1F4D]/85 shadow-sm overflow-hidden'
      }
    >
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[#E6E8EC] dark:border-[#1E3A7A]">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold tracking-wider uppercase text-[#C9A24B]">
            {clinicalBadgeText} · Drag to Orbit · Pinch/Scroll to Zoom
          </div>
          <h3 className="text-sm sm:text-base font-bold text-[#0B1F4D] dark:text-[#FAF8F3] truncate">
            {title}
          </h3>
          <p className="text-xs text-[#0B1F4D]/70 dark:text-[#E6E8EC]/80 line-clamp-1">{subtitle}</p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleResetView}
            className="min-h-[40px] min-w-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-[#E6E8EC] dark:border-[#24438F] text-[#0B1F4D] dark:text-[#FAF8F3] hover:border-[#C9A24B] focus-visible:outline-2 focus-visible:outline-[#C9A24B] transition-colors cursor-pointer"
            aria-label={`Reset clinical model camera for ${title}`}
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#C9A24B]" />
            <span className="hidden sm:inline">Reset View</span>
          </button>
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-[#E6E8EC] dark:border-[#24438F] text-[#0B1F4D] dark:text-[#FAF8F3] hover:border-[#C9A24B] focus-visible:outline-2 focus-visible:outline-[#C9A24B] transition-colors cursor-pointer"
            aria-label={expanded ? `Exit fullscreen for ${title}` : `Expand clinical model for ${title}`}
          >
            {expanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div
        data-pd-model-layout
        className={`grid min-h-0 gap-4 p-4 ${expanded ? 'flex-1' : ''}`}
      >
        {/* Clinical model viewer */}
        <div
          data-pd-viewer-stage
          className={`relative w-full min-h-[380px] ${expanded ? 'h-full' : heightClassName} overflow-hidden rounded-xl border border-white/15 select-none`}
        >
          <div ref={mountRef} className="absolute inset-0 h-full w-full" />

          {legend && legend.length > 0 && (
            <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-2 max-w-[85%]">
              {legend.map((item) => (
                <div
                  key={item.label}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[13px] font-medium bg-[rgba(7,20,51,0.92)] text-[#FAF8F3] border border-[#C9A24B]/45 shadow-xs"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          )}

          {webglError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#071433]">
              <p className="text-sm font-semibold text-[#FAF8F3] mb-2">
                {webglError}
              </p>
              <p className="text-[13px] text-[#E6E8EC] max-w-md">
                {accessibleSummary}
              </p>
            </div>
          )}
        </div>

        <aside className="min-w-0 rounded-xl border border-white/15 bg-[#071433] p-4">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#C9A24B]">
            Clinical Model Goals
          </p>
          <p className="mt-2 text-[13px] leading-relaxed text-[#E6E8EC]">{subtitle}</p>
          {controls && (
            <div className="mt-4 border-t border-white/10 pt-3">
              <button
                type="button"
                onClick={() => setControlsOpen((open) => !open)}
                className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-lg border border-white/15 bg-[#0B1F4D] px-3 py-2 text-left text-sm font-semibold text-[#FAF8F3] hover:border-[#C9A24B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B]"
                aria-expanded={controlsOpen}
              >
                <span className="inline-flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-[#C9A24B]" />
                  Interactive Controls
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-[#C9A24B] transition-transform ${controlsOpen ? 'rotate-180' : ''}`}
                />
              </button>
              {controlsOpen && <div className="pt-3">{controls}</div>}
            </div>
          )}
          <details className="mt-4 rounded-lg border border-white/10 bg-[#0B1F4D] p-3">
            <summary className="cursor-pointer text-sm font-semibold text-[#FAF8F3] focus-visible:outline-2 focus-visible:outline-[#C9A24B]">
              Structural Guide &amp; Anatomical Summary
            </summary>
            <p className="mt-2 text-[13px] leading-relaxed text-[#E6E8EC]">{accessibleSummary}</p>
          </details>
        </aside>
      </div>

      <p className="sr-only">{accessibleSummary}</p>
    </section>
  );
};
