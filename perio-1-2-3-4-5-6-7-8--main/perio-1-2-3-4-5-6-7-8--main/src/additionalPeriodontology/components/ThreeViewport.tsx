import { useEffect, useRef, useState, type MutableRefObject, type ReactNode } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Eye, RotateCcw } from 'lucide-react';
import type { ThreeCameraPreset } from '../types/lecture';

export interface ThreeSceneContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  isSoftwareGl: boolean;
  requestRender: () => void;
}

export interface ThreeSceneHandle {
  update?: (dt: number, elapsed: number) => void;
  dispose: () => void;
}

interface ThreeViewportProps {
  title: string;
  ariaDescription: string;
  cameraPresets: ThreeCameraPreset[];
  defaultPresetId?: string;
  continuous?: boolean;
  heightClassName?: string;
  statusReadout?: string;
  legendItems?: Array<{ label: string; colorHex: string }>;
  setupScene: (ctx: ThreeSceneContext) => ThreeSceneHandle;
  controlsContent: ReactNode;
  onStateSyncRef?: MutableRefObject<(() => void) | null>;
}

const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

let cachedSoftwareGl: boolean | null = null;

function detectSoftwareGl(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = true;
    return true;
  }
}

export function ThreeViewport({
  title,
  ariaDescription,
  cameraPresets,
  defaultPresetId,
  continuous = true,
  heightClassName = 'h-[480px] sm:h-[540px]',
  statusReadout,
  legendItems,
  setupScene,
  controlsContent,
  onStateSyncRef,
}: ThreeViewportProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [dockOpen, setDockOpen] = useState(true);
  const [activePreset, setActivePreset] = useState(
    defaultPresetId ?? cameraPresets[0]?.id ?? 'default',
  );
  const [showTextAlt, setShowTextAlt] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);

  const cameraGoalRef = useRef<{
    active: boolean;
    pos: [number, number, number];
    target: [number, number, number];
  }>({
    active: false,
    pos: cameraPresets[0]?.position ?? [0, 2.5, 6.5],
    target: cameraPresets[0]?.target ?? [0, 0.5, 0],
  });

  const requestRenderRef = useRef<() => void>(() => {});
  const setupSceneRef = useRef(setupScene);
  setupSceneRef.current = setupScene;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: true,
      });
    } catch {
      setWebglError('WebGL rendering is unavailable on this browser context.');
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    const initW = Math.max(container.clientWidth, 300);
    const initH = Math.max(container.clientHeight, 280);
    renderer.setSize(initW, initH);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('aria-label', `${title} interactive 3D viewport`);

    const scene = new THREE.Scene();
    const fogHex = 0x0b1f4d;
    scene.background = null;
    scene.fog = new THREE.FogExp2(fogHex, 0.032);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const initialPreset =
      cameraPresets.find((p) => p.id === (defaultPresetId ?? cameraPresets[0]?.id)) ??
      cameraPresets[0];

    const camera = new THREE.PerspectiveCamera(42, initW / initH, 0.1, 100);
    if (initialPreset) {
      camera.position.set(...initialPreset.position);
    } else {
      camera.position.set(0, 2.5, 6.5);
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.2;
    controls.maxDistance = 14;
    controls.maxPolarAngle = Math.PI * 0.82;
    if (initialPreset) {
      controls.target.set(...initialPreset.target);
    }
    controls.update();

    // 3-point warm/cool clinical studio lighting
    const hemiLight = new THREE.HemisphereLight(0xdce8ff, 0x162447, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff3e0, 2.2);
    keyLight.position.set(4.5, 7.5, 5.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 25;
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x88b4ff, 1.05);
    rimLight.position.set(-5, 3.5, -4.5);
    scene.add(rimLight);

    // Subtle grounded clinical stage disc with soft radial contact shadow
    const stageGeo = new THREE.CylinderGeometry(4.4, 4.6, 0.08, 48);
    const stageMat = new THREE.MeshStandardMaterial({
      color: 0x112861,
      roughness: 0.82,
      metalness: 0.15,
    });
    const stageMesh = new THREE.Mesh(stageGeo, stageMat);
    stageMesh.position.y = -1.65;
    stageMesh.receiveShadow = true;
    scene.add(stageMesh);

    const ringGeo = new THREE.RingGeometry(4.32, 4.4, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xc9a24b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.38,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = -1.605;
    scene.add(ringMesh);

    let frameId = 0;
    let disposed = false;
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

    const runContinuous = continuous && !prefersReducedMotion;

    const requestRender = () => {
      if (disposed || runContinuous) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const dt = prefersReducedMotion ? 1 : Math.min(clock.getDelta(), 0.05);
        advanceCameraGoal(dt);
        controls.update();
        sceneHandle.update?.(dt, clock.getElapsedTime());
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    requestRenderRef.current = requestRender;
    if (onStateSyncRef) {
      onStateSyncRef.current = requestRender;
    }

    const sceneHandle = setupSceneRef.current({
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

    function advanceCameraGoal(dt: number) {
      if (!cameraGoalRef.current.active) return;
      const alpha = prefersReducedMotion ? 1 : 1 - Math.exp(-7 * dt);
      _targetPos.set(...cameraGoalRef.current.pos);
      _targetLook.set(...cameraGoalRef.current.target);
      camera.position.lerp(_targetPos, alpha);
      controls.target.lerp(_targetLook, alpha);
      if (
        camera.position.distanceTo(_targetPos) < 0.02 &&
        controls.target.distanceTo(_targetLook) < 0.02
      ) {
        camera.position.copy(_targetPos);
        controls.target.copy(_targetLook);
        cameraGoalRef.current.active = false;
      }
    }

    const onControlsStart = () => {
      cameraGoalRef.current.active = false;
    };
    const onControlsChange = () => {
      if (!runContinuous) requestRender();
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('change', onControlsChange);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      setWebglError('3D WebGL context was interrupted. Reload or use the 2D description.');
    };
    const onContextRestored = () => {
      setWebglError(null);
      if (runContinuous) tick();
      else requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed) return;
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(Math.floor(entry.contentRect.width), 280);
      const h = Math.max(Math.floor(entry.contentRect.height), 260);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (!runContinuous) requestRender();
    });
    resizeObserver.observe(container);

    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      advanceCameraGoal(dt);
      controls.update();
      sceneHandle.update?.(dt, clock.getElapsedTime());
      renderer.render(scene, camera);
      if (!runContinuous) return;
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    if (runContinuous) {
      tick();
    } else {
      sceneHandle.update?.(1, 0);
      renderer.render(scene, camera);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('change', onControlsChange);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      sceneHandle.dispose();
      stageGeo.dispose();
      stageMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      try {
        if (!renderer.getContext().isContextLost()) {
          renderer.forceContextLoss();
        }
      } catch {
        // Ignore if context is already disposed
      }
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Ensure reduced-motion / on-demand scenes sync immediately when state readout changes
  useEffect(() => {
    requestRenderRef.current();
  }, [statusReadout]);

  const handleSelectPreset = (preset: ThreeCameraPreset) => {
    setActivePreset(preset.id);
    cameraGoalRef.current = {
      active: true,
      pos: preset.position,
      target: preset.target,
    };
    requestRenderRef.current();
  };

  const handleResetView = () => {
    const fallback =
      cameraPresets.find((p) => p.id === (defaultPresetId ?? cameraPresets[0]?.id)) ??
      cameraPresets[0];
    if (fallback) {
      handleSelectPreset(fallback);
    }
  };

  return (
    <div data-pd-model-layout className="grid items-start gap-4">
      <div
        data-pd-viewer-stage
        className={`relative w-full ${heightClassName} min-h-[380px] rounded-xl overflow-hidden border border-white/15 select-none`}
      >
        {/* Dedicated empty WebGL mount container */}
        <div ref={mountRef} className="absolute inset-0 h-full w-full" />

        {/* Fallback if WebGL unavailable */}
        {webglError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#0B1F4D] text-white">
            <p className="text-sm font-semibold text-[#C9A24B] mb-2">Clinical Model Viewer Fallback</p>
            <p className="text-sm text-[#E6E8EC] max-w-md mb-4">{webglError}</p>
            <p className="text-[13px] text-[#E6E8EC] max-w-lg leading-relaxed">{ariaDescription}</p>
          </div>
        )}

        {/* Top-left compact non-obstructing title & readout */}
        <div className="absolute top-3 left-3 z-10 pointer-events-none max-w-[calc(100%-9.5rem)]">
          <div className="inline-block max-w-full rounded-lg bg-[#0B1F4D]/92 border border-[#C9A24B]/35 px-3 py-1.5 text-white">
            <div className="text-[13px] font-medium text-[#C9A24B] truncate">{title}</div>
            {statusReadout && (
              <div className="text-xs font-mono tabular-nums text-[#E6E8EC] truncate mt-0.5">
                {statusReadout}
              </div>
            )}
          </div>
        </div>

        {/* Top-right compact camera/reset & accessible text toggle */}
        <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowTextAlt((v) => !v)}
            aria-expanded={showTextAlt}
            aria-label="Toggle anatomical text guide"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0B1F4D]/92 border border-white/15 text-xs font-medium text-[#FAF8F3] hover:border-[#C9A24B] transition-colors min-h-[34px] focus-visible:outline-2 focus-visible:outline-[#C9A24B]"
          >
            <Eye className="w-3.5 h-3.5 text-[#E6C775]" />
            <span className="hidden sm:inline">Guide</span>
          </button>
          <button
            type="button"
            onClick={handleResetView}
            aria-label="Reset clinical model camera"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0B1F4D]/92 border border-white/15 text-xs font-medium text-[#FAF8F3] hover:border-[#C9A24B] transition-colors min-h-[34px] focus-visible:outline-2 focus-visible:outline-[#C9A24B]"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#E6C775]" />
            <span className="hidden sm:inline">Reset View</span>
          </button>
        </div>

        {/* Optional anatomical guide overlay (toggled explicitly by user) */}
        {showTextAlt && (
          <div className="absolute top-14 right-3 z-20 w-[min(20rem,calc(100%-1.5rem))] rounded-lg bg-[#0B1F4D]/95 border border-[#C9A24B]/45 p-3.5 text-xs text-[#FAF8F3] leading-relaxed shadow-lg">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-semibold text-[#C9A24B]">Structural Guide &amp; Anatomical Summary</span>
              <button
                type="button"
                onClick={() => setShowTextAlt(false)}
                className="text-[#CBD5E1] hover:text-white text-xs underline"
              >
                Close
              </button>
            </div>
            <p className="text-[#E6E8EC]">{ariaDescription}</p>
            <p className="mt-2 text-[11px] text-[#CBD5E1]">
              Drag to orbit · Scroll or pinch to zoom · Right-drag to pan.
            </p>
          </div>
        )}

      </div>

      <aside className="min-w-0 rounded-xl border border-white/15 bg-[#071433] p-4 text-[#FAF8F3]">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#C9A24B]">
          Clinical Model Goals
        </p>
        <p className="mt-2 text-[13px] leading-relaxed text-[#E6E8EC]">{ariaDescription}</p>
        <div className="mt-4 border-t border-white/10 pt-3">
          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            aria-expanded={dockOpen}
            className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-lg border border-white/15 bg-[#0B1F4D] px-3 py-2 text-left text-sm font-semibold text-[#FAF8F3] hover:border-[#C9A24B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B]"
          >
            <span className="inline-flex items-center gap-2">Interactive Controls</span>
            {dockOpen ? <ChevronDown className="h-4 w-4 text-[#C9A24B]" /> : <ChevronUp className="h-4 w-4 text-[#C9A24B]" />}
          </button>

          {dockOpen && (
            <div className="mt-3 max-h-[min(70vh,680px)] overflow-y-auto pd-scroll-thin rounded-xl border border-white/10 bg-[#071433] p-3 text-[#FAF8F3] shadow-lg space-y-3">
              {cameraPresets.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[13px] font-medium text-[#E6E8EC] mr-1">View:</span>
                    {cameraPresets.map((preset) => {
                      const active = activePreset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handleSelectPreset(preset)}
                          aria-pressed={active}
                          className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-[#C9A24B] text-[#0B1F4D] font-semibold'
                              : 'bg-white/10 text-[#E6E8EC] hover:bg-white/20'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                  {legendItems && legendItems.length > 0 && (
                    <div className="flex flex-wrap items-center gap-3 text-[13px] text-[#E6E8EC]">
                      {legendItems.map((item) => (
                        <span key={item.label} className="inline-flex items-center gap-1.5">
                          <span
                            className="w-2.5 h-2.5 rounded-sm inline-block border border-white/20"
                            style={{ backgroundColor: item.colorHex }}
                            aria-hidden="true"
                          />
                          {item.label}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
              <div>{controlsContent}</div>
            </div>
          )}
        </div>
        <details className="mt-4 rounded-lg border border-white/10 bg-[#0B1F4D] p-3">
          <summary className="cursor-pointer text-sm font-semibold text-[#FAF8F3] focus-visible:outline-2 focus-visible:outline-[#C9A24B]">
            Structural Guide &amp; Anatomical Summary
          </summary>
          <p className="mt-2 text-[13px] leading-relaxed text-[#E6E8EC]">{ariaDescription}</p>
        </details>
      </aside>
    </div>
  );
}
