import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, RotateCcw, Eye } from 'lucide-react';
import { AnatomicalMaterials, createAnatomicalMaterials } from './materials';

export interface CameraPreset {
  id: string;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface ThreeStageContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  materials: AnatomicalMaterials;
  clickableObjects: THREE.Object3D[];
  requestRender: () => void;
}

interface ThreeStageProps {
  title: string;
  subtitle: string;
  cameraPresets: CameraPreset[];
  defaultCamera?: CameraPreset;
  heightClass?: string;
  /** Called once when the Three.js scene initializes; return an optional cleanup and update callback. */
  onBuildScene: (ctx: ThreeStageContext) => {
    onUpdateState?: () => void;
    onAnimate?: (elapsed: number, delta: number) => boolean | void;
    onObjectClick?: (obj: THREE.Object3D) => void;
    dispose?: () => void;
  };
  /** Re-run state updates when external React state changes (sliders/toggles) */
  stateDeps: unknown[];
  /** Bottom dock interactive controls (collapsed cleanly at bottom center) */
  controlsDock: React.ReactNode;
  /** Optional concise clinical readout banner placed cleanly at top-right */
  statusReadout?: React.ReactNode;
  /** Keep continuous animation active (e.g. breathing, nerve impulse, fluid flow) */
  animated?: boolean;
  /** 2D fallback description when WebGL is unavailable */
  fallbackDescription: string;
}

const _targetCamPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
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

export const ThreeStage: React.FC<ThreeStageProps> = ({
  title,
  subtitle,
  cameraPresets,
  defaultCamera,
  heightClass = 'h-[470px] sm:h-[520px]',
  onBuildScene,
  stateDeps,
  controlsDock,
  statusReadout,
  animated = false,
  fallbackDescription,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [dockExpanded, setDockExpanded] = useState(true);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [activePresetId, setActivePresetId] = useState<string>(
    defaultCamera?.id ?? cameraPresets[0]?.id ?? 'default'
  );

  // Refs so React re-renders never tear down the WebGLRenderer
  const onBuildSceneRef = useRef(onBuildScene);
  onBuildSceneRef.current = onBuildScene;

  const animatedRef = useRef(animated);
  animatedRef.current = animated;

  const updateStateFnRef = useRef<(() => void) | undefined>(undefined);
  const requestRenderRef = useRef<() => void>(() => {});
  const setCameraTargetRef = useRef<(preset: CameraPreset) => void>(() => {});

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const initialPreset = defaultCamera ?? cameraPresets[0] ?? {
      id: 'default',
      label: '3/4 View',
      position: [0, 1.8, 5.4] as [number, number, number],
      target: [0, 0.2, 0] as [number, number, number],
    };

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: true,
      });
    } catch {
      setWebglError('This clinical topic preview is unavailable in this browser.');
      return;
    }
    renderer.setClearColor(0x000000, 0);

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = null;
    scene.fog = new THREE.FogExp2(0x0b1633, 0.032);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    camera.position.set(...initialPreset.position);

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(...initialPreset.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 1.6;
    controls.maxDistance = 14;
    controls.maxPolarAngle = Math.PI * 0.9;
    controls.update();

    // 3-Point Warm/Cool Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.65);
    keyLight.position.set(4.5, 6.5, 5.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 22;
      keyLight.shadow.camera.left = -4.5;
      keyLight.shadow.camera.right = 4.5;
      keyLight.shadow.camera.top = 4.5;
      keyLight.shadow.camera.bottom = -4.5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.65);
    fillLight.position.set(-5, 2.5, 3);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xc9a24b, 0.72);
    rimLight.position.set(0, 4, -6);
    scene.add(rimLight);

    // Subtle Clinical Pedestal & Radial Contact Grounding Disc
    const pedestalGroup = new THREE.Group();
    const discGeo = new THREE.CylinderGeometry(2.65, 2.85, 0.08, 48);
    const discMat = new THREE.MeshStandardMaterial({
      color: 0x11224d,
      roughness: 0.72,
      metalness: 0.25,
    });
    const discMesh = new THREE.Mesh(discGeo, discMat);
    discMesh.position.y = -1.65;
    discMesh.receiveShadow = true;
    pedestalGroup.add(discMesh);

    const ringGeo = new THREE.RingGeometry(2.58, 2.64, 64);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xc9a24b,
      transparent: true,
      opacity: 0.45,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.position.y = -1.60;
    pedestalGroup.add(ringMesh);
    scene.add(pedestalGroup);

    const materials = createAnatomicalMaterials(
      isSoftwareGl,
      isSoftwareGl ? 1 : Math.min(renderer.capabilities.getMaxAnisotropy(), 8)
    );

    const clickableObjects: THREE.Object3D[] = [];
    let isDisposed = false;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let cameraTransitioning = false;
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

    let sceneCallbacks: ReturnType<typeof onBuildScene> = {};

    const requestRender = () => {
      if (isDisposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame(() => {
        if (isDisposed) return;
        renderDirty = false;
        const delta = Math.min(clock.getDelta(), 0.05);
        const elapsed = clock.getElapsedTime();

        let keepAnimating = animatedRef.current;

        if (cameraTransitioning) {
          const factor = isSoftwareGl ? 0.35 : 1 - Math.exp(-7 * Math.max(delta, 0.016));
          camera.position.lerp(_targetCamPos, factor);
          controls.target.lerp(_targetLook, factor);
          if (
            camera.position.distanceTo(_targetCamPos) < 0.02 &&
            controls.target.distanceTo(_targetLook) < 0.02
          ) {
            camera.position.copy(_targetCamPos);
            controls.target.copy(_targetLook);
            cameraTransitioning = false;
          } else {
            keepAnimating = true;
          }
        }

        if (sceneCallbacks.onAnimate) {
          const animNeedsMore = sceneCallbacks.onAnimate(elapsed, delta);
          if (animNeedsMore) keepAnimating = true;
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (isDisposed) return;
          if (keepAnimating || renderDirty) {
            requestRender();
          }
        };

        if (isSoftwareGl && keepAnimating) {
          afterDraw(done);
        } else {
          done();
        }
      });
    };

    requestRenderRef.current = requestRender;

    setCameraTargetRef.current = (preset: CameraPreset) => {
      _targetCamPos.set(...preset.position);
      _targetLook.set(...preset.target);
      cameraTransitioning = true;
      requestRender();
    };

    sceneCallbacks = onBuildSceneRef.current({
      scene,
      camera,
      materials,
      clickableObjects,
      requestRender,
    });
    updateStateFnRef.current = sceneCallbacks.onUpdateState;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onControlStart = () => {
      cameraTransitioning = false;
    };
    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    // Raycasting on click / tap
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6 || clickableObjects.length === 0 || !sceneCallbacks.onObjectClick) return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableObjects, true);
      if (hits.length > 0) {
        sceneCallbacks.onObjectClick(hits[0].object);
        requestRender();
      }
    };
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('Clinical model preview paused. Switch tabs or reload to restore the viewer.');
    };
    const onContextRestored = () => {
      setWebglError(null);
      requestRender();
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const resizeObserver = new ResizeObserver(() => {
      if (isDisposed || !mountRef.current) return;
      const w = Math.max(mountRef.current.clientWidth, 300);
      const h = Math.max(mountRef.current.clientHeight, 300);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(container);

    // Initial render
    requestRender();

    return () => {
      isDisposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      if (sceneCallbacks.dispose) sceneCallbacks.dispose();
      materials.dispose();
      discGeo.dispose();
      discMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      envTarget.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else if (mesh.material) {
            mesh.material.dispose();
          }
        }
      });
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Trigger scene updates whenever interactive controls change
  useEffect(() => {
    if (updateStateFnRef.current) {
      updateStateFnRef.current();
    }
    requestRenderRef.current();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, stateDeps);

  const handlePresetClick = (preset: CameraPreset) => {
    setActivePresetId(preset.id);
    setCameraTargetRef.current(preset);
  };

  return (
    <section data-lab-card className="lab-card model-card mx-auto w-full max-w-[1200px] rounded-xl border border-[#E6E8EC]/20 bg-[#0B1F4D] overflow-hidden shadow-sm">
      <div data-lab-card-body className="lab-card-body model-card-body grid grid-cols-1 items-stretch">
        <div data-pd-viewport className={`sandbox-stage relative min-h-[380px] w-full ${heightClass} select-none`}>
          <div ref={mountRef} className="w-full h-full" />
          {webglError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#071433] p-6 text-center text-[#FAF8F3]">
              <Eye className="mb-2 h-8 w-8 text-[#C9A24B]" />
              <h4 className="mb-1 text-base font-semibold">{title}</h4>
              <p className="mb-3 max-w-md text-sm text-[#E6E8EC]">{webglError}</p>
              <p className="max-w-lg text-sm text-[#C9A24B]">{fallbackDescription}</p>
            </div>
          )}
          <div className="pointer-events-none absolute left-3 top-3 max-w-[75%] rounded-lg border border-[#C9A24B]/45 bg-[rgba(7,20,51,0.92)] px-3 py-2 text-[#FAF8F3]">
            <div className="text-[13px] font-semibold tracking-wide text-[#C9A24B]">CLINICAL TOPIC EXPLORER · Drag to orbit · Scroll to zoom</div>
            <h3 className="text-base font-semibold leading-snug">{title}</h3>
            <p className="mt-0.5 hidden text-sm leading-snug text-[#E6E8EC] sm:block">{subtitle}</p>
          </div>
        </div>

        <aside data-model-controls className="model-card-controls min-w-0 space-y-4 border-t border-[#E6E8EC]/20 bg-[#071433] p-4 lg:border-l lg:border-t-0">
          {statusReadout && <div className="rounded-lg border border-[#E6E8EC]/16 bg-[#071433] p-3 text-sm text-[#FAF8F3]">{statusReadout}</div>}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <p className="m-0 text-[13px] font-bold tracking-wide text-[#C9A24B]">INTERACTIVE CONTROLS</p>
              <button
                type="button"
                aria-expanded={dockExpanded}
                onClick={() => setDockExpanded(value => !value)}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-[#E6E8EC]/20 bg-[#071433] px-3 py-2 text-sm font-semibold text-[#FAF8F3] transition-colors hover:border-[#1B3A8C] hover:bg-[#1B3A8C]"
              >
                {dockExpanded ? <ChevronDown className="h-4 w-4 text-[#C9A24B]" /> : <ChevronUp className="h-4 w-4 text-[#C9A24B]" />}
                <span>{dockExpanded ? 'Hide Controls' : 'Show Controls'}</span>
              </button>
            </div>
            {dockExpanded && (
              <div className="model-control-panel min-w-0 space-y-3 rounded-lg border border-[#E6E8EC]/16 bg-[#071433] p-3 text-[#FAF8F3]">
                <div className="flex flex-wrap items-center gap-2 border-b border-[#E6E8EC]/16 pb-3">
                  {cameraPresets.map(preset => {
                    const active = activePresetId === preset.id;
                    return <button key={preset.id} type="button" aria-pressed={active} onClick={() => handlePresetClick(preset)} className={`min-h-10 min-w-0 rounded-md border px-3 py-2 text-sm font-semibold transition-colors ${active ? 'border-[#C9A24B] bg-[#C9A24B] text-[#0B1F4D] font-bold' : 'border-[#E6E8EC]/20 bg-[#071433] text-[#FAF8F3] hover:border-[#1B3A8C] hover:bg-[#1B3A8C]'}`}>{preset.label}</button>;
                  })}
                  <button type="button" onClick={() => handlePresetClick(defaultCamera ?? cameraPresets[0])} className="inline-flex min-h-10 items-center gap-1 rounded-md border border-[#E6E8EC]/20 bg-[#071433] px-3 py-2 text-sm font-semibold text-[#FAF8F3] transition-colors hover:border-[#1B3A8C] hover:bg-[#1B3A8C]" title="Reset camera angle">
                    <RotateCcw className="h-4 w-4" />
                    <span>Reset View</span>
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-sm">{controlsDock}</div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
};
