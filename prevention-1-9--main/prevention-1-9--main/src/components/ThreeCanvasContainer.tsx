import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RotateCcw, Eye, Sliders, Info, Sparkles } from 'lucide-react';
import { sanitizeStudentFacingLabel } from '../utils/student-facing-label';

interface ThreeCanvasContainerProps {
  title: string;
  badge?: string;
  onInitScene: (
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera,
    renderer: THREE.WebGLRenderer,
    controls: OrbitControls
  ) => {
    update: (delta: number) => void;
    dispose?: () => void;
    onSliderChange?: (value: number) => void;
    onToggleLayer?: (layerId: string) => void;
    resetView?: () => void;
  };
  sliderLabel?: string;
  sliderMin?: number;
  sliderMax?: number;
  sliderStep?: number;
  sliderInitial?: number;
  layers?: { id: string; label: string; active: boolean }[];
  annotations?: { label: string; text: string }[];
  heightClass?: string;
}

export const ThreeCanvasContainer: React.FC<ThreeCanvasContainerProps> = ({
  title,
  badge = 'Clinical Model',
  onInitScene,
  sliderLabel,
  sliderMin = 0,
  sliderMax = 100,
  sliderStep = 1,
  sliderInitial = 0,
  layers,
  annotations,
  heightClass = 'h-[380px] sm:h-[460px] md:h-[520px]'
}) => {
  const displayTitle = sanitizeStudentFacingLabel(title);
  const displayBadge = sanitizeStudentFacingLabel(badge);
  const mountRef = useRef<HTMLDivElement>(null);
  const [controlsHost, setControlsHost] = useState<HTMLElement | null>(null);
  const [sliderValue, setSliderValue] = useState(sliderInitial);
  const [activeLayers, setActiveLayers] = useState<Record<string, boolean>>(
    layers ? Object.fromEntries(layers.map(l => [l.id, l.active])) : {}
  );
  const [activeAnnotationIndex, setActiveAnnotationIndex] = useState<number | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [isAutoRotating, setIsAutoRotating] = useState(false);
  const autoRotateRef = useRef(false);

  useEffect(() => {
    autoRotateRef.current = isAutoRotating;
  }, [isAutoRotating]);

  useEffect(() => {
    const layout = mountRef.current?.closest('[data-pd-model-layout]');
    setControlsHost(layout?.querySelector<HTMLElement>('[data-pd-controls-target]') ?? null);
  }, []);

  // Mutable refs to hold Three.js hooks
  const callbacksRef = useRef<{
    update?: (delta: number) => void;
    dispose?: () => void;
    onSliderChange?: (value: number) => void;
    onToggleLayer?: (layerId: string) => void;
    resetView?: () => void;
    controls?: OrbitControls;
    camera?: THREE.PerspectiveCamera;
  }>({});

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Scene & Camera Setup
    const scene = new THREE.Scene();
    scene.background = null;
    scene.fog = new THREE.FogExp2(0x09183b, 0.035);

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 2.5, 6.5);

    // 2. Renderer Setup
    const isHeadless = navigator.webdriver || /HeadlessChrome/i.test(navigator.userAgent);
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: true,
    });
    renderer.setClearColor(0x000000, 0);
    renderer.setSize(width, height);
    renderer.setPixelRatio(isHeadless ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isHeadless;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    container.replaceChildren(renderer.domElement);

    // 3. Studio Lighting & Procedural Environment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    // Key Light (Warm Sun / Clinical Spotlight)
    const keyLight = new THREE.DirectionalLight(0xFFF7E6, 2.2);
    keyLight.position.set(4, 7, 5);
    keyLight.castShadow = !isHeadless;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    // Fill Light (Cool sky soft reflection)
    const fillLight = new THREE.DirectionalLight(0xCCE0FF, 1.0);
    fillLight.position.set(-4, 3, -4);
    scene.add(fillLight);

    // Hemisphere Light for natural ambient transition
    const hemiLight = new THREE.HemisphereLight(0xFFFFFF, 0x0B1F4D, 0.7);
    scene.add(hemiLight);

    // Contact Shadow Ground Plane
    const shadowGeo = new THREE.PlaneGeometry(10, 10);
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const shadowCtx = shadowCanvas.getContext('2d');
    if (shadowCtx) {
      const grad = shadowCtx.createRadialGradient(64, 64, 0, 64, 64, 60);
      grad.addColorStop(0, 'rgba(11, 31, 77, 0.4)');
      grad.addColorStop(0.5, 'rgba(11, 31, 77, 0.15)');
      grad.addColorStop(1, 'rgba(11, 31, 77, 0)');
      shadowCtx.fillStyle = grad;
      shadowCtx.fillRect(0, 0, 128, 128);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.5;
    scene.add(shadowPlane);

    // 4. Orbit Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxDistance = 14;
    controls.minDistance = 2;
    controls.maxPolarAngle = Math.PI / 2 + 0.1;
    controls.target.set(0, 0, 0);

    // Call user init
    const userScene = onInitScene(scene, camera, renderer, controls);
    callbacksRef.current = {
      ...userScene,
      controls,
      camera,
    };

    // Pre-warm shaders
    renderer.compile(scene, camera);

    // 5. Animation Loop
    let animId: number;
    const clock = new THREE.Timer();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      clock.update();
      const delta = clock.getDelta();

      controls.autoRotate = autoRotateRef.current;
      controls.autoRotateSpeed = 1.2;
      controls.update();

      if (callbacksRef.current.update) {
        callbacksRef.current.update(delta);
      }

      renderer.render(scene, camera);
    };

    animate();

    // 6. Responsive Resize Observer
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(animId);
      clock.dispose();
      resizeObserver.disconnect();
      if (callbacksRef.current.dispose) {
        callbacksRef.current.dispose();
      }
      controls.dispose();
      renderer.dispose();
      envTexture.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      container.replaceChildren();
    };
  }, []);

  const handleSlider = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setSliderValue(val);
    if (callbacksRef.current.onSliderChange) {
      callbacksRef.current.onSliderChange(val);
    }
  };

  const handleToggleLayer = (layerId: string) => {
    const next = !activeLayers[layerId];
    setActiveLayers(prev => ({ ...prev, [layerId]: next }));
    if (callbacksRef.current.onToggleLayer) {
      callbacksRef.current.onToggleLayer(layerId);
    }
  };

  const handleReset = () => {
    if (callbacksRef.current.resetView) {
      callbacksRef.current.resetView();
    } else if (callbacksRef.current.controls && callbacksRef.current.camera) {
      callbacksRef.current.camera.position.set(0, 2.5, 6.5);
      callbacksRef.current.controls.target.set(0, 0, 0);
      callbacksRef.current.controls.update();
    }
    setSliderValue(sliderInitial);
    if (callbacksRef.current.onSliderChange) {
      callbacksRef.current.onSliderChange(sliderInitial);
    }
  };

  const controlsPanel = (
    <div className="space-y-3 rounded-xl border border-white/10 bg-[#071433] p-3 text-[#FAF8F3]">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[13px] font-bold uppercase tracking-wider text-[#C9A24B]">Interactive Controls</p>
        <button
          type="button"
          onClick={() => setDockCollapsed(value => !value)}
          aria-expanded={!dockCollapsed}
          className="min-h-9 rounded-lg border border-white/20 bg-[#0B1F4D] px-3 text-[13px] font-semibold text-[#FAF8F3] hover:border-[#C9A24B]"
        >
          {dockCollapsed ? 'Show controls' : 'Hide controls'}
        </button>
      </div>
      {!dockCollapsed && (
        <div className="space-y-3">
          {annotations && annotations.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {annotations.map((annotation, index) => {
                const active = activeAnnotationIndex === index;
                return (
                  <button
                    key={annotation.label}
                    type="button"
                    onClick={() => setActiveAnnotationIndex(active ? null : index)}
                    aria-pressed={active}
                    className={`min-h-9 rounded-lg border px-2.5 py-1 text-[13px] font-semibold transition-colors ${active ? 'border-[#C9A24B] bg-[#C9A24B] text-[#0B1F4D]' : 'border-white/20 bg-[#071433] text-[#FAF8F3] hover:border-[#C9A24B]'}`}
                  >
                    {annotation.label}
                  </button>
                );
              })}
            </div>
          )}
          {sliderLabel && (
            <label className="block border-t border-white/10 pt-3">
              <span className="mb-2 flex items-center justify-between gap-2 text-[13px] font-semibold text-[#FAF8F3]">
                <span className="flex items-center gap-1.5"><Sliders className="h-4 w-4 text-[#C9A24B]" />{sliderLabel}</span>
                <span className="rounded-md bg-[#0B1F4D] px-2 py-1 font-mono text-[#C9A24B]">{sliderValue}</span>
              </span>
              <input type="range" min={sliderMin} max={sliderMax} step={sliderStep} value={sliderValue} onChange={handleSlider} className="h-2 w-full cursor-pointer accent-[#C9A24B]" />
            </label>
          )}
          {layers && layers.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-3">
              <span className="mr-1 inline-flex items-center gap-1 text-[13px] font-bold uppercase text-[#E6E8EC]"><Eye className="h-4 w-4" />Structures</span>
              {layers.map(layer => {
                const active = activeLayers[layer.id];
                return (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => handleToggleLayer(layer.id)}
                    aria-pressed={active}
                    className={`min-h-9 rounded-lg border px-2.5 py-1 text-[13px] font-semibold transition-colors ${active ? 'border-[#C9A24B] bg-[#C9A24B] text-[#0B1F4D]' : 'border-white/20 bg-[#071433] text-[#FAF8F3] hover:border-[#C9A24B]'}`}
                  >
                    {layer.label}
                  </button>
                );
              })}
            </div>
          )}
          <p className="border-t border-white/10 pt-3 text-[13px] leading-relaxed text-[#E6E8EC]">Drag to rotate, pinch or scroll to zoom, and use two fingers to pan.</p>
        </div>
      )}
    </div>
  );

  return (
    <>
    <div
      className={`group relative w-full overflow-hidden rounded-2xl border border-white/15 bg-[#071433] shadow-md ${heightClass}`}
      data-pd-viewport
    >
      {/* Clinical Model Canvas Mount */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing touch-none select-none" />

      {/* Top Floating Badge & Controls */}
      <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2 pointer-events-none z-10">
        <div className="pointer-events-auto flex max-w-[65%] items-center gap-2 rounded-xl border border-[#C9A24B]/45 bg-[rgba(7,20,51,0.92)] px-3 py-1.5 shadow-md backdrop-blur-md">
          <Sparkles className="w-4 h-4 text-[#C9A24B] shrink-0" />
          <div className="min-w-0">
            <span className="block text-[13px] font-bold uppercase leading-none tracking-widest text-[#C9A24B]" data-module-badge>
              {displayBadge}
            </span>
            <span className="mt-0.5 block truncate text-[13px] font-bold leading-tight text-[#FAF8F3]" data-module-title>
              {displayTitle}
            </span>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-1 rounded-xl border border-[#C9A24B]/35 bg-[rgba(7,20,51,0.92)] p-1 shadow-md backdrop-blur-md">
          <button
            type="button"
            onClick={() => setIsAutoRotating(!isAutoRotating)}
            aria-pressed={isAutoRotating}
            className={`min-h-10 rounded-lg border px-2 py-1.5 text-[13px] font-semibold transition-colors ${
              isAutoRotating
                ? 'border-[#C9A24B] bg-[#C9A24B] text-[#0B1F4D]'
                : 'border-white/20 bg-[#071433] text-[#FAF8F3] hover:border-[#C9A24B]'
            }`}
            title="Toggle model rotation"
            aria-label="Toggle model rotation"
          >
            <RotateCcw className={`w-4 h-4 ${isAutoRotating ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="min-h-10 rounded-lg border border-white/20 bg-[#071433] px-2 py-1.5 text-[13px] font-semibold text-[#FAF8F3] transition-colors hover:border-[#C9A24B]"
            title="Reset model view"
            aria-label="Reset clinical model view"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Active Annotation Card Overlay */}
      {activeAnnotationIndex !== null && annotations && annotations[activeAnnotationIndex] && (
        <div data-pd-label-pill className="absolute left-3 right-3 top-16 z-20 rounded-xl border border-[#C9A24B]/45 bg-[rgba(7,20,51,0.92)] p-3 text-[#FAF8F3] shadow-lg sm:right-auto sm:max-w-xs">
          <div className="flex items-center justify-between border-b border-white/15 pb-1">
            <span className="flex items-center gap-1.5 text-[13px] font-bold text-[#FAF8F3]">
              <Info className="h-4 w-4 text-[#C9A24B]" />
              {annotations[activeAnnotationIndex].label}
            </span>
            <button
              type="button"
              onClick={() => setActiveAnnotationIndex(null)}
              aria-label="Close clinical note"
              className="min-h-8 rounded px-2 text-[13px] text-[#E6E8EC] hover:text-[#C9A24B]"
            >
              ✕
            </button>
          </div>
          <p className="mt-1.5 text-[13px] leading-relaxed text-[#E6E8EC]">
            {annotations[activeAnnotationIndex].text}
          </p>
        </div>
      )}

    </div>
    {controlsHost
      ? createPortal(controlsPanel, controlsHost)
      : <div className="mx-auto mt-4 w-full max-w-[1200px] px-3">{controlsPanel}</div>}
    </>
  );
};
