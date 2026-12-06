import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeStage } from '../components/three/ThreeStage';
import {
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

export const Lecture04SurgicalFlaps: React.FC<LectureProps> = ({ isDark }) => {
  // 3D Sandbox 1: Flap Thickness & Elevation
  const [flapThickness, setFlapThickness] = useState<'full' | 'partial'>('full');
  const [flapDesign, setFlapDesign] = useState<'scalloped' | 'envelope' | 'apf' | 'papilla'>('scalloped');
  const [elevationDeg, setElevationDeg] = useState<number>(45);

  // 3D Sandbox 2: Osseous Resective Contouring
  const [defectMorph, setDefectMorph] = useState<'crater' | '1wall' | '3wall' | 'reverse'>('crater');
  const [osseousAction, setOsseousAction] = useState<'untreated' | 'osteoplasty' | 'ostectomy'>('untreated');

  // 2D Sandbox 1: Submarginal vs Marginal 3mm KT Rule
  const [boneSoundingMm, setBoneSoundingMm] = useState<number>(6.0);
  const [totalKtMm, setTotalKtMm] = useState<number>(4.5);

  // 2D Sandbox 2: 6 Flap Techniques
  const [flapTech, setFlapTech] = useState<'kirkland' | 'mwf' | 'undisplaced' | 'apf' | 'distal' | 'ppf'>('mwf');

  // 2D Sandbox 3: Vertical Releasing Incision Rules
  const [vertTest, setVertTest] = useState<'line_angle' | 'bisect_papilla' | 'over_root' | 'palatal'>('line_angle');

  // 2D Sandbox 4: Incision Cross-Section
  const [incisionType, setIncisionType] = useState<'external' | 'internal1' | 'crevicular2' | 'interdental3'>('internal1');

  const s1Refs = useRef<{
    flapPivot?: THREE.Group;
    periosteumLayer?: THREE.Mesh;
    papillaBridge?: THREE.Mesh;
  }>({});

  const s2Refs = useRef<{
    buccalBoneLedge?: THREE.Mesh;
    craterDip?: THREE.Mesh;
    interproximalPeak?: THREE.Mesh;
    supportingWall?: THREE.Mesh;
  }>({});

  // Submarginal Rule Calculation
  const submarginalCutMin = +(boneSoundingMm * 0.5).toFixed(1);
  const submarginalCutMax = +(boneSoundingMm * 0.67).toFixed(1);
  const remainingKtAfterSubmarginal = +(totalKtMm - submarginalCutMin).toFixed(1);
  const requiresMarginal = remainingKtAfterSubmarginal < 3.0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* 3D SANDBOX 1: Full vs Partial Thickness & Elevation */}
        <ThreeStage
          title="3D Flap Elevation, Periosteum & Papilla Preservation"
          subtitle="Compare Full-Thickness (mucoperiosteal) vs. Partial-Thickness (split) elevation"
          badgeText="3D Sandbox 4A"
          isDark={isDark}
          defaultCameraPos={[4.2, 2.7, 5.2]}
          defaultTarget={[0, -0.1, 0]}
          legend={[
            { label: 'Gingival Flap', color: '#e58b94' },
            { label: 'Periosteum Layer', color: '#C9A24B' },
            { label: 'Alveolar Bone', color: '#ebdcb8' },
          ]}
          accessibleSummary="3D two-tooth periodontal segment showing full-thickness mucoperiosteal flap elevation exposing bare bone versus partial-thickness split dissection leaving periosteum attached, plus Apically Displaced and Papilla Preservation geometry."
          onSetup={({ scene }) => {
            const { materials, disposeTextures } = createPeriodontalMaterials();

            const t1 = buildSingleRootedTooth(materials, 0.85);
            t1.position.set(-0.7, 0.1, -0.2);
            const t2 = buildSingleRootedTooth(materials, 0.85);
            t2.position.set(0.7, 0.1, -0.2);
            scene.add(t1, t2);

            // Alveolar bone body
            const bone = new THREE.Mesh(
              new THREE.BoxGeometry(2.9, 1.5, 1.2),
              materials.cancellousBone
            );
            bone.position.set(0, -0.95, -0.15);
            scene.add(bone);

            // Periosteum layer (Gold translucent sheet remaining on bone in partial thickness)
            const periosteumLayer = new THREE.Mesh(
              new THREE.BoxGeometry(2.86, 1.38, 0.08),
              new THREE.MeshStandardMaterial({
                color: 0xc9a24b,
                roughness: 0.45,
                transparent: true,
                opacity: 0.85,
              })
            );
            periosteumLayer.position.set(0, -0.92, 0.49);
            scene.add(periosteumLayer);

            // Hinged Flap Pivot at apical base (y = -1.55)
            const flapPivot = new THREE.Group();
            flapPivot.position.set(0, -1.55, 0.56);

            const flapBody = new THREE.Mesh(
              new THREE.BoxGeometry(2.85, 1.48, 0.18),
              materials.gingiva
            );
            flapBody.position.set(0, 0.74, 0);
            flapPivot.add(flapBody);

            // Scalloped interdental papilla tip
            const papillaBridge = new THREE.Mesh(
              new THREE.ConeGeometry(0.24, 0.42, 4),
              materials.gingiva
            );
            papillaBridge.position.set(0, 1.62, 0);
            papillaBridge.rotation.y = Math.PI / 4;
            flapPivot.add(papillaBridge);

            scene.add(flapPivot);

            s1Refs.current = { flapPivot, periosteumLayer, papillaBridge };

            return () => {
              disposeTextures();
            };
          }}
          onUpdate={() => {
            const r = s1Refs.current;
            if (!r.flapPivot || !r.periosteumLayer || !r.papillaBridge) return;

            // Partial thickness leaves periosteum on bone; Full lifts periosteum with flap
            r.periosteumLayer.visible = flapThickness === 'partial';
            r.papillaBridge.visible = flapDesign !== 'envelope';

            const angleRad = (elevationDeg * Math.PI) / 180;
            r.flapPivot.rotation.x = angleRad;
            r.flapPivot.position.y = flapDesign === 'apf' ? -1.92 : -1.55;
          }}
          controls={
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <SegmentedControl
                  label="Flap Thickness"
                  value={flapThickness}
                  onChange={setFlapThickness}
                  options={[
                    { id: 'full', label: 'Full (Periosteal Elevator)' },
                    { id: 'partial', label: 'Partial (Split #15 Blade)' },
                  ]}
                />
                <SegmentedControl
                  label="Flap Design"
                  value={flapDesign}
                  onChange={setFlapDesign}
                  options={[
                    { id: 'scalloped', label: 'Scalloped' },
                    { id: 'envelope', label: 'Straight Envelope' },
                    { id: 'apf', label: 'Apically Displaced' },
                    { id: 'papilla', label: 'Papilla Preservation' },
                  ]}
                />
              </div>
              <RangeSlider
                id="l4-flap-elev"
                label="Flap Reflection Angle"
                value={elevationDeg}
                min={0}
                max={70}
                step={5}
                unit="°"
                onChange={setElevationDeg}
              />
              <div className="text-xs rounded-xl px-3 py-2 bg-white dark:bg-[#0B1F4D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3]">
                {flapThickness === 'full'
                  ? 'Full-thickness (mucoperiosteal) reflection uses blunt periosteal elevation to expose osseous defects cleanly.'
                  : 'Partial-thickness (split) dissection uses sharp #15 blade dissection, leaving periosteum on bone to anchor apically displaced flaps or protect thin buccal plates.'}
              </div>
            </div>
          }
        />

        {/* 3D SANDBOX 2: Osseous Surgery (Osteoplasty vs Ostectomy) */}
        <ThreeStage
          title="3D Osseous Defects: Osteoplasty vs. Ostectomy"
          subtitle="Inspect craters & reverse architecture, then restore Positive Osseous Architecture"
          badgeText="3D Sandbox 4B"
          isDark={isDark}
          defaultCameraPos={[4.4, 3.0, 5.2]}
          defaultTarget={[0, -0.2, 0]}
          legend={[
            { label: 'Tooth-Supporting Bone', color: '#ebdcb8' },
            { label: 'Non-Supporting Ledge', color: '#C9A24B' },
          ]}
          accessibleSummary="3D two-molar osseous segment demonstrating interproximal 2-wall crater, 1-wall defect, 3-wall defect, and reverse architecture, plus interactive Osteoplasty vs. Ostectomy recontouring."
          onSetup={({ scene }) => {
            const { materials, disposeTextures } = createPeriodontalMaterials();

            const m1 = buildMolarTooth(materials, 0.78);
            m1.position.set(-1.1, 0.15, 0);
            const m2 = buildMolarTooth(materials, 0.78);
            m2.position.set(1.1, 0.15, 0);
            scene.add(m1, m2);

            const baseBone = new THREE.Mesh(
              new THREE.BoxGeometry(3.8, 1.1, 1.5),
              materials.cancellousBone
            );
            baseBone.position.set(0, -1.25, 0);
            scene.add(baseBone);

            // Buccal Exostosis / Non-supporting Bone Ledge (Gold highlight for Osteoplasty)
            const buccalBoneLedge = new THREE.Mesh(
              new THREE.BoxGeometry(3.5, 0.45, 0.42),
              new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.48 })
            );
            buccalBoneLedge.position.set(0, -0.58, 0.85);
            scene.add(buccalBoneLedge);

            // Interproximal Crater / Supporting Walls
            const craterDip = new THREE.Mesh(
              new THREE.BoxGeometry(0.9, 0.42, 0.9),
              materials.corticalBone
            );
            craterDip.position.set(0, -0.55, 0);
            scene.add(craterDip);

            const interproximalPeak = new THREE.Mesh(
              new THREE.ConeGeometry(0.45, 0.55, 4),
              materials.cancellousBone
            );
            interproximalPeak.rotation.y = Math.PI / 4;
            interproximalPeak.position.set(0, -0.45, 0);
            scene.add(interproximalPeak);

            const supportingWall = new THREE.Mesh(
              new THREE.BoxGeometry(0.85, 0.55, 0.28),
              new THREE.MeshStandardMaterial({ color: 0xe11d48, transparent: true, opacity: 0.65 })
            );
            supportingWall.position.set(0, -0.42, 0.65);
            scene.add(supportingWall);

            s2Refs.current = {
              buccalBoneLedge,
              craterDip,
              interproximalPeak,
              supportingWall,
            };

            return () => {
              disposeTextures();
            };
          }}
          onUpdate={() => {
            const r = s2Refs.current;
            if (!r.buccalBoneLedge || !r.craterDip || !r.interproximalPeak || !r.supportingWall) return;

            const isOsteoplasty = osseousAction === 'osteoplasty' || osseousAction === 'ostectomy';
            const isOstectomy = osseousAction === 'ostectomy';

            // Non-supporting thick buccal shelf is flattened by osteoplasty
            r.buccalBoneLedge.visible = !isOsteoplasty;
            r.supportingWall.visible = defectMorph === 'crater' && !isOstectomy;
            r.craterDip.visible = defectMorph !== '1wall' && !isOstectomy;
            r.interproximalPeak.visible = isOstectomy || defectMorph === '3wall';
          }}
          controls={
            <div className="space-y-3">
              <SegmentedControl
                label="Defect Morphology"
                value={defectMorph}
                onChange={setDefectMorph}
                options={[
                  { id: 'crater', label: '2-Wall Crater (Most Common)' },
                  { id: '1wall', label: '1-Wall Defect' },
                  { id: '3wall', label: '3-Wall Defect' },
                  { id: 'reverse', label: 'Reverse Architecture' },
                ]}
              />
              <SegmentedControl
                label="Osseous Procedure"
                value={osseousAction}
                onChange={setOsseousAction}
                options={[
                  { id: 'untreated', label: 'Untreated Defect' },
                  { id: 'osteoplasty', label: 'Osteoplasty (Non-supporting)' },
                  { id: 'ostectomy', label: 'Ostectomy (Positive Arch.)' },
                ]}
              />
              <div className="text-xs rounded-xl px-3 py-2 bg-white dark:bg-[#0B1F4D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3]">
                {osseousAction === 'untreated' &&
                  '2-wall interproximal craters account for the majority of osseous defects; 3-wall defects favor regeneration while 1-wall & reverse defects often need recontouring.'}
                {osseousAction === 'osteoplasty' &&
                  'Osteoplasty removes non-supporting buccal/lingual ledges and tori without sacrificing periodontal attachment.'}
                {osseousAction === 'ostectomy' &&
                  'Ostectomy removes tooth-supporting bone to eliminate craters and restore Positive Architecture (interproximal crest coronal to radicular bone).'}
              </div>
            </div>
          }
        />
      </div>

      {/* 4 Interactive 2D Sandboxes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 2D SANDBOX 1 */}
        <Sandbox2DCard
          indexLabel="4.1"
          title="Submarginal Incision & >=3 mm Keratinized Tissue Planner"
          subtitle="Compute 1/2–2/3 probing depth cut and verify the mandatory 3 mm KT safety rule"
        >
          <RangeSlider
            id="l4-bone-sound"
            label="Transgingival Probing Depth (Bone Sounding)"
            value={boneSoundingMm}
            min={3}
            max={9}
            step={0.5}
            unit="mm"
            onChange={setBoneSoundingMm}
          />
          <RangeSlider
            id="l4-total-kt"
            label="Available Keratinized Gingiva (GM to MGJ)"
            value={totalKtMm}
            min={2}
            max={8}
            step={0.5}
            unit="mm"
            onChange={setTotalKtMm}
          />
          <div
            className={`rounded-xl p-3.5 border text-xs space-y-1 ${
              requiresMarginal
                ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-500 text-amber-950 dark:text-amber-100'
                : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-950 dark:text-emerald-100'
            }`}
          >
            <div className="font-bold">
              {requiresMarginal
                ? 'Switch to Marginal / Crestal Incision Required'
                : `Submarginal Incision Valid (${submarginalCutMin}–${submarginalCutMax} mm apical to GM)`}
            </div>
            <p>
              Target cut at 1/2–2/3 sounding ({submarginalCutMin}–{submarginalCutMax} mm) leaves{' '}
              <strong className="font-mono-num">{Math.max(0, remainingKtAfterSubmarginal)} mm</strong>{' '}
              of keratinized tissue. Because at least <strong>3.0 mm KT</strong> must remain coronal to the MGJ,{' '}
              {requiresMarginal ? 'submarginal excision is contraindicated here.' : 'scalloped submarginal thinning preserves adequate KT.'}
            </p>
          </div>
        </Sandbox2DCard>

        {/* 2D SANDBOX 2 */}
        <Sandbox2DCard
          indexLabel="4.2"
          title="6 Periodontal Flap Techniques Selector"
          subtitle="Compare indications, displacement direction, and aesthetic preservation across flap designs"
        >
          <SegmentedControl
            label="Flap Technique"
            value={flapTech}
            onChange={setFlapTech}
            options={[
              { id: 'kirkland', label: 'Kirkland' },
              { id: 'mwf', label: 'Modified Widman' },
              { id: 'undisplaced', label: 'Undisplaced' },
              { id: 'apf', label: 'Apically Displaced' },
              { id: 'distal', label: 'Distal Wedge' },
              { id: 'ppf', label: 'Papilla Preserv.' },
            ]}
          />
          <div className="rounded-xl p-4 bg-[#FAF8F3] dark:bg-[#09183D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
            {flapTech === 'kirkland' && 'Kirkland (Modified Flap): Intracrevicular incision preserves maximum gingival tissue—ideal in anterior esthetic zones where root exposure must be minimized.'}
            {flapTech === 'mwf' && 'Modified Widman Flap (Ramfjord & Nissle 1974): 3 sequential incisions (1st internal bevel 0.5–1 mm, 2nd crevicular, 3rd horizontal interdental) with close adaptation and no apical displacement.'}
            {flapTech === 'undisplaced' && 'Undisplaced Flap ("Internal Bevel Gingivectomy"): 1st internal bevel incision directly removes the entire pocket wall while thinning the margin.'}
            {flapTech === 'apf' && 'Apically Displaced Flap (Friedman 1962): Used when <3 mm KT exists to eliminate pockets AND widen attached gingiva; positioned coronal, at crest, or 2 mm short of crest (drawback: root exposure).'}
            {flapTech === 'distal' && 'Distal Terminal Molar Flap: Tuberosity or retromolar pad reduction via single-line, converging triangular Distal Wedge, or parallel Modified Distal Wedge.'}
            {flapTech === 'ppf' && 'Papilla Preservation Flap (Takei et al. 1985): Semilunar palatal/lingual base incision >=5 mm from papilla crest to push the intact papilla facially through wide embrasures.'}
          </div>
        </Sandbox2DCard>

        {/* 2D SANDBOX 3 */}
        <Sandbox2DCard
          indexLabel="4.3"
          title="Vertical Releasing Incision Safety Validator"
          subtitle="Test clinical incision placement rules to protect flap blood supply and avoid clefts"
        >
          <SegmentedControl
            label="Test Placement Location"
            value={vertTest}
            onChange={setVertTest}
            options={[
              { id: 'line_angle', label: 'Line Angle + Past MGJ' },
              { id: 'bisect_papilla', label: 'Bisect Interdental Papilla' },
              { id: 'over_root', label: 'Mid-Facial Root Prominence' },
              { id: 'palatal', label: 'Palatal / Lingual Aspect' },
            ]}
          />
          <div
            className={`rounded-xl p-3.5 border text-xs ${
              vertTest === 'line_angle'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-950 dark:text-emerald-100'
                : 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-950 dark:text-rose-100'
            }`}
          >
            {vertTest === 'line_angle' && 'Valid Placement: Placed at tooth line angles, extends beyond the mucogingival junction (MGJ) into elastic alveolar mucosa, and maintains a wide flap base (>= margin width) for vascularity.'}
            {vertTest === 'bisect_papilla' && 'Unsafe: Never bisect the interdental papilla—splits the narrow papillary blood supply and induces postoperative papillary clefts/recession.'}
            {vertTest === 'over_root' && 'Unsafe: Never place over the radicular prominence (canine/premolar eminence) where thin gingiva over thin bone risks fenestration and severe recession.'}
            {vertTest === 'palatal' && 'Unsafe: Avoid vertical incisions on the lingual or palatal surfaces (risks lingual nerve / greater palatine artery injury and non-elastic tissue tear).'}
          </div>
        </Sandbox2DCard>

        {/* 2D SANDBOX 4 */}
        <Sandbox2DCard
          indexLabel="4.4"
          title="Incision Cross-Section & Internal Bevel Objectives"
          subtitle="Compare External Bevel 45° Gingivectomy vs. the 3 MWF Flap Incisions"
        >
          <SegmentedControl
            label="Incision Type"
            value={incisionType}
            onChange={setIncisionType}
            options={[
              { id: 'external', label: 'External Bevel (45°)' },
              { id: 'internal1', label: '1st: Internal Bevel' },
              { id: 'crevicular2', label: '2nd: Crevicular' },
              { id: 'interdental3', label: '3rd: Interdental' },
            ]}
          />
          <div className="rounded-xl p-4 bg-[#FAF8F3] dark:bg-[#09183D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
            {incisionType === 'external' && 'External Bevel (45° coronal toward tooth): Used in Gingivectomy; heals by secondary intention leaving an exposed connective tissue bevel.'}
            {incisionType === 'internal1' && '1st Incision — Internal (Reverse) Bevel: Angled from near margin toward bone crest. Achieves 3 objectives: (1) removes pocket epithelium lining, (2) conserves outer keratinized gingiva, (3) produces a sharp, thin flap margin for primary adaptation.'}
            {incisionType === 'crevicular2' && '2nd Incision — Crevicular (Intrasulcular): Placed inside the pocket depth down to alveolar bone crest to free the inner inflammatory collar from the tooth.'}
            {incisionType === 'interdental3' && '3rd Incision — Horizontal Interdental: Uses an Orban knife perpendicular to the interdental septum to sever and remove the excised secondary gingival collar cleanly.'}
          </div>
        </Sandbox2DCard>
      </div>
    </div>
  );
};
