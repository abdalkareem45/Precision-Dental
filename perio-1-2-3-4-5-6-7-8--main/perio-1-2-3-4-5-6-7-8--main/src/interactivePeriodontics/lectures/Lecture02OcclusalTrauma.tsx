import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeStage } from '../components/three/ThreeStage';
import {
  buildAlveolarBoneBlock,
  buildMolarTooth,
  buildSingleRootedTooth,
  createPeriodontalMaterials,
} from '../components/three/dentalAnatomy';
import {
  RangeSlider,
  Sandbox2DCard,
  SegmentedControl,
} from '../components/ui/SandboxShell';

interface LectureProps {
  isDark: boolean;
}

export const Lecture02OcclusalTrauma: React.FC<LectureProps> = ({ isDark }) => {
  // 3D Sandbox 1: Tooth Fulcrum & Pressure/Tension
  const [toothType, setToothType] = useState<'single' | 'molar'>('molar');
  const [forceN, setForceN] = useState<number>(18);
  const [forceMode, setForceMode] = useState<'axial' | 'lateral' | 'jiggling'>('lateral');
  const [boneSupport, setBoneSupport] = useState<'normal' | 'reduced'>('normal');

  // 3D Sandbox 2: Missing 1st Molar Cascade
  const [cascadeStage, setCascadeStage] = useState<number>(4);
  const [molarReplaced, setMolarReplaced] = useState<boolean>(false);

  // 2D Sandbox 1: Tissue Response Stage I-III
  const [responseStage, setResponseStage] = useState<'injury' | 'repair' | 'remodeling' | 'hypofunction'>('injury');

  // 2D Sandbox 2: Glickman vs Waerhaug
  const [theoryMode, setTheoryMode] = useState<'glickman' | 'waerhaug' | 'studies'>('glickman');

  // 2D Sandbox 3: Primary vs Secondary Scenarios A/B/C
  const [scenario, setScenario] = useState<'caseA' | 'caseB' | 'caseC'>('caseA');

  // 2D Sandbox 4: Radiographic & Clinical Sign Finder
  const [selectedSign, setSelectedSign] = useState<'pdl' | 'lamina' | 'angular' | 'mobility'>('pdl');

  const s1Refs = useRef<{
    singleRoot?: THREE.Group;
    molarRoot?: THREE.Group;
    boneBlock?: THREE.Group;
    fulcrumSphere?: THREE.Mesh;
    pressureZoneA?: THREE.Mesh;
    pressureZoneB?: THREE.Mesh;
    tensionZoneA?: THREE.Mesh;
    tensionZoneB?: THREE.Mesh;
    forceArrow?: THREE.Group;
    buttressLip?: THREE.Mesh;
  }>({});

  const s2Refs = useRef<{
    molar2?: THREE.Group;
    molar3?: THREE.Group;
    premolar2?: THREE.Group;
    lowerIncisor?: THREE.Group;
    upperIncisor?: THREE.Group;
    bridgeProsthesis?: THREE.Group;
  }>({});

  const fulcrumLabel =
    toothType === 'single'
      ? 'Junction of middle & apical 1/3 of root'
      : 'Middle of interradicular bone (furcation most susceptible!)';

  const tfoClassification =
    boneSupport === 'normal'
      ? forceN > 5
        ? 'Primary TFO (Altered force on normal periodontium — NO pocket formation)'
        : 'Physiologic Occlusion (<=5 N)'
      : 'Secondary TFO (Reduced attachment makes normal/moderate forces traumatic)';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* 3D SANDBOX 1 */}
        <ThreeStage
          title="3D Tooth Fulcrum & PDL Pressure/Tension Biomechanics"
          subtitle="Compare Single-Root vs. Molar furcation fulcrums, force vectors, and bone height"
          badgeText="3D Sandbox 2A"
          isDark={isDark}
          defaultCameraPos={[4.6, 2.8, 5.4]}
          defaultTarget={[0, -0.2, 0]}
          legend={[
            { label: 'Fulcrum Axis', color: '#C9A24B' },
            { label: 'Compression / Hyalinization', color: '#e11d48' },
            { label: 'Tension / Apposition', color: '#2563eb' },
          ]}
          accessibleSummary="3D biomechanical model comparing single-rooted and molar rotation fulcrums, opposing pressure and tension PDL zones, peripheral buttressing bone lipping, and primary versus secondary occlusal trauma."
          onSetup={({ scene }) => {
            const { materials, disposeTextures } = createPeriodontalMaterials();

            const singleRoot = buildSingleRootedTooth(materials, 1.0);
            scene.add(singleRoot);

            const molarRoot = buildMolarTooth(materials, 0.95);
            scene.add(molarRoot);

            const boneBlock = buildAlveolarBoneBlock(materials, 3.0, 2.0, 1.8);
            boneBlock.position.set(0, -1.05, 0);
            scene.add(boneBlock);

            // Fulcrum marker sphere
            const fulcrumSphere = new THREE.Mesh(
              new THREE.SphereGeometry(0.14, 16, 16),
              new THREE.MeshStandardMaterial({ color: 0xc9a24b, emissive: 0x5c420c, roughness: 0.25 })
            );
            scene.add(fulcrumSphere);

            // Pressure & Tension opposing zones (coronal vs apical opposite walls)
            const pMat = new THREE.MeshStandardMaterial({
              color: 0xe11d48,
              transparent: true,
              opacity: 0.72,
            });
            const tMat = new THREE.MeshStandardMaterial({
              color: 0x2563eb,
              transparent: true,
              opacity: 0.72,
            });
            const zGeo = new THREE.SphereGeometry(0.24, 14, 14);
            const pressureZoneA = new THREE.Mesh(zGeo, pMat);
            const pressureZoneB = new THREE.Mesh(zGeo, pMat);
            const tensionZoneA = new THREE.Mesh(zGeo, tMat);
            const tensionZoneB = new THREE.Mesh(zGeo, tMat);
            scene.add(pressureZoneA, pressureZoneB, tensionZoneA, tensionZoneB);

            // Force Vector Arrow
            const forceArrow = new THREE.Group();
            const shaft = new THREE.Mesh(
              new THREE.CylinderGeometry(0.055, 0.055, 0.9, 12),
              new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.3 })
            );
            shaft.position.y = 0.45;
            const head = new THREE.Mesh(
              new THREE.ConeGeometry(0.14, 0.32, 14),
              new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.3 })
            );
            head.position.y = 0;
            head.rotation.x = Math.PI;
            forceArrow.add(shaft, head);
            scene.add(forceArrow);

            // Peripheral Buttressing Bone Shelf ("Lipping")
            const buttressLip = new THREE.Mesh(
              new THREE.TorusGeometry(0.75, 0.14, 10, 24),
              materials.corticalBone
            );
            buttressLip.rotation.x = Math.PI / 2;
            buttressLip.position.y = -0.1;
            scene.add(buttressLip);

            s1Refs.current = {
              singleRoot,
              molarRoot,
              boneBlock,
              fulcrumSphere,
              pressureZoneA,
              pressureZoneB,
              tensionZoneA,
              tensionZoneB,
              forceArrow,
              buttressLip,
            };

            return () => {
              disposeTextures();
            };
          }}
          onUpdate={() => {
            const r = s1Refs.current;
            if (!r.singleRoot || !r.molarRoot || !r.boneBlock || !r.fulcrumSphere || !r.forceArrow) return;

            r.singleRoot.visible = toothType === 'single';
            r.molarRoot.visible = toothType === 'molar';

            // Adjust bone height for Primary vs Secondary TFO
            if (boneSupport === 'normal') {
              r.boneBlock.scale.set(1, 1, 1);
              r.boneBlock.position.y = -1.05;
            } else {
              r.boneBlock.scale.set(1, 0.62, 1);
              r.boneBlock.position.y = -1.42;
            }

            // Fulcrum placement
            const fulcrumY =
              toothType === 'single'
                ? boneSupport === 'normal'
                  ? -1.15
                  : -1.45
                : boneSupport === 'normal'
                  ? -0.58
                  : -0.92;
            r.fulcrumSphere.position.set(0, fulcrumY, 0.48);

            // Micro-tilt proportional to force & vector
            const magFactor = Math.min(1, forceN / 30);
            const tiltRad =
              forceMode === 'axial' ? 0 : (forceMode === 'jiggling' ? 0.14 : 0.18) * magFactor;

            r.singleRoot.rotation.z = -tiltRad;
            r.molarRoot.rotation.z = -tiltRad;

            // Force arrow orientation
            if (forceMode === 'axial') {
              r.forceArrow.position.set(0, 1.45, 0);
              r.forceArrow.rotation.z = 0;
            } else {
              r.forceArrow.position.set(-0.95, 1.05, 0);
              r.forceArrow.rotation.z = Math.PI * 0.42;
            }
            const arrowScale = 0.6 + magFactor * 0.6;
            r.forceArrow.scale.setScalar(arrowScale);

            const showZones = forceN > 5 && forceMode !== 'axial';
            if (r.pressureZoneA && r.pressureZoneB && r.tensionZoneA && r.tensionZoneB) {
              r.pressureZoneA.visible = showZones;
              r.pressureZoneB.visible = showZones;
              r.tensionZoneA.visible = showZones;
              r.tensionZoneB.visible = showZones;
              // Coronal right pressure + Apical left pressure
              r.pressureZoneA.position.set(0.45, fulcrumY + 0.45, 0.25);
              r.pressureZoneB.position.set(-0.42, fulcrumY - 0.45, 0.25);
              // Coronal left tension + Apical right tension
              r.tensionZoneA.position.set(-0.45, fulcrumY + 0.45, 0.25);
              r.tensionZoneB.position.set(0.42, fulcrumY - 0.45, 0.25);
            }

            if (r.buttressLip) {
              r.buttressLip.visible = forceN >= 15 && boneSupport === 'normal';
            }
          }}
          controls={
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <SegmentedControl
                  label="Tooth Anatomy"
                  value={toothType}
                  onChange={setToothType}
                  options={[
                    { id: 'single', label: 'Single-Rooted' },
                    { id: 'molar', label: 'Multi-Rooted Molar' },
                  ]}
                />
                <SegmentedControl
                  label="Periodontal Support"
                  value={boneSupport}
                  onChange={setBoneSupport}
                  options={[
                    { id: 'normal', label: 'Normal Bone (Primary)' },
                    { id: 'reduced', label: 'Reduced Bone (Secondary)' },
                  ]}
                />
              </div>
              <SegmentedControl
                label="Force Direction / Pattern"
                value={forceMode}
                onChange={setForceMode}
                options={[
                  { id: 'axial', label: 'Axial (Well Tolerated)' },
                  { id: 'lateral', label: 'Lateral / Torque (Injurious)' },
                  { id: 'jiggling', label: 'Jiggling (Widens PDL)' },
                ]}
              />
              <RangeSlider
                id="l2-force-n"
                label="Occlusal Force Magnitude"
                value={forceN}
                min={2}
                max={30}
                step={1}
                unit="N"
                onChange={setForceN}
              />
              <div className="text-xs rounded-xl px-3 py-2 bg-white dark:bg-[#0B1F4D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3] space-y-0.5">
                <div>
                  <strong className="text-[#1B3A8C] dark:text-[#C9A24B]">Fulcrum:</strong> {fulcrumLabel}
                </div>
                <div>
                  <strong className="text-[#1B3A8C] dark:text-[#C9A24B]">State:</strong> {tfoClassification}
                </div>
              </div>
            </div>
          }
        />

        {/* 3D SANDBOX 2 */}
        <ThreeStage
          title="3D Missing First Molar Collapse & Pathologic Migration"
          subtitle="Scrub the 6-step collapse cascade and toggle prosthetic 1st molar replacement"
          badgeText="3D Sandbox 2B"
          isDark={isDark}
          defaultCameraPos={[0.4, 2.8, 7.6]}
          defaultTarget={[0, 0.2, 0]}
          legend={[
            { label: 'Natural Dentition', color: '#f7f3e8' },
            { label: 'Missing 1st Molar Pontic', color: '#C9A24B' },
          ]}
          accessibleSummary="3D occlusal arch segment illustrating the six-step pathologic migration cascade following unreplaced loss of a mandibular first molar, from mesial molar tipping to maxillary incisor flaring and diastema."
          onSetup={({ scene }) => {
            const { materials, disposeTextures } = createPeriodontalMaterials();

            // Lower alveolar ridge base
            const ridge = new THREE.Mesh(
              new THREE.BoxGeometry(7.2, 1.1, 1.8),
              materials.gingiva
            );
            ridge.position.set(0, -1.1, 0);
            scene.add(ridge);

            // Second & Third Molars (Right side of gap)
            const molar2 = buildMolarTooth(materials, 0.72);
            molar2.position.set(1.65, -0.1, 0);
            scene.add(molar2);

            const molar3 = buildMolarTooth(materials, 0.65);
            molar3.position.set(2.85, -0.1, 0);
            scene.add(molar3);

            // Second Premolar (Left of gap)
            const premolar2 = buildSingleRootedTooth(materials, 0.72);
            premolar2.position.set(-0.95, -0.1, 0);
            scene.add(premolar2);

            // Mandibular Incisor
            const lowerIncisor = buildSingleRootedTooth(materials, 0.66);
            lowerIncisor.position.set(-2.15, -0.1, 0);
            scene.add(lowerIncisor);

            // Opposing Maxillary Incisor
            const upperIncisor = buildSingleRootedTooth(materials, 0.74);
            upperIncisor.rotation.z = Math.PI;
            upperIncisor.position.set(-2.3, 2.35, 0.25);
            scene.add(upperIncisor);

            // Optional 1st Molar Bridge/Implant Crown in Gold-Blue accent
            const bridgeProsthesis = new THREE.Group();
            const ponticMat = new THREE.MeshPhysicalMaterial({
              color: 0xf9f5eb,
              roughness: 0.2,
              clearcoat: 0.5,
            });
            const pontic = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.9, 0.9), ponticMat);
            pontic.position.set(0.35, 0.4, 0);
            const band = new THREE.Mesh(
              new THREE.BoxGeometry(1.18, 0.12, 0.94),
              new THREE.MeshStandardMaterial({ color: 0xc9a24b, metalness: 0.75, roughness: 0.25 })
            );
            band.position.set(0.35, -0.05, 0);
            bridgeProsthesis.add(pontic, band);
            scene.add(bridgeProsthesis);

            s2Refs.current = {
              molar2,
              molar3,
              premolar2,
              lowerIncisor,
              upperIncisor,
              bridgeProsthesis,
            };

            return () => {
              disposeTextures();
            };
          }}
          onUpdate={() => {
            const r = s2Refs.current;
            if (!r.molar2 || !r.molar3 || !r.premolar2 || !r.lowerIncisor || !r.upperIncisor || !r.bridgeProsthesis) return;

            r.bridgeProsthesis.visible = molarReplaced;
            const t = molarReplaced ? 0 : cascadeStage / 6;

            // 1. 2nd & 3rd molars tilt mesially (-x / +z rotation)
            r.molar2.rotation.z = 0.42 * t;
            r.molar2.position.x = 1.65 - 0.35 * t;
            r.molar3.rotation.z = 0.36 * t;
            r.molar3.position.x = 2.85 - 0.3 * t;

            // 2. Premolar drifts distally; mandibular incisor tilts lingually
            r.premolar2.position.x = -0.95 + 0.32 * t;
            r.premolar2.rotation.z = -0.18 * t;
            r.lowerIncisor.rotation.x = -0.22 * t;

            // 4-6. Maxillary incisor flares labially (+z), extrudes (-y), widens diastema (-x)
            r.upperIncisor.position.z = 0.25 + 0.55 * t;
            r.upperIncisor.position.y = 2.35 - 0.38 * t;
            r.upperIncisor.position.x = -2.3 - 0.32 * t;
            r.upperIncisor.rotation.x = 0.32 * t;
          }}
          controls={
            <div className="space-y-3">
              <RangeSlider
                id="l2-cascade-step"
                label="Collapse Cascade Stage"
                value={cascadeStage}
                min={0}
                max={6}
                step={1}
                unit="/ 6"
                onChange={setCascadeStage}
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
                  {molarReplaced
                    ? '1st Molar Restored: Vertical dimension preserved; mesial tipping & anterior flaring arrested.'
                    : [
                        'Baseline: 1st molar recently extracted.',
                        'Step 1: 2nd & 3rd molars tilt mesially → ↓ vertical dimension.',
                        'Step 2: Premolars drift distally; lower incisors tilt lingually.',
                        'Step 3: Posterior loss deepens anterior overbite.',
                        'Step 4: Lower incisors strike maxillary palatal incline → labial flaring.',
                        'Step 5: Unopposed maxillary incisors extrude.',
                        'Step 6: Interdental anterior diastemata develop.',
                      ][cascadeStage]}
                </span>
                <button
                  type="button"
                  onClick={() => setMolarReplaced((v) => !v)}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#1B3A8C] text-[#FAF8F3] border border-[#C9A24B] cursor-pointer"
                >
                  {molarReplaced ? 'Remove Prosthesis (Show Collapse)' : 'Replace Missing 1st Molar'}
                </button>
              </div>
            </div>
          }
        />
      </div>

      {/* 4 Interactive 2D Sandboxes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 2D SANDBOX 1 */}
        <Sandbox2DCard
          indexLabel="2.1"
          title="Stage I–III Tissue Response & Hypofunction Matrix"
          subtitle="Inspect vascular timelines, undermining resorption, buttressing bone, and disuse atrophy"
        >
          <SegmentedControl
            label="Tissue Response Stage"
            value={responseStage}
            onChange={setResponseStage}
            options={[
              { id: 'injury', label: 'Stage I: Injury' },
              { id: 'repair', label: 'Stage II: Repair' },
              { id: 'remodeling', label: 'Stage III: Remodeling' },
              { id: 'hypofunction', label: 'Hypofunction' },
            ]}
          />
          <div className="rounded-xl p-4 bg-[#FAF8F3] dark:bg-[#09183D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs space-y-2 text-[#0B1F4D] dark:text-[#FAF8F3]">
            {responseStage === 'injury' && (
              <>
                <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Stage I — Injury & Vascular Collapse</div>
                <p>Slight excess pressure induces resorption & PDL widening; excessive pressure causes hyalinization & necrosis: <strong>30 min</strong> stasis → <strong>2–3h</strong> RBC packing & fragmentation → <strong>1–7 days</strong> blood vessel wall disintegration → <strong>undermining resorption</strong> from marrow spaces.</p>
              </>
            )}
            {responseStage === 'repair' && (
              <>
                <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Stage II — Repair & Buttressing Bone</div>
                <p>Damaged tissues regenerate via macrophages/fibroblasts. Compensatory <strong>Buttressing Bone Formation</strong> thickens bone <em>centrally</em> (endosteal trabeculae) and <em>peripherally</em> on facial/lingual plates, producing palpable shelf-like <strong>lipping</strong>.</p>
              </>
            )}
            {responseStage === 'remodeling' && (
              <>
                <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Stage III — Adaptive Remodeling</div>
                <p>PDL assumes a widened, funnel-shaped crestal profile with angular bone defects <strong>without periodontal pockets</strong> and increased tooth mobility, stabilizing until forces escalate again.</p>
              </>
            )}
            {responseStage === 'hypofunction' && (
              <>
                <div className="font-bold text-amber-700 dark:text-[#C9A24B]">Hypofunction (Insufficient Occlusal Force)</div>
                <p>Results in PDL thinning, disuse fiber atrophy, alveolar bone osteoporosis, and reduced alveolar bone height.</p>
              </>
            )}
          </div>
        </Sandbox2DCard>

        {/* 2D SANDBOX 2 */}
        <Sandbox2DCard
          indexLabel="2.2"
          title="Glickman vs. Waerhaug Plaque-TFO Debate"
          subtitle="Compare Zone of Codestruction, Waerhaug Plaque-Front geometry & Eastman/Gothenburg animal trials"
        >
          <SegmentedControl
            label="Pathway Model"
            value={theoryMode}
            onChange={setTheoryMode}
            options={[
              { id: 'glickman', label: 'Glickman (1965/67)' },
              { id: 'waerhaug', label: 'Waerhaug Refutation' },
              { id: 'studies', label: 'Animal Studies' },
            ]}
          />
          <div className="rounded-xl p-4 bg-[#FAF8F3] dark:bg-[#09183D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs space-y-2 text-[#0B1F4D] dark:text-[#FAF8F3]">
            {theoryMode === 'glickman' && (
              <>
                <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Zone of Irritation vs. Zone of Codestruction</div>
                <p><strong>Zone of Irritation:</strong> Marginal & interdental gingiva (plaque alone). <strong>Zone of Codestruction:</strong> PDL, cementum, alveolar bone bounded coronally by transseptal fibers. Glickman proposed TFO alters the inflammatory pathway directly into the PDL, yielding angular bone loss and intrabony pockets.</p>
              </>
            )}
            {theoryMode === 'waerhaug' && (
              <>
                <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Waerhaug’s Plaque-Front Concept</div>
                <p>Refuted Glickman’s co-destruction theory, demonstrating infrabony defects depend on: (1) subgingival plaque advancing apically ahead of the adjacent tooth’s pocket, and (2) wide alveolar bone thickness.</p>
              </>
            )}
            {theoryMode === 'studies' && (
              <>
                <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Eastman vs. Gothenburg Animal Models</div>
                <p><strong>Eastman (Rochester):</strong> Squirrel monkeys, 10 wks jiggling + mild/moderate inflammation → <em>no increased attachment loss</em>. <strong>Gothenburg (Sweden):</strong> Beagle dogs, 1 yr cap splints + ortho + severe inflammation → <em>increased periodontal destruction</em>.</p>
              </>
            )}
          </div>
        </Sandbox2DCard>

        {/* 2D SANDBOX 3 */}
        <Sandbox2DCard
          indexLabel="2.3"
          title="Primary vs. Secondary TFO Case Builder (Scenarios A/B/C)"
          subtitle="Evaluate clinical attachment, pocket formation, and occlusal therapy across 3 textbook scenarios"
        >
          <SegmentedControl
            label="Select Clinical Scenario"
            value={scenario}
            onChange={setScenario}
            options={[
              { id: 'caseA', label: 'A: Normal Bone + High Restoration' },
              { id: 'caseB', label: 'B: Reduced Bone, Healthy' },
              { id: 'caseC', label: 'C: Periodontitis + Reduced Bone' },
            ]}
          />
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-xl p-2.5 bg-[#FAF8F3] dark:bg-[#09183D] border border-[#E6E8EC] dark:border-[#1E3A7A]">
              <div className="text-[10px] uppercase text-[#0B1F4D]/60 dark:text-[#E6E8EC]/60">Classification</div>
              <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B] mt-0.5">
                {scenario === 'caseA' ? 'Primary TFO' : 'Secondary TFO'}
              </div>
            </div>
            <div className="rounded-xl p-2.5 bg-[#FAF8F3] dark:bg-[#09183D] border border-[#E6E8EC] dark:border-[#1E3A7A]">
              <div className="text-[10px] uppercase text-[#0B1F4D]/60 dark:text-[#E6E8EC]/60">New Pockets?</div>
              <div className="font-bold text-[#0B1F4D] dark:text-[#FAF8F3] mt-0.5">
                {scenario === 'caseC' ? 'Active Periodontitis' : 'No (Intact Fibers)'}
              </div>
            </div>
            <div className="rounded-xl p-2.5 bg-[#FAF8F3] dark:bg-[#09183D] border border-[#E6E8EC] dark:border-[#1E3A7A]">
              <div className="text-[10px] uppercase text-[#0B1F4D]/60 dark:text-[#E6E8EC]/60">Reversible?</div>
              <div className="font-bold text-emerald-700 dark:text-emerald-300 mt-0.5">
                {scenario === 'caseC' ? 'Needs Plaque + TFO Rx' : 'Yes'}
              </div>
            </div>
          </div>
          <p className="text-xs text-[#0B1F4D]/85 dark:text-[#E6E8EC]/85">
            {scenario === 'caseA'
              ? 'Primary TFO: Excessive occlusal force on healthy normal bone. Rx: Selective occlusal grinding / remove premature contact.'
              : scenario === 'caseB'
                ? 'Secondary TFO (Healthy reduced periodontium): Previously treated periodontitis with lost bone; normal chewing overwhelms reduced PDL. Rx: Splinting + occlusal adjustment.'
                : 'Secondary TFO with active periodontitis: Control marginal plaque inflammation FIRST alongside habit control / occlusal splint / splinting.'}
          </p>
        </Sandbox2DCard>

        {/* 2D SANDBOX 4 */}
        <Sandbox2DCard
          indexLabel="2.4"
          title="Radiographic & Clinical TFO Sign Inspector"
          subtitle="Tap findings to verify key diagnostic signs of occlusal trauma"
        >
          <SegmentedControl
            label="Diagnostic Finding"
            value={selectedSign}
            onChange={setSelectedSign}
            options={[
              { id: 'pdl', label: 'Widened PDL' },
              { id: 'lamina', label: 'Lamina Dura' },
              { id: 'angular', label: 'Vertical Defect' },
              { id: 'mobility', label: 'Fremitus & Mobility' },
            ]}
          />
          <div className="rounded-xl p-4 bg-[#FAF8F3] dark:bg-[#09183D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
            {selectedSign === 'pdl' &&
              'Radiographic funnel-shaped widening of the PDL space, especially at the marginal crestal 1/3 and furcations, accompanied by bone condensation or root resorption/hypercementosis.'}
            {selectedSign === 'lamina' &&
              'Thickening of the lamina dura along the lateral root aspect, periapical zone, and bifurcation, reflecting adaptive remodeling to sustained functional stress.'}
            {selectedSign === 'angular' &&
              'Vertical (angular) interdental septum bone loss or furcation radiolucency—must be differentiated from plaque-induced intrabony pockets via probing & BOP.'}
            {selectedSign === 'mobility' &&
              'Progressive mobility (increasing over visits) + Fremitus (palpable vibration during functional occlusion), along with wear facets/attrition, percussion sensitivity, and TMJ/muscle pain.'}
          </div>
        </Sandbox2DCard>
      </div>
    </div>
  );
};
