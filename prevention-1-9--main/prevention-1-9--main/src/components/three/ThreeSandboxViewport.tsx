import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Layers, RotateCcw, Sparkles } from 'lucide-react';
import { Sandbox3DSpec } from '../../types/lecture';
import { sanitizeStudentFacingLabel } from '../../utils/student-facing-label';
import { buildBiofilmMicrobiologyScene, buildHygieneErgonomicsScene } from './buildersBiofilmAndHygiene';
import { buildCounselingDietEcologyScene, buildSalivaFluorideSystemicScene } from './buildersSystemicAndEcology';
import { buildLaserOpticsScene, buildToothCariesCrystalScene } from './buildersToothAndLaser';
import { BuiltDentalScene, createGridFloorTexture, createRadialShadowTexture } from './sceneMaterials';

interface ThreeSandboxViewportProps {
  spec: Sandbox3DSpec;
  isDark: boolean;
}

const _raycaster = new THREE.Raycaster();
const _pointer = new THREE.Vector2();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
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

function createSceneByFamily(spec: Sandbox3DSpec, isSoftwareGl: boolean): BuiltDentalScene {
  switch (spec.family) {
    case 'tooth-caries-crystal':
      return buildToothCariesCrystalScene(isSoftwareGl);
    case 'laser-optics':
      return buildLaserOpticsScene();
    case 'biofilm-microbiology':
      return buildBiofilmMicrobiologyScene();
    case 'hygiene-ergonomics':
      return buildHygieneErgonomicsScene();
    case 'saliva-fluoride-systemic':
      return buildSalivaFluorideSystemicScene();
    case 'counseling-diet-ecology':
    default:
      return buildCounselingDietEcologyScene();
  }
}

export const ThreeSandboxViewport: React.FC<ThreeSandboxViewportProps> = ({ spec, isDark }) => {
  const displayTitle = sanitizeStudentFacingLabel(spec.title);
  const displaySubtitle = sanitizeStudentFacingLabel(spec.subtitle);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [primaryVal, setPrimaryVal] = useState<number>(spec.slider.defaultValue);
  const [secondaryVal, setSecondaryVal] = useState<number>(spec.secondarySlider?.defaultValue ?? 50);
  const [activeMode, setActiveMode] = useState<string>(spec.modes[0]?.id ?? 'default');
  const [exploded, setExploded] = useState<boolean>(false);
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [selectedPartKey, setSelectedPartKey] = useState<string | null>(null);
  const [webglError, setWebglError] = useState<boolean>(false);

  // Keep mutable simulation parameters in refs so React UI changes never tear down WebGL
  const stateRef = useRef({
    variant: spec.variant,
    mode: activeMode,
    primary: primaryVal,
    secondary: secondaryVal,
    exploded,
    isDark,
  });

  const resetCamTriggerRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    setPrimaryVal(spec.slider.defaultValue);
    setSecondaryVal(spec.secondarySlider?.defaultValue ?? 50);
    setActiveMode(spec.modes[0]?.id ?? 'default');
    setExploded(false);
    setSelectedPartKey(null);
  }, [spec]);

  useEffect(() => {
    stateRef.current = {
      variant: spec.variant,
      mode: activeMode,
      primary: primaryVal,
      secondary: secondaryVal,
      exploded,
      isDark,
    };
  }, [spec.variant, activeMode, primaryVal, secondaryVal, exploded, isDark]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: true,
      });
    } catch {
      setWebglError(true);
      return;
    }

    setWebglError(false);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 260);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = null;
    scene.fog = new THREE.FogExp2(0x09183b, 0.045);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    const defaultCamPos = new THREE.Vector3(3.4, 2.35, 4.35);
    camera.position.copy(defaultCamPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.2;
    controls.maxDistance = 9.0;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.target.set(0, 0.15, 0);
    controls.update();

    resetCamTriggerRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.set(0, 0.15, 0);
      controls.update();
    };

    // Balanced 3-point studio lighting
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x3b2f2f, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.85);
    keyLight.position.set(4.5, 6.5, 4.0);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.85);
    rimLight.position.set(-4.5, 3.0, -4.0);
    scene.add(rimLight);

    // Contact shadow & grounded subtle stage disc
    const shadowTex = createRadialShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 4.4),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.7 }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.84;
    scene.add(shadowPlane);

    const gridTex = createGridFloorTexture(stateRef.current.isDark);
    const stageMat = new THREE.MeshStandardMaterial({ map: gridTex, roughness: 0.88, metalness: 0.05 });
    const stageDisc = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 0.08, 48), stageMat);
    stageDisc.position.y = -1.91;
    stageDisc.receiveShadow = true;
    scene.add(stageDisc);

    // Build domain-specific 3D dental assembly
    const built = createSceneByFamily(spec, isSoftwareGl);
    scene.add(built.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycaster inspection on tap/click (distinguish click from orbit drag)
    let pointerDownX = 0;
    let pointerDownY = 0;
    const onPointerDown = (e: PointerEvent) => {
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
      if (moved > 8) return;
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_pointer, camera);
      const hits = _raycaster.intersectObjects(built.interactables, true);
      if (hits.length > 0) {
        const key = hits[0].object.userData.partKey as string | undefined;
        if (key) {
          setSelectedPartKey(key);
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      setWebglError(true);
    };
    const onContextRestored = () => {
      setWebglError(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 280);
      const h = Math.max(container.clientHeight, 240);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    const clock = new THREE.Timer();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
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
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      clock.update();
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsed();
      const st = stateRef.current;

      built.update({
        variant: st.variant,
        mode: st.mode,
        primary: st.primary,
        secondary: st.secondary,
        exploded: st.exploded,
        elapsed,
        delta,
        isDark: st.isDark,
      });

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      clock.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      built.dispose();
      shadowPlane.geometry.dispose();
      (shadowPlane.material as THREE.Material).dispose();
      shadowTex.dispose();
      stageDisc.geometry.dispose();
      stageMat.dispose();
      gridTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      resetCamTriggerRef.current = null;
    };
  }, [spec]);

  const inspectorEntries = Object.entries(spec.partInspectorNotes);
  const activeInspectorText = sanitizeStudentFacingLabel(
    selectedPartKey && spec.partInspectorNotes[selectedPartKey]
      ? spec.partInspectorNotes[selectedPartKey]
      : inspectorEntries[0]?.[1] ?? spec.learningGoal,
  );

  return (
    <div
      className="overflow-hidden rounded-2xl border border-white/15 bg-[#071433] shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/12 px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C9A24B]">
            <span>Clinical Model</span>
            <span aria-hidden="true">·</span>
            <span className="truncate normal-case tracking-normal text-[#E6E8EC]" data-module-badge>{displaySubtitle}</span>
          </div>
          <h3 className="text-base font-bold leading-snug text-[#FAF8F3] sm:text-lg" data-module-title>
            {displayTitle}
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => resetCamTriggerRef.current?.()}
            aria-label="Reset clinical model view"
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/20 bg-[#0B1F4D] px-3 py-2 text-xs font-semibold text-[#FAF8F3] transition-colors hover:border-[#C9A24B]"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset View</span>
          </button>
        </div>
      </div>

      <div data-pd-model-layout className="grid min-w-0 gap-4 p-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(320px,1fr)]">
        <div className="relative h-[380px] min-w-0 overflow-hidden rounded-xl border border-white/15 sm:h-[420px]" data-pd-viewport>
          {webglError ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#071433] p-6 text-center">
              <Sparkles className="mb-2 h-8 w-8 text-[#C9A24B]" aria-hidden="true" />
              <p className="max-w-md text-sm font-semibold text-[#FAF8F3]">
                Clinical model rendering is unavailable in this browser context.
              </p>
              <p className="mt-2 max-w-lg text-[13px] text-[#E6E8EC]">{sanitizeStudentFacingLabel(spec.learningGoal)}</p>
            </div>
          ) : (
            <div ref={mountRef} className="h-full w-full" aria-label={`Clinical model: ${displayTitle}`} />
          )}
          <div data-pd-label-pill className="pointer-events-none absolute left-3 top-3 max-w-[85%] rounded-lg border border-[#C9A24B]/45 bg-[rgba(7,20,51,0.92)] px-3 py-1.5 text-[13px] font-medium text-[#FAF8F3] shadow-xs">
            {sanitizeStudentFacingLabel(spec.initialPromptHint)}
          </div>
        </div>

        <aside className="min-w-0 rounded-xl border border-white/15 bg-[#071433] p-4 text-[#FAF8F3]">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#C9A24B]">Clinical Model Goals</p>
          <p className="mt-2 text-[13px] leading-relaxed text-[#E6E8EC]">{sanitizeStudentFacingLabel(spec.learningGoal)}</p>

          <div className="mt-4 border-t border-white/10 pt-3">
            <button
              type="button"
              onClick={() => setDockOpen((open) => !open)}
              aria-expanded={dockOpen}
              className="flex min-h-11 w-full items-center justify-between gap-3 rounded-lg border border-white/15 bg-[#0B1F4D] px-3 py-2 text-left text-sm font-semibold text-[#FAF8F3] hover:border-[#C9A24B]"
            >
              <span>Interactive Controls</span>
              {dockOpen ? <ChevronDown className="h-4 w-4 text-[#C9A24B]" aria-hidden="true" /> : <ChevronUp className="h-4 w-4 text-[#C9A24B]" aria-hidden="true" />}
            </button>

            {dockOpen && (
              <div className="mt-3 space-y-3 rounded-xl border border-white/10 bg-[#0B1F4D] p-3">
                <label className="block">
                  <span className="mb-1 flex items-center justify-between gap-2 text-[13px] font-semibold text-[#FAF8F3]">
                    <span>{sanitizeStudentFacingLabel(spec.slider.label)}</span>
                    <span className="font-mono-tabular text-[#C9A24B]">{primaryVal} {spec.slider.unit ?? ''}</span>
                  </span>
                  <input type="range" className="pd-slider w-full" min={spec.slider.min} max={spec.slider.max} step={spec.slider.step} value={primaryVal} onChange={(e) => setPrimaryVal(Number(e.target.value))} />
                </label>
                {spec.secondarySlider && (
                  <label className="block">
                    <span className="mb-1 flex items-center justify-between gap-2 text-[13px] font-semibold text-[#FAF8F3]">
                      <span>{sanitizeStudentFacingLabel(spec.secondarySlider.label)}</span>
                      <span className="font-mono-tabular text-[#C9A24B]">{secondaryVal} {spec.secondarySlider.unit ?? ''}</span>
                    </span>
                    <input type="range" className="pd-slider w-full" min={spec.secondarySlider.min} max={spec.secondarySlider.max} step={spec.secondarySlider.step} value={secondaryVal} onChange={(e) => setSecondaryVal(Number(e.target.value))} />
                  </label>
                )}
                <div className="flex flex-wrap gap-1.5 border-t border-white/10 pt-3">
                  {spec.modes.map((mode) => {
                    const active = activeMode === mode.id;
                    return (
                      <button key={mode.id} type="button" onClick={() => setActiveMode(mode.id)} aria-pressed={active} className={`min-h-9 rounded-lg border px-3 py-1.5 text-[13px] font-semibold transition-colors ${active ? 'border-[#C9A24B] bg-[#C9A24B] text-[#0B1F4D]' : 'border-white/20 bg-[#071433] text-[#FAF8F3] hover:border-[#C9A24B]'}`}>
                        {sanitizeStudentFacingLabel(mode.label)}
                      </button>
                    );
                  })}
                </div>
                <button type="button" onClick={() => setExploded((value) => !value)} aria-pressed={exploded} className={`min-h-10 rounded-lg border px-3 py-2 text-[13px] font-semibold transition-colors ${exploded ? 'border-[#C9A24B] bg-[#C9A24B] text-[#0B1F4D]' : 'border-white/20 bg-[#071433] text-[#FAF8F3] hover:border-[#C9A24B]'}`}>
                  <Layers className="mr-2 inline h-4 w-4" aria-hidden="true" />
                  Layer Separation
                </button>
              </div>
            )}
          </div>

          <div className="mt-4 rounded-lg border border-white/10 bg-[#0B1F4D] p-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#C9A24B]">Structures Highlighted</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {inspectorEntries.map(([key]) => {
                const active = (selectedPartKey ?? inspectorEntries[0]?.[0]) === key;
                return (
                  <button key={key} type="button" onClick={() => setSelectedPartKey(key)} aria-pressed={active} className={`min-h-9 rounded-md border px-2.5 py-1 text-[13px] font-medium capitalize transition-colors ${active ? 'border-[#C9A24B] bg-[#C9A24B] text-[#0B1F4D]' : 'border-white/20 bg-[#071433] text-[#FAF8F3] hover:border-[#C9A24B]'}`}>
                    {sanitizeStudentFacingLabel(key.replace(/([A-Z])/g, ' $1'))}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-[13px] leading-relaxed text-[#E6E8EC]">{activeInspectorText}</p>
          </div>

          <details className="mt-4 rounded-lg border border-white/10 bg-[#0B1F4D] p-3">
            <summary className="cursor-pointer text-sm font-semibold text-[#FAF8F3] focus-visible:outline-2 focus-visible:outline-[#C9A24B]">
              Structural Guide &amp; Anatomical Summary
            </summary>
            <p className="mt-2 text-[13px] leading-relaxed text-[#E6E8EC]">{sanitizeStudentFacingLabel(spec.subtitle)}</p>
          </details>
        </aside>
      </div>
    </div>
  );
};
