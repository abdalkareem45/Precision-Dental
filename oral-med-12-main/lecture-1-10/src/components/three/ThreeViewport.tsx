import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Pause, Play, RotateCcw, SlidersHorizontal, Eye } from 'lucide-react';
import type { ThreePartInfo, ThreeSandboxConfig, ThreeSceneState } from '../../types/lecture';
import { disposeObjectTree } from './dentalMaterials';

interface ThreeViewportProps {
  config: ThreeSandboxConfig;
  isDark: boolean;
  onInteract?: (sandboxId: string) => void;
}

function detectSoftwareRenderer(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = dbg
      ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) ?? '')
      : String(gl.getParameter(gl.RENDERER) ?? '');
    return /SwiftShader|llvmpipe|Software Rasterizer|Microsoft Basic Render/i.test(rendererStr);
  } catch {
    return false;
  }
}

export function ThreeViewport({ config, isDark, onInteract }: ThreeViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [sceneState, setSceneState] = useState<ThreeSceneState>({
    mode: config.defaultMode,
    intensity: config.defaultIntensity ?? 50,
    cutaway: false,
    animateFlow: true,
  });

  const [parts, setParts] = useState<ThreePartInfo[]>([]);
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [statusText, setStatusText] = useState<string>('');
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  const stateRef = useRef<ThreeSceneState>(sceneState);
  stateRef.current = sceneState;

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const requestRenderRef = useRef<() => void>(() => {});
  const statusReadoutRef = useRef<(state: ThreeSceneState) => string>(() => '');

  // Sync defaults when switching between sandboxes
  useEffect(() => {
    const next: ThreeSceneState = {
      mode: config.defaultMode,
      intensity: config.defaultIntensity ?? 50,
      cutaway: false,
      animateFlow: true,
    };
    setSceneState(next);
    stateRef.current = next;
    setSelectedPartId(null);
  }, [config.id, config.defaultMode, config.defaultIntensity]);

  // Respect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;
    let needsRender = true;
    let isDrawing = false;

    setWebglError(null);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('WebGL is unavailable in this browser context. Review the structured anatomical breakdown below.');
      return;
    }

    const gl = renderer.getContext();
    const isSoftwareGl = detectSoftwareRenderer(gl);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = isDark ? 1.05 : 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(isDark ? 0x091632 : 0xf2efe6);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 80);
    camera.position.set(0.4, 2.35, 5.2);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(0, 0.15, 0);
    controls.minDistance = 2.4;
    controls.maxDistance = 10.5;
    controls.maxPolarAngle = Math.PI * 0.88;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    controlsRef.current = controls;

    // 3-point studio lighting + grounded shadow floor
    const hemi = new THREE.HemisphereLight(0xdce8ff, 0x3b2c20, isDark ? 0.55 : 0.72);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, isDark ? 1.55 : 1.75);
    keyLight.position.set(4.2, 6.4, 4.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x88b4ff, isDark ? 0.9 : 0.6);
    rimLight.position.set(-4.5, 3.0, -4.0);
    scene.add(rimLight);

    const floorGeo = new THREE.CircleGeometry(5.5, 48);
    const floorMat = new THREE.ShadowMaterial({ opacity: isDark ? 0.38 : 0.18 });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -1.65;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    // Subtle reference pedestal ring
    const ringGeo = new THREE.RingGeometry(2.05, 2.11, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: isDark ? 0xc9a24b : 0x1b3a8c,
      transparent: true,
      opacity: isDark ? 0.25 : 0.14,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = -1.64;
    scene.add(ringMesh);

    const modelRoot = new THREE.Group();
    scene.add(modelRoot);

    const built = config.buildScene(modelRoot, stateRef.current, isDark);
    statusReadoutRef.current = built.statusReadout;
    setParts(built.parts);
    setStatusText(built.statusReadout(stateRef.current));
    if (built.parts.length > 0) {
      setSelectedPartId(built.parts[0].id);
    }

    const timer = new THREE.Timer();
    let softTimerId: ReturnType<typeof setTimeout> | null = null;

    const renderFrame = () => {
      if (disposed || isDrawing) return;
      isDrawing = true;
      timer.update();
      const dt = Math.min(timer.getDelta(), 0.05);
      const elapsed = timer.getElapsed();

      const activeState = stateRef.current;
      const shouldAnimate = activeState.animateFlow && !reducedMotion;

      controls.update();
      built.update(shouldAnimate ? elapsed : 0, dt, activeState);
      renderer.render(scene, camera);
      isDrawing = false;
    };

    const afterDraw = (cb: () => void) => {
      if (isSoftwareGl) {
        if (softTimerId) clearTimeout(softTimerId);
        softTimerId = setTimeout(cb, 16);
      } else {
        rafId = requestAnimationFrame(cb);
      }
    };

    const tick = () => {
      if (disposed) return;
      const activeState = stateRef.current;
      const continuous =
        (config.supportsAnimation && activeState.animateFlow && !reducedMotion) ||
        controls.enableDamping;

      if (needsRender || continuous) {
        needsRender = false;
        renderFrame();
      }
      if (continuous) {
        afterDraw(tick);
      } else {
        rafId = 0;
      }
    };

    const requestRender = () => {
      if (disposed) return;
      needsRender = true;
      if (!rafId && !isSoftwareGl) {
        rafId = requestAnimationFrame(tick);
      } else if (isSoftwareGl) {
        afterDraw(tick);
      }
    };
    requestRenderRef.current = requestRender;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 7) return; // Dragged to orbit, not tapped
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(built.clickableMeshes, true);
      if (hits.length > 0) {
        let obj: THREE.Object3D | null = hits[0].object;
        while (obj && !obj.userData.partId) {
          obj = obj.parent;
        }
        if (obj?.userData.partId) {
          setSelectedPartId(String(obj.userData.partId));
          onInteract?.(config.id);
          requestRender();
        }
      }
    };

    let lastHoverTs = 0;
    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverTs < 65) return;
      lastHoverTs = now;
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(built.clickableMeshes, true);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('3D graphics context paused by device. Reset or switch tabs to restore.');
    };
    const handleContextRestored = () => {
      setWebglError(null);
      requestRender();
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const resize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      requestRender();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(container);
    resize();

    controls.addEventListener('change', requestRender);
    requestRender();

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (softTimerId) clearTimeout(softTimerId);
      ro.disconnect();
      controls.removeEventListener('change', requestRender);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();
      disposeObjectTree(scene);
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      controlsRef.current = null;
      cameraRef.current = null;
    };
  }, [config, isDark, reducedMotion]);

  // Trigger scene status update when UI state changes
  useEffect(() => {
    setStatusText(statusReadoutRef.current(sceneState));
    requestRenderRef.current();
  }, [sceneState]);

  const updateState = (patch: Partial<ThreeSceneState>) => {
    setSceneState((prev) => {
      const next = { ...prev, ...patch };
      stateRef.current = next;
      return next;
    });
    onInteract?.(config.id);
    requestRenderRef.current();
  };

  const resetCamera = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(0.4, 2.35, 5.2);
      controlsRef.current.target.set(0, 0.15, 0);
      controlsRef.current.update();
      requestRenderRef.current();
    }
    updateState({
      mode: config.defaultMode,
      intensity: config.defaultIntensity ?? 50,
      cutaway: false,
      animateFlow: true,
    });
  };

  const selectedPart = parts.find((p) => p.id === selectedPartId) ?? parts[0] ?? null;

  return (
    <div className="rounded-2xl border border-[#E6E8EC] dark:border-[#1B2B4B] bg-white dark:bg-[#0D1B3A] overflow-hidden shadow-sm">
      {/* Header strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[#E6E8EC] dark:border-[#1B2B4B]">
        <div className="min-w-0">
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C9A24B]">
            3D Interactive Sandbox · {config.objectiveTag}
          </div>
          <h3 className="text-base sm:text-lg font-bold text-[#0B1F4D] dark:text-[#FAF8F3] truncate">
            {config.title}
          </h3>
          <p className="text-xs text-[#0B1F4D]/70 dark:text-[#E6E8EC]/70">
            {config.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={resetCamera}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-[#E6E8EC] dark:border-[#223660] text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] hover:border-[#1B3A8C] dark:hover:border-[#C9A24B] transition-colors cursor-pointer"
            aria-label="Reset 3D camera and controls"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset View</span>
          </button>
          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-[#1B3A8C] text-white text-xs font-semibold hover:bg-[#0B1F4D] transition-colors cursor-pointer"
            aria-expanded={dockOpen}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Controls</span>
            {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Main 3D Stage + Inspector Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* 3D Canvas Area */}
        <div className="lg:col-span-8 relative bg-[#F2EFE6] dark:bg-[#091632]">
          <div
            ref={containerRef}
            className="w-full h-[360px] sm:h-[440px] lg:h-[480px] relative select-none"
            aria-label={`Interactive 3D anatomical model: ${config.title}`}
          />

          {webglError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#FAF8F3] dark:bg-[#091632]">
              <p className="text-sm font-semibold text-[#0B1F4D] dark:text-[#FAF8F3] max-w-md">
                {webglError}
              </p>
              <p className="mt-2 text-xs text-[#0B1F4D]/75 dark:text-[#E6E8EC]/75 max-w-lg">
                {config.nonWebglSummary}
              </p>
            </div>
          )}

          {/* Top-left gesture hint (solid translucent-free surface to obey no backdrop-blur over WebGL) */}
          <div className="pointer-events-none absolute top-3 left-3 max-w-[85%] rounded-lg bg-[#FAF8F3]/95 dark:bg-[#0D1B3A]/95 border border-[#E6E8EC] dark:border-[#1B2B4B] px-2.5 py-1.5 text-[11px] font-medium text-[#0B1F4D] dark:text-[#E6E8EC]">
            {config.interactionHint}
          </div>

          {/* Collapsible Bottom Control Dock inside Viewport */}
          {dockOpen && (
            <div className="border-t border-[#E6E8EC] dark:border-[#1B2B4B] bg-[#FAF8F3] dark:bg-[#0D1B3A] p-3 sm:p-4 space-y-3">
              {/* Mode selector */}
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B] mb-1.5">
                  {config.modeLabel}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {config.modes.map((m) => {
                    const active = sceneState.mode === m.value;
                    return (
                      <button
                        key={m.value}
                        type="button"
                        onClick={() => updateState({ mode: m.value })}
                        className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#0B1F4D]'
                            : 'bg-white dark:bg-[#13254D] text-[#0B1F4D] dark:text-[#E6E8EC] border border-[#E6E8EC] dark:border-[#243B6B] hover:border-[#1B3A8C]'
                        }`}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Slider & Toggle row */}
              <div className="flex flex-wrap items-center gap-4 pt-1">
                {config.intensityLabel && (
                  <label className="flex-1 min-w-[180px] flex flex-col gap-1">
                    <div className="flex justify-between text-xs font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">
                      <span>{config.intensityLabel}</span>
                      <span className="font-mono-num text-[#1B3A8C] dark:text-[#C9A24B]">
                        {sceneState.intensity}
                        {config.intensityUnit ?? '%'}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={config.intensityMin ?? 0}
                      max={config.intensityMax ?? 100}
                      value={sceneState.intensity}
                      onChange={(e) => updateState({ intensity: Number(e.target.value) })}
                      className="w-full accent-[#1B3A8C] dark:accent-[#C9A24B] h-2 cursor-pointer"
                    />
                  </label>
                )}

                {config.supportsCutaway && (
                  <button
                    type="button"
                    onClick={() => updateState({ cutaway: !sceneState.cutaway })}
                    className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      sceneState.cutaway
                        ? 'bg-[#C9A24B] text-[#0B1F4D] border-[#C9A24B]'
                        : 'bg-white dark:bg-[#13254D] text-[#0B1F4D] dark:text-[#E6E8EC] border-[#E6E8EC] dark:border-[#243B6B]'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{config.cutawayLabel ?? 'Cross-Section View'}</span>
                  </button>
                )}

                {config.supportsAnimation && (
                  <button
                    type="button"
                    onClick={() => updateState({ animateFlow: !sceneState.animateFlow })}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#E6E8EC] dark:border-[#243B6B] bg-white dark:bg-[#13254D] text-[#0B1F4D] dark:text-[#E6E8EC] cursor-pointer"
                  >
                    {sceneState.animateFlow ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{sceneState.animateFlow ? 'Pause Motion' : (config.animationLabel ?? 'Play Motion')}</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Clinical Part Inspector & Accessible Summary */}
        <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-[#E6E8EC] dark:border-[#1B2B4B] p-4 flex flex-col justify-between gap-4 bg-white dark:bg-[#0D1B3A]">
          <div className="space-y-4">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#1B3A8C] dark:text-[#C9A24B]">
                Live Model State
              </div>
              <p className="mt-1 text-xs font-medium text-[#0B1F4D] dark:text-[#E6E8EC] leading-relaxed">
                {statusText}
              </p>
            </div>

            {/* Clickable structure index (doubles as keyboard-accessible selector) */}
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#0B1F4D]/60 dark:text-[#E6E8EC]/60 mb-2">
                Tap 3D Structure or Select Below
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5 max-h-[190px] overflow-y-auto pd-scroll-thin pr-1">
                {parts.map((part) => {
                  const isSel = selectedPart?.id === part.id;
                  return (
                    <button
                      key={part.id}
                      type="button"
                      onClick={() => {
                        setSelectedPartId(part.id);
                        onInteract?.(config.id);
                      }}
                      className={`text-left px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer border ${
                        isSel
                          ? 'bg-[#1B3A8C]/10 dark:bg-[#C9A24B]/15 border-[#1B3A8C] dark:border-[#C9A24B] text-[#0B1F4D] dark:text-[#FAF8F3] font-semibold'
                          : 'bg-[#FAF8F3] dark:bg-[#13254D]/60 border-transparent text-[#0B1F4D]/80 dark:text-[#E6E8EC]/80 hover:border-[#E6E8EC]'
                      }`}
                    >
                      <div className="truncate">{part.label}</div>
                      <div className="text-[11px] opacity-70 truncate">{part.role}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedPart && (
              <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B]">
                <div className="text-xs font-bold text-[#1B3A8C] dark:text-[#C9A24B]">
                  {selectedPart.label}
                </div>
                <div className="text-[11px] font-semibold text-[#0B1F4D]/70 dark:text-[#E6E8EC]/70 mt-0.5">
                  {selectedPart.role}
                </div>
                <p className="mt-2 text-xs text-[#0B1F4D] dark:text-[#FAF8F3] leading-relaxed">
                  {selectedPart.clinicalNote}
                </p>
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-[#E6E8EC] dark:border-[#1B2B4B] text-[11px] text-[#0B1F4D]/65 dark:text-[#E6E8EC]/65 leading-relaxed">
            {config.nonWebglSummary}
          </div>
        </div>
      </div>
    </div>
  );
}
