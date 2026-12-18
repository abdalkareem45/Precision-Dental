import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Maximize2, Minimize2, RotateCcw, Box } from 'lucide-react';
import { sanitizeStudentFacingCopy } from '../utils/student-facing-copy';

export interface CameraPreset {
  id: string;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface ThreeSceneContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  root: THREE.Group;
  requestRender: () => void;
}

export interface ThreeViewportProps {
  title: string;
  subtitle?: string;
  isDark: boolean;
  heightClass?: string;
  cameraPosition?: [number, number, number];
  cameraTarget?: [number, number, number];
  presets?: CameraPreset[];
  onInit: (ctx: ThreeSceneContext) => (() => void) | void;
  onFrame?: (dt: number, elapsed: number, ctx: ThreeSceneContext) => boolean | void;
  legend?: { label: string; color: string }[];
  fallbackSummary?: string;
  children?: React.ReactNode;
}

function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const mat = (mesh as { material?: THREE.Material | THREE.Material[] }).material;
    if (mat) {
      const materials = Array.isArray(mat) ? mat : [mat];
      materials.forEach((m) => {
        Object.values(m).forEach((val) => {
          if (val && typeof val === 'object' && 'isTexture' in val && (val as THREE.Texture).isTexture) {
            (val as THREE.Texture).dispose();
          }
        });
        m.dispose();
      });
    }
  });
}

export function ThreeViewport({
  title,
  subtitle,
  isDark,
  heightClass = 'h-[360px] sm:h-[420px] lg:h-[440px]',
  cameraPosition = [0, 3.2, 5.4],
  cameraTarget = [0, 0.2, 0],
  presets,
  onInit,
  onFrame,
  legend,
  fallbackSummary,
  children,
}: ThreeViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const ctxRef = useRef<ThreeSceneContext | null>(null);
  const onInitRef = useRef(onInit);
  const onFrameRef = useRef(onFrame);
  onInitRef.current = onInit;
  onFrameRef.current = onFrame;

  const [webglError, setWebglError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [activePreset, setActivePreset] = useState<string>(presets?.[0]?.id ?? 'default');

  const initialPosRef = useRef(cameraPosition);
  const initialTargetRef = useRef(cameraTarget);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let pmrem: THREE.PMREMGenerator | null = null;
    let envTexture: THREE.Texture | null = null;
    let controls: OrbitControls | null = null;
    let rafId = 0;
    let userCleanup: (() => void) | void;
    let disposed = false;

    try {
      const width = Math.max(container.clientWidth, 320);
      const height = Math.max(container.clientHeight, 260);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        alpha: true,
      });

      const gl = renderer.getContext();
      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
      const rendererName = debugInfo ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)) : '';
      const isSoftwareGl = /swiftshader|llvmpipe|software/i.test(rendererName);

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2));
      renderer.setSize(width, height);
      renderer.setClearColor(0x000000, 0);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFShadowMap;
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.touchAction = 'none';
      renderer.domElement.setAttribute('aria-label', `${sanitizeStudentFacingCopy(title)} clinical model viewport`);

      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = null;

      pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      envTexture = pmrem.fromScene(roomEnv, 0.04).texture;
      scene.environment = envTexture;
      roomEnv.dispose();

      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      camera.position.set(...initialPosRef.current);

      controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.minDistance = 2.0;
      controls.maxDistance = 13.0;
      controls.maxPolarAngle = Math.PI * 0.88;
      controls.target.set(...initialTargetRef.current);
      controls.touches = {
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN,
      };
      controls.update();

      // Studio dental lighting
      const hemi = new THREE.HemisphereLight(0xfff9ee, isDark ? 0x0d1b3e : 0xdbe1ec, 0.72);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight(0xfffbf2, 1.45);
      keyLight.position.set(4.5, 7.0, 4.5);
      if (!isSoftwareGl) {
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.camera.near = 1;
        keyLight.shadow.camera.far = 20;
        const d = 4.5;
        keyLight.shadow.camera.left = -d;
        keyLight.shadow.camera.right = d;
        keyLight.shadow.camera.top = d;
        keyLight.shadow.camera.bottom = -d;
        keyLight.shadow.bias = -0.0005;
      }
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0x88b4ff, 0.65);
      rimLight.position.set(-4.5, 3.0, -4.0);
      scene.add(rimLight);

      // Subtle examination pedestal / grid reference
      const grid = new THREE.GridHelper(
        8,
        16,
        isDark ? 0x2f4b8c : 0xc9a24b,
        isDark ? 0x162958 : 0xdde1ea
      );
      grid.position.y = -1.1;
      scene.add(grid);

      const root = new THREE.Group();
      scene.add(root);

      let needsRender = true;
      const requestRender = () => {
        needsRender = true;
      };

      const ctx: ThreeSceneContext = {
        scene,
        camera,
        controls,
        root,
        requestRender,
      };
      ctxRef.current = ctx;

      userCleanup = onInitRef.current(ctx);

      const handleControlChange = () => {
        needsRender = true;
      };
      controls.addEventListener('change', handleControlChange);

      const resizeObserver = new ResizeObserver((entries) => {
        if (disposed || !renderer || !entries[0]) return;
        const w = Math.max(entries[0].contentRect.width, 280);
        const h = Math.max(entries[0].contentRect.height, 220);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        needsRender = true;
      });
      resizeObserver.observe(container);

      const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      let prevTime = performance.now();
      let elapsed = 0;

      const animate = (now: number) => {
        if (disposed) return;
        rafId = requestAnimationFrame(animate);

        const dt = Math.min((now - prevTime) / 1000, 0.05);
        prevTime = now;
        elapsed += dt;

        const controlsActive = controls ? controls.update() : false;
        let frameRequested = false;
        if (onFrameRef.current && !prefersReducedMotion) {
          frameRequested = Boolean(onFrameRef.current(dt, elapsed, ctx));
        }

        if (needsRender || controlsActive || frameRequested) {
          renderer?.render(scene, camera);
          needsRender = false;
        }
      };

      // Initial synchronous render so first frame is crisp immediately
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);

      const handleContextLost = (e: Event) => {
        e.preventDefault();
        setWebglError('WebGL context paused by browser. Switch tabs or reload to restore 3D view.');
      };
      renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

      return () => {
        disposed = true;
        cancelAnimationFrame(rafId);
        resizeObserver.disconnect();
        controls?.removeEventListener('change', handleControlChange);
        renderer?.domElement.removeEventListener('webglcontextlost', handleContextLost);
        if (typeof userCleanup === 'function') {
          userCleanup();
        }
        disposeObject3D(scene);
        controls?.dispose();
        envTexture?.dispose();
        pmrem?.dispose();
        renderer?.dispose();
        renderer?.forceContextLoss();
        ctxRef.current = null;
      };
    } catch (err) {
      setWebglError(
        err instanceof Error ? err.message : '3D WebGL viewport could not initialize on this device.'
      );
      return () => {
        disposed = true;
        cancelAnimationFrame(rafId);
        controls?.dispose();
        envTexture?.dispose();
        pmrem?.dispose();
        renderer?.dispose();
        renderer?.forceContextLoss();
      };
    }
  }, [isDark, title]);

  const applyCamera = (pos: [number, number, number], target: [number, number, number], presetId: string) => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    ctx.camera.position.set(...pos);
    ctx.controls.target.set(...target);
    ctx.controls.update();
    ctx.requestRender();
    setActivePreset(presetId);
  };

  const resetView = () => {
    const first = presets?.[0];
    if (first) {
      applyCamera(first.position, first.target, first.id);
    } else {
      applyCamera(initialPosRef.current, initialTargetRef.current, 'default');
    }
  };

  return (
    <section
      data-pd-model-card="true"
      className={`rounded-2xl border border-[#D5DBE6] dark:border-[#C9A24B]/25 bg-white dark:bg-[#0D1B3E] shadow-sm overflow-hidden flex flex-col ${
        expanded ? 'fixed inset-3 sm:inset-6 z-50 shadow-2xl' : ''
      }`}
    >
      {/* Header strip */}
      <div data-pd-model-header="true" className="px-4 py-3 border-b border-[#E6E8EC] dark:border-[#C9A24B]/20 flex flex-wrap items-center justify-between gap-2 bg-[#FAF8F3] dark:bg-[#0A1635]">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1B3A8C] dark:text-[#D8B259]">
            <Box className="w-3.5 h-3.5 shrink-0" />
            <span>CLINICAL MODEL</span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-[#0B1F4D] dark:text-[#FAF8F3] leading-snug">
            {sanitizeStudentFacingCopy(title)}
          </h3>
          {subtitle && (
            <p className="text-xs sm:text-sm text-[#3C4D70] dark:text-[#B9C4DC] mt-0.5">
              {sanitizeStudentFacingCopy(subtitle)}
            </p>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {presets?.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={activePreset === p.id}
              onClick={() => applyCamera(p.position, p.target, p.id)}
              className={`min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activePreset === p.id
                  ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#060F26]'
                  : 'bg-[#E6E8EC]/80 text-[#0B1F4D] hover:bg-[#D5DBE6] dark:bg-[#132552] dark:text-[#FAF8F3] dark:hover:bg-[#1E3672]'
              }`}
            >
              {p.label}
            </button>
          ))}
          <button
            type="button"
            onClick={resetView}
            title="Reset clinical model view"
            aria-label="Reset clinical model view"
            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg bg-[#E6E8EC]/80 text-[#0B1F4D] hover:bg-[#D5DBE6] dark:bg-[#132552] dark:text-[#FAF8F3] dark:hover:bg-[#1E3672] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            title={expanded ? 'Close expanded clinical view' : 'Expand clinical model view'}
            aria-label={expanded ? 'Close expanded clinical view' : 'Expand clinical model view'}
            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg bg-[#E6E8EC]/80 text-[#0B1F4D] hover:bg-[#D5DBE6] dark:bg-[#132552] dark:text-[#FAF8F3] dark:hover:bg-[#1E3672] cursor-pointer"
          >
            {expanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main 3D Stage */}
      <div data-pd-model-stage="true" className="relative w-full">
        {webglError ? (
          <div className={`${heightClass} flex flex-col items-center justify-center p-6 text-center bg-[#F4F1E8] dark:bg-[#07132F]`}>
            <Box className="w-10 h-10 text-[#C9A24B] mb-2" />
            <p className="text-sm font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">{webglError}</p>
            {fallbackSummary && (
              <p className="text-xs text-[#3C4D70] dark:text-[#B9C4DC] max-w-md mt-2">
                {fallbackSummary}
              </p>
            )}
          </div>
        ) : (
          <div
            ref={containerRef}
            data-pd-viewport="true"
            className={`w-full ${expanded ? 'h-[58vh]' : heightClass} select-none`}
          />
        )}

        {/* Solid (no backdrop-blur) floating micro-instruction chip */}
        <div data-pd-label-pill="true" className="pointer-events-none absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-md bg-white/95 dark:bg-[#0B1F4D]/95 border border-[#D5DBE6] dark:border-[#C9A24B]/30 text-[11px] font-medium text-[#3C4D70] dark:text-[#B9C4DC]">
          Drag to orbit · Pinch or scroll to zoom
        </div>

        {/* Optional color legend */}
        {legend && legend.length > 0 && (
          <div className="pointer-events-none absolute top-2.5 left-2.5 flex flex-wrap gap-2">
            {legend.map((item) => (
              <div
                key={item.label}
                data-pd-label-pill="true"
                className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-white/95 dark:bg-[#0B1F4D]/95 border border-[#D5DBE6] dark:border-[#C9A24B]/25 text-[11px] font-medium text-[#0B1F4D] dark:text-[#FAF8F3]"
              >
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Controls & live readout dock */}
      {children && (
        <div data-pd-model-controls="true" className="p-4 border-t border-[#E6E8EC] dark:border-[#C9A24B]/20 bg-[#FAF8F3]/70 dark:bg-[#0A1635]/80 space-y-3">
          {children}
        </div>
      )}
    </section>
  );
}
