import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport } from '../../components/ThreeViewport';
import { createContactShadow, createTrabecularBoneTexture } from '../../utils/threeHelpers';

interface Props {
  isDark: boolean;
  section?: 'all' | '3d' | '2d';
}

type SinusMode = 'indirect' | 'open' | 'zygomatic' | 'extraoral';

export const Lecture14View: React.FC<Props> = ({ isDark, section = 'all' }) => {
  // 3D Sandbox 1: Immediate Implant Placement
  const [depthMm, setDepthMm] = useState<number>(3.0);
  const [palatalMm, setPalatalMm] = useState<number>(1.0);
  const [apicalMm, setApicalMm] = useState<number>(4.5);
  const [useGuide, setUseGuide] = useState<boolean>(true);
  const [showCollagenPellet, setShowCollagenPellet] = useState<boolean>(true);

  const immRef = useRef({ depthMm, palatalMm, apicalMm, useGuide, showCollagenPellet });
  immRef.current = { depthMm, palatalMm, apicalMm, useGuide, showCollagenPellet };
  const immSyncRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    immSyncRef.current?.();
  }, [depthMm, palatalMm, apicalMm, useGuide, showCollagenPellet]);

  // 3D Sandbox 2: Sinus Lift & Zygomatic Implants
  const [sinusMode, setSinusMode] = useState<SinusMode>('open');
  const [perforationPatch, setPerforationPatch] = useState<boolean>(false);
  const [residualBoneMm, setResidualBoneMm] = useState<number>(4);

  const sinRef = useRef({ sinusMode, perforationPatch, residualBoneMm });
  sinRef.current = { sinusMode, perforationPatch, residualBoneMm };
  const sinSyncRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    sinSyncRef.current?.();
  }, [sinusMode, perforationPatch, residualBoneMm]);

  // 2D Sandbox 1: Alveolar Distraction Osteogenesis
  const [distractDay, setDistractDay] = useState<number>(12);

  // 2D Sandbox 2: GBR & Graft Materials
  const [barrierType, setBarrierType] = useState<'eptfe' | 'resorbable' | 'timesh'>('resorbable');
  const [graftSource, setGraftSource] = useState<'autogenous' | 'allograft' | 'xenograft' | 'bmp'>('autogenous');

  // 2D Sandbox 3: CBCT & Navigation
  const [navMode, setNavMode] = useState<'static' | 'dynamic'>('static');
  const [implantAngle, setImplantAngle] = useState<number>(0);

  const jumpingGapMm = Math.max(0.4, Number((0.4 + palatalMm * 0.9).toFixed(1)));

  return (
    <div className="space-y-8">
      {(section === 'all' || section === '3d') && (
        <section aria-label="Interactive 3D Sandboxes" className="space-y-6">
          <div className="flex items-baseline justify-between gap-4 border-b border-[#D4D8E2] dark:border-[#1E3368] pb-2">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#0B1F4D] dark:text-white">
              01. Interactive 3D Anatomical & Surgical Sandboxes
            </h2>
            <span className="text-xs text-[#475569] dark:text-[#94A3B8] font-mono-tabular">
              2 Real-Time WebGL Labs
            </span>
          </div>
          {/* 3D SANDBOX 1: Immediate Post-Extraction Implant Placement */}
      <ThreeViewport
        title="3D Immediate Post-Extraction Implant & Esthetic Zone Sandbox"
        subtitle="Calibrate 3 mm subgingival depth, 1 mm palatal offset, ≥4 mm apical bone & surgical guide"
        isDark={isDark}
        animated={false}
        presets={[
          { id: 'sagittal', label: 'Sagittal Cross-Section', position: [5.4, 1.8, 2.2], target: [0, 0, 0] },
          { id: 'facial', label: 'Facial Esthetic View', position: [0.3, 2.2, 6.0], target: [0, 0.2, 0] },
          { id: 'occlusal', label: 'Socket Gap View', position: [0.2, 6.2, 1.8], target: [0, 0.4, 0] },
        ]}
        legendItems={[
          { color: '#E9DEC8', label: 'Alveolar Socket & Apical Bone' },
          { color: '#E27D84', label: 'Free Gingival Margin' },
          { color: '#94A3B8', label: 'Titanium Implant Fixture' },
          { color: '#C9A24B', label: 'Surgical Guide Sleeve' },
          { color: '#FEF3C7', label: 'Particulate Graft / Collagen Pellet' },
        ]}
        statusReadout={
          <div>
            <div className="font-semibold text-[#1B3A8C] dark:text-[#DFB860]">
              Platform Depth: {depthMm.toFixed(1)} mm · Palatal Offset: {palatalMm.toFixed(1)} mm · Apical Bone: {apicalMm.toFixed(1)} mm
            </div>
            <div className="mt-0.5 text-[11px]">
              Facial Gap ≈ {jumpingGapMm} mm ({jumpingGapMm > 1 ? '> 1 mm: Particulate graft indicated' : '≤ 1 mm: Often no graft needed'}) ·{' '}
              {apicalMm >= 4 ? 'Adequate primary stability (≥ 4 mm)' : 'Warning: < 4 mm apex stability insufficient!'}
            </div>
          </div>
        }
        fallbackDescription="3D sagittal section of an immediate maxillary anterior extraction socket showing palatal implant placement, 3 mm platform depth below free gingival margin, apical bone engagement, jumping gap graft, and surgical guide."
        onBuildScene={({ scene, requestRender }) => {
          const root = new THREE.Group();
          scene.add(root);
          root.add(createContactShadow(4.0, 0.24));

          const boneTex = createTrabecularBoneTexture();
          const boneMat = new THREE.MeshStandardMaterial({ map: boneTex, roughness: 0.72 });

          // Palatal wall (Z < 0) and thin Facial wall (Z > 0)
          const palatalWall = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.2, 0.9), boneMat);
          palatalWall.position.set(0, -0.35, -0.82);
          root.add(palatalWall);

          const facialWall = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.55, 0.35), boneMat);
          facialWall.position.set(0, -0.1, 0.72);
          root.add(facialWall);

          // Firm apical bone floor
          const apicalBone = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.1, 2.1), boneMat);
          apicalBone.position.set(0, -1.45, -0.1);
          root.add(apicalBone);

          // Gingival collar
          const gingMat = new THREE.MeshPhysicalMaterial({ color: 0xe27d84, roughness: 0.38, clearcoat: 0.4 });
          const gingPal = new THREE.Mesh(new THREE.BoxGeometry(2.84, 0.45, 0.95), gingMat);
          gingPal.position.set(0, 0.96, -0.82);
          root.add(gingPal);
          const gingFac = new THREE.Mesh(new THREE.BoxGeometry(2.84, 0.48, 0.4), gingMat);
          gingFac.position.set(0, 0.88, 0.72);
          root.add(gingFac);

          // Titanium Implant Assembly (Body + Threads + Platform)
          const implantGroup = new THREE.Group();
          const tiMat = new THREE.MeshPhysicalMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 });
          const impBody = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.19, 2.0, 24), tiMat);
          implantGroup.add(impBody);
          for (let i = 0; i < 6; i++) {
            const tr = new THREE.Mesh(new THREE.TorusGeometry(0.25 - i * 0.01, 0.03, 8, 20), tiMat);
            tr.rotation.x = Math.PI / 2;
            tr.position.y = 0.6 - i * 0.25;
            implantGroup.add(tr);
          }
          root.add(implantGroup);

          // Surgical Guide Sleeve above socket
          const guideGroup = new THREE.Group();
          const resinMat = new THREE.MeshPhysicalMaterial({
            color: 0x38bdf8,
            transparent: true,
            opacity: 0.55,
            roughness: 0.15,
          });
          const guideBody = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.25, 1.6), resinMat);
          guideBody.position.set(0, 1.65, -0.05);
          guideGroup.add(guideBody);
          const sleeve = new THREE.Mesh(
            new THREE.CylinderGeometry(0.32, 0.32, 0.42, 24, 1, true),
            new THREE.MeshPhysicalMaterial({ color: 0xc9a24b, metalness: 0.9, roughness: 0.2, side: THREE.DoubleSide })
          );
          sleeve.position.set(0, 1.65, -0.15);
          guideGroup.add(sleeve);
          root.add(guideGroup);

          // Particulate Graft + Collagen Pellet in jumping gap
          const graftMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.88 });
          const gapGraft = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.95, 0.38), graftMat);
          gapGraft.position.set(0, 0.15, 0.36);
          root.add(gapGraft);

          const pellet = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.22, 20), graftMat);
          pellet.position.set(0, 0.92, 0.0);
          root.add(pellet);

          const syncVisuals = () => {
            const st = immRef.current;
            // Gingival top is around y = 1.12. 1 unit ~ 4 mm
            const yShift = -(st.depthMm - 3) * 0.12 - (st.apicalMm - 4.5) * 0.08;
            const zShift = -st.palatalMm * 0.22;
            implantGroup.position.set(0, -0.18 + yShift, zShift);
            // If no surgical guide, show slight facial drill deflection risk
            implantGroup.rotation.x = st.useGuide ? 0 : 0.18;
            guideGroup.visible = st.useGuide;
            sleeve.position.z = zShift;
            gapGraft.visible = st.palatalMm >= 0.4;
            pellet.visible = st.showCollagenPellet;
            requestRender();
          };

          immSyncRef.current = syncVisuals;
          syncVisuals();

          return {
            onDispose: () => {
              immSyncRef.current = null;
            },
          };
        }}
        renderControls={() => (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>Platform Below Gingival Margin</span>
                  <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#DFB860]">{depthMm.toFixed(1)} mm</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={5.0}
                  step={0.5}
                  value={depthMm}
                  onChange={(e) => setDepthMm(Number(e.target.value))}
                  className="pd-slider w-full"
                  aria-label="Platform depth below free gingival margin"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>Palatal Offset (Facial Bone Buffer)</span>
                  <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#DFB860]">{palatalMm.toFixed(1)} mm</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={2.0}
                  step={0.2}
                  value={palatalMm}
                  onChange={(e) => setPalatalMm(Number(e.target.value))}
                  className="pd-slider w-full"
                  aria-label="Palatal offset in mm"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>Apical Firm Bone Engagement</span>
                  <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#DFB860]">{apicalMm.toFixed(1)} mm</span>
                </div>
                <input
                  type="range"
                  min={2.0}
                  max={6.5}
                  step={0.5}
                  value={apicalMm}
                  onChange={(e) => setApicalMm(Number(e.target.value))}
                  className="pd-slider w-full"
                  aria-label="Apical bone engagement in mm"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E6E8EC] dark:border-[#1B3166]">
              <button
                type="button"
                onClick={() => setUseGuide((g) => !g)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                  useGuide
                    ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                    : 'bg-amber-600 text-white'
                }`}
              >
                {useGuide ? 'Surgical Guide Active (Prevents Wall Deflection)' : 'Freehand Drill (Socket Wall Deflection Risk)'}
              </button>
              <button
                type="button"
                onClick={() => setShowCollagenPellet((p) => !p)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                  showCollagenPellet
                    ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                    : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
                }`}
              >
                {showCollagenPellet ? 'Resorbable Collagen Pellet + Fig-8 Shown' : 'Show Collagen Pellet'}
              </button>
            </div>
          </div>
        )}
      />

      {/* 3D SANDBOX 2: Sinus Lift & Zygomatic Implants */}
      <ThreeViewport
        title="3D Sinus Lift (Indirect vs. Open), Zygomatic & Extraoral Implants"
        subtitle="Compare transcrestal osteotome lift, lateral window grafting, 35–55 mm zygomatic & extraoral fixtures"
        isDark={isDark}
        animated={false}
        presets={[
          { id: 'lateral', label: 'Lateral Sinus View', position: [5.4, 2.2, 5.2], target: [0, 0.2, 0] },
          { id: 'zygoma', label: 'Zygomatic Path', position: [4.2, 3.2, 6.2], target: [0.4, 0.6, 0] },
          { id: 'crest', label: 'Alveolar Crest', position: [0.2, -1.8, 6.5], target: [0, 0, 0] },
        ]}
        legendItems={[
          { color: '#E9DEC8', label: 'Residual Alveolar Ridge & Zygoma' },
          { color: '#F4A2A8', label: 'Elevated Schneiderian Sinus Membrane' },
          { color: '#FEF3C7', label: 'Sub-Membrane Bone Graft' },
          { color: '#94A3B8', label: 'Implant / Cupped Osteotome / Zygomatic Fixture' },
          { color: '#22C55E', label: 'Resorbable Perforation Patch' },
        ]}
        statusReadout={
          <div>
            <div className="font-semibold text-[#1B3A8C] dark:text-[#DFB860]">
              {sinusMode === 'indirect' && 'Indirect Sinus Lift (Osteotome): Few mm vertical gain + simultaneous implant'}
              {sinusMode === 'open' && `Open Lateral Window Sinus Lift · Residual Bone: ${residualBoneMm} mm (${residualBoneMm >= 4 ? 'Simultaneous possible' : 'Heal 3–6 mo first'})`}
              {sinusMode === 'zygomatic' && 'Zygomatic Implant (35–55 mm): Traverses sinus → engages zygoma body (+ 4 anterior implants)'}
              {sinusMode === 'extraoral' && 'Extraoral Titanium Implants: Anchoring prosthetic ear, eye, or nose'}
            </div>
          </div>
        }
        fallbackDescription="3D posterior maxilla and zygoma assembly demonstrating indirect osteotome sinus elevation, lateral window sinus grafting with perforation patch, 35-55 mm zygomatic implants, and extraoral fixtures."
        onBuildScene={({ scene, requestRender }) => {
          const root = new THREE.Group();
          scene.add(root);
          root.add(createContactShadow(4.5, 0.24));

          const boneMat = new THREE.MeshStandardMaterial({ map: createTrabecularBoneTexture(), roughness: 0.72 });

          // Residual maxillary crest + Zygoma body
          const crest = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.55, 2.2), boneMat);
          crest.position.set(-0.2, -0.75, 0);
          root.add(crest);

          const zygomaBody = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.35, 1.6), boneMat);
          zygomaBody.position.set(1.9, 1.65, -0.35);
          root.add(zygomaBody);

          // Sinus translucent cavity
          const sinusBox = new THREE.Mesh(
            new THREE.BoxGeometry(3.2, 1.9, 1.9),
            new THREE.MeshPhysicalMaterial({
              color: 0x60a5fa,
              transparent: true,
              opacity: 0.2,
              depthWrite: false,
            })
          );
          sinusBox.position.set(-0.2, 0.48, 0);
          root.add(sinusBox);

          // Elevated Schneiderian Membrane dome
          const memMat = new THREE.MeshPhysicalMaterial({
            color: 0xf4a2a8,
            roughness: 0.35,
            transparent: true,
            opacity: 0.85,
          });
          const membrane = new THREE.Mesh(new THREE.SphereGeometry(1.15, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), memMat);
          membrane.scale.set(1.25, 0.65, 0.85);
          membrane.position.set(-0.2, -0.25, 0);
          root.add(membrane);

          // Sub-membrane Bone Graft mound
          const graftMound = new THREE.Mesh(
            new THREE.SphereGeometry(0.95, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2),
            new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 })
          );
          graftMound.scale.set(1.15, 0.55, 0.78);
          graftMound.position.set(-0.2, -0.45, 0);
          root.add(graftMound);

          // Resorbable Membrane Perforation Patch
          const patch = new THREE.Mesh(
            new THREE.CylinderGeometry(0.45, 0.45, 0.06, 20),
            new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.5 })
          );
          patch.position.set(-0.2, 0.48, 0);
          root.add(patch);

          // Standard Implant + Cupped Osteotome
          const tiMat = new THREE.MeshPhysicalMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 });
          const stdImplant = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 1.35, 20), tiMat);
          stdImplant.position.set(-0.2, -0.35, 0);
          root.add(stdImplant);

          // Zygomatic Long Implant (35–55 mm)
          const zygoGroup = new THREE.Group();
          const zygoImplant = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 3.4, 20), tiMat);
          zygoImplant.position.set(0.85, 0.55, -0.18);
          zygoImplant.rotation.z = -0.62;
          zygoGroup.add(zygoImplant);
          for (let i = -2; i <= -1; i++) {
            const antImp = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 1.1, 16), tiMat);
            antImp.position.set(i * 0.65 - 0.1, -0.65, 0.45);
            zygoGroup.add(antImp);
          }
          root.add(zygoGroup);

          // Extraoral Implant Bar (anchoring prosthetic ear/nose/eye)
          const extraGroup = new THREE.Group();
          const skullPlate = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.0, 0.45), boneMat);
          skullPlate.position.set(0, 0.25, -0.5);
          extraGroup.add(skullPlate);
          const f1 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.8, 16), tiMat);
          f1.rotation.x = Math.PI / 2;
          f1.position.set(-0.6, 0.4, 0);
          extraGroup.add(f1);
          const f2 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.8, 16), tiMat);
          f2.rotation.x = Math.PI / 2;
          f2.position.set(0.6, 0.4, 0);
          extraGroup.add(f2);
          const bar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.08, 1.4, 14),
            new THREE.MeshPhysicalMaterial({ color: 0xc9a24b, metalness: 0.9, roughness: 0.2 })
          );
          bar.rotation.z = Math.PI / 2;
          bar.position.set(0, 0.4, 0.42);
          extraGroup.add(bar);
          root.add(extraGroup);

          const syncVisuals = () => {
            const st = sinRef.current;
            const isExtra = st.sinusMode === 'extraoral';
            crest.visible = !isExtra;
            sinusBox.visible = !isExtra;
            zygomaBody.visible = st.sinusMode === 'zygomatic';
            membrane.visible = st.sinusMode === 'indirect' || st.sinusMode === 'open';
            graftMound.visible = st.sinusMode === 'indirect' || st.sinusMode === 'open';
            patch.visible = st.sinusMode === 'open' && st.perforationPatch;

            stdImplant.visible =
              st.sinusMode === 'indirect' || (st.sinusMode === 'open' && st.residualBoneMm >= 4);
            zygoGroup.visible = st.sinusMode === 'zygomatic';
            extraGroup.visible = isExtra;

            if (st.sinusMode === 'indirect') {
              membrane.position.y = -0.4;
              membrane.scale.set(0.65, 0.5, 0.65);
              graftMound.scale.set(0.55, 0.35, 0.55);
            } else {
              membrane.position.y = -0.15;
              membrane.scale.set(1.25, 0.72, 0.85);
              graftMound.scale.set(1.15, 0.58, 0.78);
            }
            requestRender();
          };

          sinSyncRef.current = syncVisuals;
          syncVisuals();

          return {
            onDispose: () => {
              sinSyncRef.current = null;
            },
          };
        }}
        renderControls={() => (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'indirect', label: 'Indirect Osteotome Lift' },
                { id: 'open', label: 'Open Lateral Window Lift' },
                { id: 'zygomatic', label: 'Zygomatic Implant (35–55 mm)' },
                { id: 'extraoral', label: 'Extraoral Craniofacial Implants' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSinusMode(m.id as SinusMode)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                    sinusMode === m.id
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                      : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {sinusMode === 'open' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#E6E8EC] dark:border-[#1B3166]">
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>Residual Crest Bone Height</span>
                    <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#DFB860]">
                      {residualBoneMm} mm
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={6}
                    step={1}
                    value={residualBoneMm}
                    onChange={(e) => setResidualBoneMm(Number(e.target.value))}
                    className="pd-slider w-full"
                    aria-label="Residual alveolar crest bone height in mm"
                  />
                  <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] mt-1">
                    {residualBoneMm >= 4
                      ? '4–5 mm available: simultaneous implant placement possible'
                      : '< 4 mm: allow graft to heal 3–6 months before stage 1 implant placement'}
                  </div>
                </div>
                <div className="flex items-center">
                  <button
                    type="button"
                    onClick={() => setPerforationPatch((p) => !p)}
                    className={`w-full py-2 px-3 text-xs font-semibold rounded-md cursor-pointer ${
                      perforationPatch
                        ? 'bg-emerald-700 text-white'
                        : 'bg-[#FAF8F3] dark:bg-[#081536] border border-[#D4D8E2] dark:border-[#243E7E]'
                    }`}
                  >
                    {perforationPatch
                      ? 'Membrane Perforation Patched (Redundancy + Resorbable Membrane)'
                      : 'Simulate Sinus Membrane Perforation Patch'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      />
        </section>
      )}

      {(section === 'all' || section === '2d') && (
        <section aria-label="Interactive 2D Labs" className="space-y-6">
          <div className="flex items-baseline justify-between gap-4 border-b border-[#D4D8E2] dark:border-[#1E3368] pb-2">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#0B1F4D] dark:text-white">
              02. Interactive 2D Visualizers, Timelines & Clinical Decision Labs
            </h2>
            <span className="text-xs text-[#475569] dark:text-[#94A3B8] font-mono-tabular">
              3 Interactive 2D Modules
            </span>
          </div>
          {/* 2D SANDBOX 1: Alveolar Ridge Distraction Osteogenesis */}
      <div className="rounded-xl border border-[#D4D8E2] dark:border-[#1E3368] bg-white dark:bg-[#0B1B42] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-[#1B3A8C] dark:text-[#DFB860]">
              2D Interactive Sandbox 01 · Distraction Osteogenesis & Histiogenesis
            </div>
            <h3 className="font-display text-lg font-bold text-[#0B1F4D] dark:text-white">
              Alveolar Ridge Distraction Timeline Scrubber
            </h3>
          </div>
          <span className="font-mono-tabular text-xs font-bold text-[#1B3A8C] dark:text-[#DFB860]">
            Day {distractDay} ·{' '}
            {distractDay <= 6
              ? 'Latency Phase (5–7 days)'
              : distractDay <= 18
                ? `Activation (~1 mm/day · +${distractDay - 6} mm gain)`
                : 'Consolidation Phase (3–4 months regenerate healing)'}
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={120}
          step={1}
          value={distractDay}
          onChange={(e) => setDistractDay(Number(e.target.value))}
          className="pd-slider w-full"
          aria-label="Distraction osteogenesis timeline day"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] p-4">
            <svg viewBox="0 0 360 155" className="w-full h-36" role="img" aria-label="Alveolar distraction osteogenesis diagram">
              {/* Basal bone */}
              <rect x="40" y="95" width="280" height="45" rx="6" fill="#D4C2A1" stroke="#8C7355" strokeWidth="2" />
              {/* Regenerate bone */}
              {(() => {
                const lift = distractDay <= 6 ? 2 : Math.min(34, (distractDay - 6) * 2.8);
                return (
                  <>
                    <rect
                      x="95"
                      y={95 - lift}
                      width="170"
                      height={lift}
                      fill={distractDay > 18 ? '#E6D6B8' : '#FDE68A'}
                      stroke="#C9A24B"
                      strokeDasharray={distractDay > 18 ? 'none' : '4 2'}
                    />
                    {/* Transport segment */}
                    <rect x="95" y={62 - lift} width="170" height="33" rx="4" fill="#E9DEC8" stroke="#1B3A8C" strokeWidth="2" />
                    {/* Expanding mucosa / attached gingiva (Distraction Histiogenesis) */}
                    <path
                      d={`M 40 95 Q 80 ${55 - lift} 180 ${52 - lift} Q 280 ${55 - lift} 320 95`}
                      fill="none"
                      stroke="#E11D48"
                      strokeWidth="4"
                    />
                  </>
                );
              })()}
              <text x="16" y="150" className="fill-[#475569] dark:fill-[#94A3B8] text-[10px]">
                Simultaneous expansion of bone (regenerate) + mucosa/attached gingiva (distraction histiogenesis)
              </text>
            </svg>
          </div>

          <div className="space-y-2 text-xs text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
            <p><strong>1. Osteotomy & Appliance Fixation (Day 0):</strong> Osteotomy cut in alveolar ridge and distractor screwed directly into bone segments.</p>
            <p><strong>2. Latency (5–7 days):</strong> Initial soft callus formation before activation.</p>
            <p><strong>3. Activation (~1 mm/day):</strong> Gradual tension produces continuous bone formation and soft-tissue histiogenesis.</p>
            <p><strong>4. Consolidation (3–4 months):</strong> Regenerate matures, appliance is removed, and implants are usually placed at distractor removal.</p>
          </div>
        </div>
      </div>

      {/* 2D SANDBOX 2: GBR Barriers & Graft Materials */}
      <div className="rounded-xl border border-[#D4D8E2] dark:border-[#1E3368] bg-white dark:bg-[#0B1B42] p-5 space-y-4">
        <div>
          <div className="text-xs font-medium text-[#1B3A8C] dark:text-[#DFB860]">
            2D Interactive Sandbox 02 · Guided Bone Regeneration & Graft Sources
          </div>
          <h3 className="font-display text-lg font-bold text-[#0B1F4D] dark:text-white">
            Membrane Containment & Bone Graft / rhBMP-2 Matrix
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-2.5">
            <div className="text-xs font-bold">GBR Barrier Selection (Prevents Fibrous Soft-Tissue Ingrowth)</div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'eptfe', label: 'e-PTFE (Gore-Tex)' },
                { id: 'resorbable', label: 'Resorbable Membrane' },
                { id: 'timesh', label: 'CAD/CAM Titanium Mesh' },
              ].map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBarrierType(b.id as typeof barrierType)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer ${
                    barrierType === b.id
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                      : 'bg-white dark:bg-[#0B1B42] border border-[#D4D8E2] dark:border-[#243E7E]'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
              {barrierType === 'eptfe' && 'Expanded polytetrafluoroethylene (Gore-Tex): the most extensively tested non-resorbable barrier; requires secondary removal.'}
              {barrierType === 'resorbable' && 'Eliminates the necessity of a second surgical removal procedure while retarding fibrous connective tissue & epithelial ingrowth.'}
              {barrierType === 'timesh' && 'Thin, malleable titanium mesh maintains ideal graft shape and ridge contour; can be trimmed intraoperatively or fabricated pre-op via CAD/CAM or mounted casts.'}
            </p>
          </div>

          <div className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-2.5">
            <div className="text-xs font-bold">Graft Material / Biologic Source</div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'autogenous', label: 'Autogenous' },
                { id: 'allograft', label: 'Allograft' },
                { id: 'xenograft', label: 'Xenograft (Bovine)' },
                { id: 'bmp', label: 'rhBMP-2' },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGraftSource(g.id as typeof graftSource)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer ${
                    graftSource === g.id
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                      : 'bg-white dark:bg-[#0B1B42] border border-[#D4D8E2] dark:border-[#243E7E]'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
              {graftSource === 'autogenous' && 'Intraoral: Maxillary tuberosity (cancellous), Mandibular ramus (cortical), Symphysis (best intraoral cortical+cancellous). Extraoral: Anterior iliac crest (most common), tibia, fibula, calvarium.'}
              {graftSource === 'allograft' && 'Cadaveric sterilized bone: osteoinduction destroyed by sterilization, acts as osteoconductive scaffold; avoids second surgical site, but significant post-grafting resorption occurs.'}
              {graftSource === 'xenograft' && 'Inorganic bovine bone from another species; similar advantages/disadvantages to allografts including postgrafting resorption.'}
              {graftSource === 'bmp' && 'Recombinant human BMP-2 (TGF-β family) on absorbable collagen sponge induces multipotent cells to form bone without donor surgery; disadvantages: significant post-op edema and high cost.'}
            </p>
          </div>
        </div>
      </div>

      {/* 2D SANDBOX 3: CBCT Virtual Planning & Navigation */}
      <div className="rounded-xl border border-[#D4D8E2] dark:border-[#1E3368] bg-white dark:bg-[#0B1B42] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-[#1B3A8C] dark:text-[#DFB860]">
              2D Interactive Sandbox 03 · Digital Implant Workflow
            </div>
            <h3 className="font-display text-lg font-bold text-[#0B1F4D] dark:text-white">
              CBCT Cross-Sectional Alignment & Static Guide vs. Dynamic Navigation
            </h3>
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setNavMode('static')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                navMode === 'static'
                  ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                  : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
              }`}
            >
              Static Resin Surgical Guide
            </button>
            <button
              type="button"
              onClick={() => setNavMode('dynamic')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                navMode === 'dynamic'
                  ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                  : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
              }`}
            >
              Dynamic Surgical Navigation
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span>Planned Implant Angulation (Relative to IAN)</span>
              <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#DFB860]">
                {implantAngle}° {Math.abs(implantAngle) > 12 ? '(Cortical / Nerve Warning)' : '(Optimal Axis)'}
              </span>
            </div>
            <input
              type="range"
              min={-25}
              max={25}
              step={1}
              value={implantAngle}
              onChange={(e) => setImplantAngle(Number(e.target.value))}
              className="pd-slider w-full"
              aria-label="Implant angulation in degrees"
            />
            <p className="mt-2 text-xs text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
              {navMode === 'static'
                ? '3D CBCT + virtual prosthetic plan → rapid prototyping (laser-polymerized resin) surgical guide with metal guide cylinders matching drill diameter; dictates exact position, angulation, depth & indexing for immediate provisional.'
                : 'Dynamic surgical navigation tracks intraoral osteotomy in real time on CBCT; evolving technology with current challenges around bulky handpieces and reproducible calibration.'}
            </p>
          </div>

          <div className="rounded-lg border border-[#1E3368] bg-[#060E24] p-3">
            <svg viewBox="0 0 260 150" className="w-full h-36" role="img" aria-label="CBCT cross section implant planning">
              {/* Mandibular cross-section */}
              <path
                d="M 90 35 Q 130 28 165 40 Q 182 85 162 128 Q 130 142 96 128 Q 78 85 90 35 Z"
                fill="#334155"
                stroke="#CBD5E1"
                strokeWidth="2.5"
              />
              {/* Inferior Alveolar Nerve Canal */}
              <circle cx="130" cy="112" r="9" fill="#FACC15" fillOpacity="0.85" />
              <text x="145" y="116" fill="#FDE047" fontSize="9">IAN Canal</text>
              {/* Implant trajectory */}
              <g transform={`translate(130, 34) rotate(${implantAngle})`}>
                <rect x="-8" y="0" width="16" height="60" rx="2" fill={Math.abs(implantAngle) > 12 ? '#EF4444' : '#38BDF8'} />
                {navMode === 'static' && (
                  <rect x="-24" y="-14" width="48" height="10" rx="3" fill="#C9A24B" fillOpacity="0.85" />
                )}
              </g>
            </svg>
          </div>
        </div>
      </div>
        </section>
      )}
    </div>
  );
};
