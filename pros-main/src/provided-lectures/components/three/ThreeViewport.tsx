import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CameraPreset, ThemeMode } from '../../types/lecture';
import { Eye, EyeOff, RotateCcw } from 'lucide-react';

export interface ThreeSceneContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  requestRender: () => void;
  isSoftwareGl: boolean;
}

interface ThreeViewportProps {
  theme: ThemeMode;
  presets: CameraPreset[];
  activePresetId?: string;
  onSelectPreset?: (presetId: string) => void;
  continuous?: boolean;
  onMountScene: (ctx: ThreeSceneContext) => {
    onFrame?: (dt: number, elapsed: number) => boolean | void;
    onDispose?: () => void;
  };
  heightClass?: string;
  caption?: string;
  dockContent?: React.ReactNode;
  topLeftOverlay?: React.ReactNode;
}

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function disposeObject3D(root: THREE.Object3D) {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Points) {
      obj.geometry?.dispose();
      const mat = obj.material;
      if (Array.isArray(mat)) {
        mat.forEach((m) => disposeMaterial(m));
      } else if (mat) {
        disposeMaterial(mat);
      }
    }
  });
}

function disposeMaterial(mat: THREE.Material) {
  const rec = mat as unknown as Record<string, unknown>;
  for (const key of Object.keys(rec)) {
    const val = rec[key];
    if (val && typeof val === 'object' && 'isTexture' in val) {
      (val as THREE.Texture).dispose();
    }
  }
  mat.dispose();
}

export const ThreeViewport: React.FC<ThreeViewportProps> = ({
  theme,
  presets,
  activePresetId,
  onSelectPreset,
  continuous = false,
  onMountScene,
  heightClass = 'h-[430px] sm:h-[490px] lg:h-[540px]',
  caption,
  dockContent,
  topLeftOverlay,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState(false);

  // Refs to share live values without recreating the WebGL renderer
  const themeRef = useRef<ThemeMode>(theme);
  themeRef.current = theme;
  const presetsRef = useRef<CameraPreset[]>(presets);
  presetsRef.current = presets;

  const sceneRefs = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    requestRender: () => void;
    groundPlaneMat: THREE.MeshBasicMaterial;
    targetCamPos: THREE.Vector3 | null;
    targetLookAt: THREE.Vector3 | null;
  } | null>(null);

  const onMountRef = useRef(onMountScene);
  onMountRef.current = onMountScene;
  const continuousRef = useRef(continuous);
  continuousRef.current = continuous;

  // Apply theme updates cleanly without rebuilding scene
  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) return;
    const bgHex = theme === 'dark' ? 0x081533 : 0xf2efe6;
    refs.scene.background = new THREE.Color(bgHex);
    refs.scene.fog = new THREE.FogExp2(bgHex, 0.016);
    refs.groundPlaneMat.opacity = theme === 'dark' ? 0.55 : 0.32;
    refs.requestRender();
  }, [theme]);

  // Smooth camera preset transition when activePresetId changes
  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs || !activePresetId) return;
    const preset = presetsRef.current.find((p) => p.id === activePresetId);
    if (!preset) return;
    refs.targetCamPos = new THREE.Vector3(...preset.position);
    refs.targetLookAt = new THREE.Vector3(...preset.target);
    refs.requestRender();
  }, [activePresetId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglError('3D WebGL context could not be initialized on this device.');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 240);
    renderer.setSize(width, height, false);

    const scene = new THREE.Scene();
    const initBg = themeRef.current === 'dark' ? 0x081533 : 0xf2efe6;
    scene.background = new THREE.Color(initBg);
    scene.fog = new THREE.FogExp2(initBg, 0.016);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const initialPreset = presetsRef.current[0] ?? {
      id: 'default',
      label: 'Default',
      position: [0, 6.5, 11] as [number, number, number],
      target: [0, 0.5, 0] as [number, number, number],
    };

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 150);
    camera.position.set(...initialPreset.position);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initialPreset.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 4;
    controls.maxDistance = 26;
    controls.maxPolarAngle = Math.PI * 0.82;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    controls.update();

    // 3-Point Studio Lighting Rig
    const hemi = new THREE.HemisphereLight(0xdce8ff, 0x5d4935, 0.72);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.45);
    keyLight.position.set(7, 12, 8);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 35;
      keyLight.shadow.camera.left = -9;
      keyLight.shadow.camera.right = 9;
      keyLight.shadow.camera.top = 9;
      keyLight.shadow.camera.bottom = -9;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x9fc2ff, 0.65);
    rimLight.position.set(-8, 6, -9);
    scene.add(rimLight);

    // Radial contact shadow plane beneath specimen
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(128, 128, 12, 128, 128, 124);
      grad.addColorStop(0, 'rgba(11, 31, 77, 0.48)');
      grad.addColorStop(0.55, 'rgba(11, 31, 77, 0.16)');
      grad.addColorStop(1, 'rgba(11, 31, 77, 0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 256, 256);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    shadowTex.colorSpace = THREE.SRGBColorSpace;
    const groundPlaneMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: themeRef.current === 'dark' ? 0.55 : 0.32,
    });
    const groundPlane = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), groundPlaneMat);
    groundPlane.rotation.x = -Math.PI / 2;
    groundPlane.position.y = -2.35;
    scene.add(groundPlane);

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    const clock = new THREE.Timer();

    const localState = {
      scene,
      camera,
      controls,
      groundPlaneMat,
      targetCamPos: null as THREE.Vector3 | null,
      targetLookAt: null as THREE.Vector3 | null,
      requestRender: () => {},
    };

    const afterDraw = (cb: () => void) => {
      if (disposed) return;
      try {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (gl && typeof gl.fenceSync === 'function') {
          const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl.flush();
          const poll = () => {
            if (disposed) {
              if (sync) gl.deleteSync(sync);
              return;
            }
            const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
            if (status === gl.UNSIGNALED) {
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
        // Fallback timeout
      }
      frameId = window.setTimeout(cb, 80);
    };

    let hookResult: {
      onFrame?: (dt: number, elapsed: number) => boolean | void;
      onDispose?: () => void;
    } = {};

    const stepAndRender = () => {
      if (disposed) return;
      clock.update();
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsed();
      let needsAnotherFrame = false;

      if (localState.targetCamPos && localState.targetLookAt) {
        const lambda = isSoftwareGl ? 18 : 7.5;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, localState.targetCamPos.x, lambda, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, localState.targetCamPos.y, lambda, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, localState.targetCamPos.z, lambda, dt);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, localState.targetLookAt.x, lambda, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, localState.targetLookAt.y, lambda, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, localState.targetLookAt.z, lambda, dt);

        const posDist = camera.position.distanceTo(localState.targetCamPos);
        const tgtDist = controls.target.distanceTo(localState.targetLookAt);
        if (posDist < 0.025 && tgtDist < 0.025) {
          camera.position.copy(localState.targetCamPos);
          controls.target.copy(localState.targetLookAt);
          localState.targetCamPos = null;
          localState.targetLookAt = null;
        } else {
          needsAnotherFrame = true;
        }
      }

      if (hookResult.onFrame) {
        const active = hookResult.onFrame(dt, elapsed);
        if (active) needsAnotherFrame = true;
      }

      controls.update();
      renderer.render(scene, camera);

      const finish = () => {
        renderBusy = false;
        if (disposed) return;
        if (continuousRef.current || needsAnotherFrame || renderDirty) {
          requestRender();
        }
      };

      if (isSoftwareGl) {
        afterDraw(finish);
      } else {
        finish();
      }
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame(() => {
        renderDirty = false;
        stepAndRender();
      });
    };

    localState.requestRender = requestRender;
    sceneRefs.current = localState;

    hookResult = onMountRef.current({
      scene,
      camera,
      renderer,
      controls,
      requestRender,
      isSoftwareGl,
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleControlStart = () => {
      localState.targetCamPos = null;
      localState.targetLookAt = null;
    };
    const handleControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', handleControlStart);
    controls.addEventListener('change', handleControlChange);

    const handleResize = () => {
      if (!container || disposed) return;
      const w = Math.max(container.clientWidth, 240);
      const h = Math.max(container.clientHeight, 200);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      requestRender();
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      setWebglError('3D graphics context paused. Tap Reset View to restore.');
    };
    const handleContextRestored = () => {
      setWebglError(null);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    requestRender();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      clock.dispose();
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.removeEventListener('change', handleControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      hookResult.onDispose?.();
      disposeObject3D(scene);
      envTarget.dispose();
      renderer.dispose();
      sceneRefs.current = null;
    };
  }, []);

  const handleResetView = () => {
    const first = presets[0];
    if (!first) return;
    if (onSelectPreset) {
      onSelectPreset(first.id);
    } else if (sceneRefs.current) {
      sceneRefs.current.targetCamPos = new THREE.Vector3(...first.position);
      sceneRefs.current.targetLookAt = new THREE.Vector3(...first.target);
      sceneRefs.current.requestRender();
    }
  };

  return (
    <div className={`relative w-full ${heightClass} overflow-hidden select-none bg-[#F2EFE6] dark:bg-[#081533]`}>
      {/* Isolated WebGL canvas mount */}
      <div ref={mountRef} className="w-full h-full" />

      {webglError && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center bg-[#FAF8F3] dark:bg-[#0B1F4D]">
          <p className="text-sm font-semibold text-[#0B1F4D] dark:text-[#FAF8F3]">{webglError}</p>
          {caption && (
            <p className="mt-2 text-xs text-[#4A5A78] dark:text-[#B8C5E0] max-w-md">{caption}</p>
          )}
        </div>
      )}

      {/* Top-Left Minimal Spec / Live Readout */}
      {topLeftOverlay && (
        <div className="pointer-events-none absolute top-3 left-3 z-10 max-w-[85%] sm:max-w-sm">
          <div className="pointer-events-auto rounded-lg border border-[#D8DCE6] dark:border-[#1E356B] bg-white/95 dark:bg-[#0B1F4D]/95 px-3 py-2 shadow-sm">
            {topLeftOverlay}
          </div>
        </div>
      )}

      {/* Top-Right Camera Presets + Reset */}
      <div className="absolute top-3 right-3 z-10 flex flex-wrap items-center justify-end gap-1.5">
        {presets.map((preset) => {
          const isActive = activePresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset?.(preset.id)}
              className={`min-h-[36px] px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-[#1B3A8C] text-white border-[#1B3A8C] dark:bg-[#C9A24B] dark:text-[#0B1F4D] dark:border-[#C9A24B]'
                  : 'bg-white/95 dark:bg-[#0B1F4D]/95 text-[#0B1F4D] dark:text-[#FAF8F3] border-[#D8DCE6] dark:border-[#243E7D] hover:border-[#1B3A8C] dark:hover:border-[#C9A24B]'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={handleResetView}
          aria-label="Reset 3D Camera View"
          title="Reset 3D Camera View"
          className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-md border border-[#D8DCE6] dark:border-[#243E7D] bg-white/95 dark:bg-[#0B1F4D]/95 text-[#0B1F4D] dark:text-[#FAF8F3] hover:border-[#1B3A8C] dark:hover:border-[#C9A24B] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Collapsible Bottom Control Dock (no backdrop-blur over WebGL) */}
      {dockContent && (
        <div className="absolute inset-x-3 bottom-3 z-10 flex flex-col items-center pointer-events-none">
          <button
            type="button"
            onClick={() => setDockCollapsed((c) => !c)}
            className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[11px] font-semibold border border-[#D8DCE6] dark:border-[#243E7D] bg-white/95 dark:bg-[#0B1F4D]/95 text-[#0B1F4D] dark:text-[#FAF8F3] shadow-sm cursor-pointer"
          >
            {dockCollapsed ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{dockCollapsed ? 'Show Controls' : 'Hide Controls'}</span>
          </button>

          {!dockCollapsed && (
            <div className="pointer-events-auto w-full max-w-4xl rounded-xl border border-[#D8DCE6] dark:border-[#243E7D] bg-white/95 dark:bg-[#0B1F4D]/95 px-4 py-3 shadow-md">
              {dockContent}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
