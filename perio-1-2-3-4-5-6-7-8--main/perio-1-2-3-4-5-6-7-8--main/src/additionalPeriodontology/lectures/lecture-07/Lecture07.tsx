import { useCallback, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { SandboxShell } from '../../components/SandboxShell';
import { ThreeViewport, type ThreeSceneContext } from '../../components/ThreeViewport';
import { createDentalMaterialSet, disposeObject3D } from '../../three/dentalMaterials';
import type { ThreeCameraPreset } from '../../types/lecture';

/* ============================================================================
 * 3D SANDBOX 1: MÜHLEMANN INITIAL (100 LBS) vs SECONDARY (500 LBS) MOBILITY & PERIODONTOMETER
 * ==========================================================================*/
function Periodontometer3D() {
  const [forceLbs, setForceLbs] = useState(100);
  const [toothType, setToothType] = useState<'incisor' | 'canine' | 'premolar' | 'molar'>('incisor');

  const stateRef = useRef({ forceLbs, toothType });
  stateRef.current = { forceLbs, toothType };

  const cameraPresets: ThreeCameraPreset[] = useMemo(
    () => [
      { id: 'front', label: 'Pressure & Tension Zones', position: [0, 1.5, 4.8], target: [0, 0.2, 0] },
      { id: 'dial', label: 'Periodontometer Gauge', position: [-3.2, 1.8, 3.2], target: [-0.8, 0.8, 0] },
      { id: 'apex', label: 'Apical Fulcrum', position: [3.2, 0.3, 3.2], target: [0, -0.5, 0] },
    ],
    [],
  );

  const setupScene = useCallback((ctx: ThreeSceneContext) => {
    const mats = createDentalMaterialSet(ctx.renderer, ctx.isSoftwareGl);
    const root = new THREE.Group();
    ctx.scene.add(root);

    // Translucent alveolar socket
    const boneMat = mats.bone.clone();
    boneMat.transparent = true;
    boneMat.opacity = 0.45;
    const socket = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.65, 1.6), boneMat);
    socket.position.y = -0.65;
    root.add(socket);

    // Supra-alveolar connective tissue collar (remains unaffected per Fig. 6!)
    const supraCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.82, 0.35, 24),
      mats.gingiva,
    );
    supraCollar.position.y = 0.28;
    root.add(supraCollar);

    // Pressure (P - red) & Tension (T - sky blue) zones at marginal and apical PDL (Fig. 6)
    const pMarginal = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.4 }),
    );
    pMarginal.position.set(-0.55, -0.05, 0.3);
    const pApical = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.4 }),
    );
    pApical.position.set(0.32, -1.15, 0.3);

    const tMarginal = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0369a1, emissiveIntensity: 0.4 }),
    );
    tMarginal.position.set(0.55, -0.05, 0.3);
    const tApical = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0369a1, emissiveIntensity: 0.4 }),
    );
    tApical.position.set(-0.32, -1.15, 0.3);

    root.add(pMarginal, pApical, tMarginal, tApical);

    // Tilting tooth assembly pivoted near fulcrum (y = -0.65)
    const toothPivot = new THREE.Group();
    toothPivot.position.set(0, -0.65, 0);
    const tRoot = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.16, 1.55, 24), mats.cementum);
    tRoot.position.y = 0.1;
    const tCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.46, 1.15, 24), mats.enamel);
    tCrown.position.y = 1.45;
    toothPivot.add(tRoot, tCrown);
    root.add(toothPivot);

    // Periodontometer dial indicator + pointer contacting crown from left (-X)
    const gaugeGroup = new THREE.Group();
    gaugeGroup.position.set(-1.55, 0.85, 0);
    const dialBody = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.18, 24), mats.goldAccent);
    dialBody.rotation.z = Math.PI / 2;
    const pointerRod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.05, 12), mats.stainlessSteel);
    pointerRod.rotation.z = Math.PI / 2;
    pointerRod.position.x = 0.55;
    gaugeGroup.add(dialBody, pointerRod);
    root.add(gaugeGroup);

    return {
      update: (dt: number) => {
        const { forceLbs: force, toothType: tType } = stateRef.current;
        const typeFactor = tType === 'incisor' ? 1.15 : tType === 'premolar' ? 0.9 : tType === 'canine' ? 0.72 : 0.6;
        // Tilt angle toward -X (pressure on left marginal & right apical)
        const targetTilt = (force / 500) * 0.22 * typeFactor;
        toothPivot.rotation.z = THREE.MathUtils.damp(toothPivot.rotation.z, targetTilt, 8, dt);

        const zoneScale = force === 0 ? 0.35 : 0.7 + (force / 500) * 0.9;
        [pMarginal, pApical, tMarginal, tApical].forEach((z) => z.scale.setScalar(zoneScale));

        pointerRod.position.x = 0.55 - toothPivot.rotation.z * 1.1;
      },
      dispose: () => {
        disposeObject3D(root);
        mats.dispose();
        ctx.scene.remove(root);
      },
    };
  }, []);

  const range500: Record<'incisor' | 'canine' | 'premolar' | 'molar', string> = {
    incisor: '0.10–0.12 mm',
    canine: '0.05–0.09 mm',
    premolar: '0.08–0.10 mm',
    molar: '0.04–0.08 mm',
  };

  const phase =
    forceLbs === 0
      ? 'Resting (0 lbs) · Baseline PDL width ~0.25 mm'
      : forceLbs <= 100
        ? `Initial Tooth Mobility (${forceLbs} lbs) · 0.05–0.1 mm crown tip, 10% PDL compression, fiber reorientation`
        : `Secondary Tooth Mobility (${forceLbs} lbs) · Fiber resistance exceeded; ${toothType} 500-lb excursion: ${range500[toothType]}`;

  return (
    <ThreeViewport
      title="Mühlemann Periodontometer & Pressure/Tension Zones 3D"
      ariaDescription="Interactive 3D tooth inside alveolar socket showing marginal and apical Pressure (P) and Tension (T) zones per Fig. 6 while supra-alveolar connective tissue remains unaffected. Adjusting applied force transitions from Initial Tooth Mobility (100 lbs, 0.05–0.1 mm) to Secondary Tooth Mobility (500 lbs)."
      cameraPresets={cameraPresets}
      statusReadout={phase}
      legendItems={[
        { label: 'Pressure Zone (P)', colorHex: '#EF4444' },
        { label: 'Tension Zone (T)', colorHex: '#38BDF8' },
        { label: 'Periodontometer', colorHex: '#C9A24B' },
      ]}
      setupScene={setupScene}
      controlsContent={
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div>
            <label htmlFor="l7-force" className="flex justify-between text-[#CBD5E1] font-medium mb-1">
              <span>Applied Horizontal Force (Mühlemann)</span>
              <span className="font-mono tabular-nums text-[#E6C775]">{forceLbs} lbs</span>
            </label>
            <input
              id="l7-force"
              type="range"
              min={0}
              max={500}
              step={25}
              value={forceLbs}
              onChange={(e) => setForceLbs(Number(e.target.value))}
              className="pd-slider w-full"
            />
          </div>

          <div>
            <span className="block text-[#CBD5E1] font-medium mb-1">Tooth Class (500-lb Excursion)</span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['incisor', 'Incisor'],
                  ['canine', 'Canine'],
                  ['premolar', 'Premolar'],
                  ['molar', 'Molar'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setToothType(id)}
                  className={`px-2.5 py-1.5 rounded-md font-medium ${
                    toothType === id ? 'bg-[#C9A24B] text-[#0B1F4D] font-semibold' : 'bg-white/10 text-[#E6E8EC]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      }
    />
  );
}

/* ============================================================================
 * 3D SANDBOX 2: BONE HEIGHT vs PDL WIDTH BIOMECHANICS (FIG. 1 & SITUATIONS I–V)
 * ==========================================================================*/
function BoneHeightVsPdl3D() {
  const [boneHeight, setBoneHeight] = useState<'normal' | 'reduced'>('reduced');
  const [pdlWidth, setPdlWidth] = useState<'normal' | 'increased'>('normal');
  const [horizontalForce, setHorizontalForce] = useState(0.6);

  const stateRef = useRef({ boneHeight, pdlWidth, horizontalForce });
  stateRef.current = { boneHeight, pdlWidth, horizontalForce };

  const cameraPresets: ThreeCameraPreset[] = useMemo(
    () => [
      { id: 'fig1', label: 'Crown Excursion vs Crest (*)', position: [0.3, 1.6, 5.0], target: [0, 0.25, 0] },
      { id: 'crest', label: 'Alveolar Crest Reference', position: [3.2, 0.5, 3.2], target: [0, -0.35, 0] },
    ],
    [],
  );

  const setupScene = useCallback((ctx: ThreeSceneContext) => {
    const mats = createDentalMaterialSet(ctx.renderer, ctx.isSoftwareGl);
    const root = new THREE.Group();
    ctx.scene.add(root);

    // Bone block whose height rises/falls (default 'reduced')
    const bone = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.5, 1.7), mats.bone);
    bone.position.y = -1.05;
    root.add(bone);

    // Tooth group pivoted near apex
    const toothGroup = new THREE.Group();
    toothGroup.position.set(0, -1.0, 0);
    const tRoot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.16, 1.7, 24), mats.cementum);
    tRoot.position.y = 0.75;
    const tCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.44, 1.15, 24), mats.enamel);
    tCrown.position.y = 2.1;

    // Red reference dot (*) at bone crest level on root surface (Fig. 1)
    const refStar = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.6 }),
    );
    refStar.position.set(0.4, 0.7, 0.35);

    // High spot restoration indicator (green/gold spot on crown occlusal)
    const highSpot = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.3 }),
    );
    highSpot.position.set(0.28, 2.68, 0);

    toothGroup.add(tRoot, tCrown, refStar, highSpot);
    root.add(toothGroup);

    return {
      update: (dt: number) => {
        const { boneHeight: bh, pdlWidth: pw, horizontalForce: force } = stateRef.current;

        const targetBoneY = bh === 'normal' ? -0.55 : -1.05;
        bone.position.y = THREE.MathUtils.damp(bone.position.y, targetBoneY, 7, dt);

        // Move (*) marker smoothly to stay at bone crest level
        const targetStarY = bh === 'normal' ? 1.2 : 0.7;
        refStar.position.y = THREE.MathUtils.damp(refStar.position.y, targetStarY, 7, dt);

        // Increased crown excursion when bone is reduced OR PDL is widened
        const boneMult = bh === 'reduced' ? 1.75 : 1.0;
        const pdlMult = pw === 'increased' ? 1.65 : 1.0;
        const targetAngle = -force * 0.14 * boneMult * pdlMult;
        toothGroup.rotation.z = THREE.MathUtils.damp(toothGroup.rotation.z, targetAngle, 8, dt);

        highSpot.visible = pw === 'increased';
      },
      dispose: () => {
        disposeObject3D(root);
        mats.dispose();
        ctx.scene.remove(root);
      },
    };
  }, []);

  const situationSummary =
    boneHeight === 'normal' && pdlWidth === 'increased'
      ? 'Situation I (High Spot / Trauma) · Reversible bone resorption → Treat with Occlusal Adjustment'
      : boneHeight === 'reduced' && pdlWidth === 'increased'
        ? 'Situation II (Reduced Bone + Widened PDL) · Treat with Occlusal Adjustment → Bone apposition stabilizes tooth'
        : boneHeight === 'reduced' && pdlWidth === 'normal'
          ? 'Situation III (Reduced Bone + Normal PDL) · Physiologic at crest (*); Splint ONLY if mobility disturbs function'
          : 'Healthy Periodontium · Normal bone height (1–2 mm apical to CEJ) & ~0.25 mm PDL';

  return (
    <ThreeViewport
      title="Alveolar Bone Height vs. PDL Width Biomechanics 3D"
      ariaDescription="Interactive 3D biomechanical model illustrating Fig. 1 and Situations I–III: reducing alveolar bone height increases crown excursion under horizontal force even when root displacement at the bone crest (*) remains physiological within normal PDL width."
      cameraPresets={cameraPresets}
      statusReadout={situationSummary}
      legendItems={[
        { label: 'Crest Marker (*)', colorHex: '#EF4444' },
        { label: 'High Spot (Situation I/II)', colorHex: '#22C55E' },
        { label: 'Alveolar Bone', colorHex: '#E9DEC4' },
      ]}
      setupScene={setupScene}
      controlsContent={
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div>
            <span className="block text-[#CBD5E1] font-medium mb-1.5">Alveolar Bone Height</span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setBoneHeight('normal')}
                className={`px-3 py-1.5 rounded-md font-semibold ${
                  boneHeight === 'normal' ? 'bg-[#C9A24B] text-[#0B1F4D]' : 'bg-white/10 text-[#E6E8EC]'
                }`}
              >
                Normal Height
              </button>
              <button
                type="button"
                onClick={() => setBoneHeight('reduced')}
                className={`px-3 py-1.5 rounded-md font-semibold ${
                  boneHeight === 'reduced' ? 'bg-[#C9A24B] text-[#0B1F4D]' : 'bg-white/10 text-[#E6E8EC]'
                }`}
              >
                Reduced Height
              </button>
            </div>
          </div>

          <div>
            <span className="block text-[#CBD5E1] font-medium mb-1.5">PDL Width (~0.25 mm Normal)</span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setPdlWidth('normal')}
                className={`px-3 py-1.5 rounded-md font-semibold ${
                  pdlWidth === 'normal' ? 'bg-[#1B3A8C] text-white ring-1 ring-[#C9A24B]' : 'bg-white/10 text-[#E6E8EC]'
                }`}
              >
                Normal Width
              </button>
              <button
                type="button"
                onClick={() => setPdlWidth('increased')}
                className={`px-3 py-1.5 rounded-md font-semibold ${
                  pdlWidth === 'increased' ? 'bg-[#1B3A8C] text-white ring-1 ring-[#C9A24B]' : 'bg-white/10 text-[#E6E8EC]'
                }`}
              >
                Increased Width
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-center">
            <label htmlFor="l7-horiz" className="flex justify-between text-[#CBD5E1] font-medium mb-1">
              <span>Horizontal Crown Force</span>
              <span className="font-mono tabular-nums text-[#E6C775]">{Math.round(horizontalForce * 100)}%</span>
            </label>
            <input
              id="l7-horiz"
              type="range"
              min={0}
              max={1}
              step={0.1}
              value={horizontalForce}
              onChange={(e) => setHorizontalForce(Number(e.target.value))}
              className="pd-slider w-full"
            />
          </div>
        </div>
      }
    />
  );
}

/* ============================================================================
 * 2D SANDBOX 1: CLINICAL MOBILITY GRADING & ASSESSMENT (FIG. 2, FIG. 3)
 * ==========================================================================*/
function GradingAndExam2D() {
  const [horizMm, setHorizMm] = useState(0.8);
  const [verticalDepress, setVerticalDepress] = useState(false);

  const grade = verticalDepress
    ? { title: 'Grade III', desc: 'Mobility in vertical direction as well; tooth becomes depressed in its socket.' }
    : horizMm > 1.0
      ? { title: 'Grade II', desc: 'Mobility of the crown exceeding 1 mm in horizontal direction.' }
      : horizMm >= 0.2
        ? { title: 'Grade I', desc: 'Mobility of the crown 0.2–1 mm in horizontal direction.' }
        : { title: 'Physiological (Grade 0)', desc: 'Normal physiological excursion (< 0.2 mm).' };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6 rounded-xl border border-[#E6E8EC] bg-white p-4 space-y-4 text-xs">
        <div>
          <div className="flex justify-between font-semibold text-[#0B1F4D] mb-1">
            <label htmlFor="l7-hmm">Horizontal Excursion (Two Instrument Handles · Fig. 2)</label>
            <span className="font-mono tabular-nums text-[#1B3A8C]">{horizMm.toFixed(1)} mm</span>
          </div>
          <input
            id="l7-hmm"
            type="range"
            min={0.1}
            max={2.4}
            step={0.1}
            value={horizMm}
            onChange={(e) => setHorizMm(Number(e.target.value))}
            className="pd-slider w-full"
          />
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="font-semibold text-[#0B1F4D]">Vertical Depression Test (End of Handle · Fig. 3):</span>
          <button
            type="button"
            onClick={() => setVerticalDepress((v) => !v)}
            className={`px-3 py-1.5 rounded-md font-semibold ${
              verticalDepress ? 'bg-rose-600 text-white' : 'bg-[#FAF8F3] border border-[#D8DDE6] text-[#0B1F4D]'
            }`}
          >
            {verticalDepress ? 'Depressible (Yes)' : 'Not Depressible (No)'}
          </button>
        </div>
      </div>

      <div className="lg:col-span-6 rounded-xl border border-[#D8DDE6] bg-[#FAF8F3] p-4 space-y-2">
        <div className="text-xs font-bold text-[#1B3A8C]">Clinical Mobility Classification</div>
        <div className="text-xl font-bold text-[#0B1F4D]">{grade.title}</div>
        <p className="text-xs sm:text-sm text-[#374151] leading-relaxed">{grade.desc}</p>
        <p className="text-[11px] text-[#52607A] pt-2 border-t border-[#E6E8EC]">
          Exam technique: Place ends of two instrument handles on facial and lingual aspects with alternating moderate pressure (Fig. 2), then press against occlusal/incisal surface (Fig. 3).
        </p>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2D SANDBOX 2: SITUATIONS I–V CLINICAL TREATMENT TABLE
 * ==========================================================================*/
const SITUATIONS_TABLE = [
  { id: 1, pdl: '1. Increased', bone: 'Normal height', tx: 'Occlusal adjustment (reversible bone resorption from high spot)' },
  { id: 2, pdl: '2. Increased', bone: 'Reduced height', tx: 'Occlusal adjustment (bone apposition restores normal PDL width)' },
  { id: 3, pdl: '3. Normal width', bone: 'Reduced height', tx: 'Splint ONLY if mobility disturbs chewing or patient comfort; otherwise no treatment' },
  { id: 4, pdl: '4. Gradual increase in width', bone: 'Reduced height', tx: 'Fixed splint to stabilize hypermobile teeth & replace missing teeth' },
  { id: 5, pdl: '5. Gradual increase + mobile cross-arch bridge', bone: 'Reduced height of bone', tx: 'Mobility of cross-arch splint accepted if it does NOT disturb patient & is not progressively increasing' },
];

function SituationsTable2D() {
  const [selectedId, setSelectedId] = useState(1);
  const selectedRow = SITUATIONS_TABLE.find((r) => r.id === selectedId) ?? SITUATIONS_TABLE[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {SITUATIONS_TABLE.map((row) => (
          <button
            key={row.id}
            type="button"
            onClick={() => setSelectedId(row.id)}
            aria-pressed={row.id === selectedId}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              row.id === selectedId
                ? 'bg-[#1B3A8C] text-white'
                : 'bg-[#FAF8F3] border border-[#D8DDE6] text-[#0B1F4D] hover:border-[#1B3A8C]'
            }`}
          >
            Situation {row.id}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#E6E8EC]">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#0B1F4D] text-white">
            <tr>
              <th className="px-3 py-2.5 font-semibold">PDL Width</th>
              <th className="px-3 py-2.5 font-semibold">Alveolar Bone Height</th>
              <th className="px-3 py-2.5 font-semibold">Clinical Treatment</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6E8EC] bg-white">
            {SITUATIONS_TABLE.map((row) => {
              const active = row.id === selectedId;
              return (
                <tr
                  key={row.id}
                  onClick={() => setSelectedId(row.id)}
                  className={`cursor-pointer transition-colors ${
                    active ? 'bg-[#C9A24B]/20 font-semibold text-[#0B1F4D]' : 'hover:bg-[#FAF8F3] text-[#374151]'
                  }`}
                >
                  <td className="px-3 py-2.5">{row.pdl}</td>
                  <td className="px-3 py-2.5">{row.bone}</td>
                  <td className="px-3 py-2.5">{row.tx}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="rounded-xl border border-[#D8DDE6] bg-[#FAF8F3] p-3.5 text-xs text-[#0B1F4D]">
        <span className="font-bold text-[#1B3A8C]">Selected Situation {selectedRow.id}: </span>
        <span>{selectedRow.pdl.replace(/^\d+\.\s*/, '')} PDL · {selectedRow.bone} → {selectedRow.tx}.</span>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2D SANDBOX 3: DIURNAL PHYSIOLOGICAL RHYTHM & 5 PRINCIPAL CAUSES
 * ==========================================================================*/
function DiurnalAndCauses2D() {
  const [timeSlot, setTimeSlot] = useState<'morning' | 'afternoon' | 'evening'>('morning');

  const slotText = {
    morning: 'Greatest on arising in the morning: slight extrusion of the tooth due to limited occlusal contact during sleep.',
    afternoon: 'Progressively decreases during waking hours: chewing & swallowing forces intrude teeth back into sockets.',
    evening: 'Lower baseline mobility; however, bruxism/clenching habits increase mobility relative to healthy controls.',
  }[timeSlot];

  const causes = [
    '1. Advanced periodontal diseases & loss of supporting bone (normal crest 1–2 mm apical to CEJ)',
    '2. Gingival & periodontal inflammation (infiltration by inflammatory exudate fluid)',
    '3. Trauma from occlusion (bruxism/clenching → PDL widening & bone destruction)',
    '4. Immediately following periodontal therapy (transient surgical trauma; disappears in 2–3 weeks)',
    '5. Pulpal inflammation (periapical spread to PDL)',
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-6 rounded-xl border border-[#E6E8EC] bg-white p-4 space-y-3">
        <h4 className="text-xs font-bold text-[#0B1F4D]">Diurnal Physiological Mobility Cycle</h4>
        <div className="flex gap-1.5">
          {(
            [
              ['morning', 'Morning (Upon Arising)'],
              ['afternoon', 'Daytime (Chewing)'],
              ['evening', 'Evening / Bruxism'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTimeSlot(id)}
              className={`px-2.5 py-1.5 rounded-md text-xs font-semibold ${
                timeSlot === id ? 'bg-[#1B3A8C] text-white' : 'bg-[#FAF8F3] border border-[#D8DDE6] text-[#0B1F4D]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="text-xs sm:text-sm text-[#374151] leading-relaxed">{slotText}</p>
        <p className="text-[11px] text-[#52607A]">
          Demographic variation: Larger in children than adults, larger in females than males, and increases during pregnancy.
        </p>
      </div>

      <div className="lg:col-span-6 rounded-xl border border-[#E6E8EC] bg-[#FAF8F3] p-4">
        <h4 className="text-xs font-bold text-[#0B1F4D] mb-2">5 Principal Causes of Tooth Mobility</h4>
        <ul className="space-y-1.5 text-xs text-[#374151]">
          {causes.map((c) => (
            <li key={c} className="bg-white border border-[#E6E8EC] rounded-lg px-3 py-2">
              {c}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2D SANDBOX 4: HORIZONTAL GOVERNING FACTORS & SYMPTOMS EXPLORER
 * ==========================================================================*/
function GoverningFactors2D() {
  const [roots, setRoots] = useState<'single' | 'multi'>('single');
  const [shape, setShape] = useState<'tapered' | 'wide'>('tapered');

  const susceptibility =
    roots === 'single' && shape === 'tapered'
      ? 'Highest susceptibility to horizontal mobility (single short tapered root).'
      : roots === 'multi' && shape === 'wide'
        ? 'Lowest susceptibility (multi-rooted tooth with normal wide roots).'
        : 'Intermediate susceptibility to horizontal displacement.';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-6 rounded-xl border border-[#E6E8EC] bg-white p-4 space-y-3 text-xs">
        <h4 className="font-bold text-[#0B1F4D]">5 Factors Governing Horizontal Mobility (Fig. 4)</h4>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setRoots((r) => (r === 'single' ? 'multi' : 'single'))}
            className="px-3 py-1.5 rounded-md bg-[#1B3A8C] text-white font-semibold"
          >
            Roots: {roots === 'single' ? 'Single-Rooted' : 'Multi-Rooted'}
          </button>
          <button
            type="button"
            onClick={() => setShape((s) => (s === 'tapered' ? 'wide' : 'tapered'))}
            className="px-3 py-1.5 rounded-md bg-[#C9A24B] text-[#0B1F4D] font-semibold"
          >
            Shape: {shape === 'tapered' ? 'Short Tapered' : 'Normal / Wide'}
          </button>
        </div>
        <div className="rounded-lg bg-[#FAF8F3] border border-[#E6E8EC] p-3 text-[#0B1F4D] font-medium">
          {susceptibility}
        </div>
        <p className="text-[#4A5568]">
          All 5 factors: (1) PDL width (~0.25 mm on X-ray), (2) Alveolar bone height H (1 mm apical to CEJ), (3) Number of roots, (4) Root shape, (5) Degree &amp; duration of applied force.
        </p>
      </div>

      <div className="lg:col-span-6 rounded-xl border border-[#E6E8EC] bg-[#FAF8F3] p-4 space-y-2 text-xs">
        <h4 className="font-bold text-[#0B1F4D]">Signs &amp; Symptoms of Tooth Mobility</h4>
        <div className="bg-white border border-[#E6E8EC] rounded-lg p-2.5">
          <strong>1. Patient Awareness:</strong> Detected incidentally when attention is drawn by tenderness on chewing.
        </div>
        <div className="bg-white border border-[#E6E8EC] rounded-lg p-2.5">
          <strong>2. Functional Discomfort:</strong> Pain following sudden displacement when biting hard foods or inadvertent trauma.
        </div>
        <div className="bg-white border border-[#E6E8EC] rounded-lg p-2.5">
          <strong>3. Aesthetic:</strong> Anterior labial or lateral displacement causing fanning &amp; elongation of the clinical crown.
        </div>
      </div>
    </div>
  );
}

export default function Lecture07() {
  return (
    <div className="space-y-8">
      <SandboxShell
        id="l7-3d-1"
        kind="3D Sandbox"
        indexLabel="1 / 2"
        title="Mühlemann Initial vs. Secondary Mobility & Periodontometer 3D"
        subtitle="Apply 0–500 lbs of horizontal force to visualize pressure (P) and tension (T) zones, 10% PDL compression during initial mobility (100 lbs), and secondary displacement."
        learningPoint="Supra-alveolar connective tissue remains unaffected while marginal & apical P/T zones remodel."
      >
        <Periodontometer3D />
      </SandboxShell>

      <SandboxShell
        id="l7-3d-2"
        kind="3D Sandbox"
        indexLabel="2 / 2"
        title="Alveolar Bone Height vs. PDL Width Biomechanics 3D"
        subtitle="Independently vary alveolar bone height and PDL width to understand Fig. 1 (crown excursion vs. crest reference *) and Situations I–III."
        learningPoint="Biologically, displacement of the root within remaining PDL matters more than crown excursion length."
      >
        <BoneHeightVsPdl3D />
      </SandboxShell>

      <SandboxShell
        id="l7-2d-1"
        kind="2D Sandbox"
        indexLabel="1 / 4"
        title="Clinical Mobility Grading & Two-Handle Exam Simulator"
        subtitle="Simulate alternating facial–lingual handle pressure (Fig. 2) and occlusal depression (Fig. 3) to classify Grades I, II, and III."
        learningPoint="Grade I: 0.2–1 mm horizontal · Grade II: >1 mm horizontal · Grade III: vertical socket depression."
      >
        <GradingAndExam2D />
      </SandboxShell>

      <SandboxShell
        id="l7-2d-2"
        kind="2D Sandbox"
        indexLabel="2 / 4"
        title="Situations I–V Clinical Management Table"
        subtitle="Click any clinical situation pairing PDL width and alveolar bone height to review the indicated occlusal adjustment or splinting strategy."
        learningPoint="Cross-arch splint mobility (Situation V) is accepted if it does not disturb function or progress."
      >
        <SituationsTable2D />
      </SandboxShell>

      <SandboxShell
        id="l7-2d-3"
        kind="2D Sandbox"
        indexLabel="3 / 4"
        title="Diurnal Physiological Cycle & 5 Principal Causes"
        subtitle="Explore morning extrusion vs. daytime chewing intrusion alongside the 5 primary etiologies including transient 2–3 week post-surgical mobility."
        learningPoint="Post-surgical transient mobility resolves in 2–3 weeks when diagnosis and maintenance are proper."
      >
        <DiurnalAndCauses2D />
      </SandboxShell>

      <SandboxShell
        id="l7-2d-4"
        kind="2D Sandbox"
        indexLabel="4 / 4"
        title="Horizontal Governing Factors & Patient Symptoms"
        subtitle="Test root number and tapered vs. wide root morphology alongside patient awareness, functional discomfort, and anterior fanning."
        learningPoint="Short tapered single-rooted teeth exhibit higher horizontal mobility than wide multi-rooted teeth."
      >
        <GoverningFactors2D />
      </SandboxShell>
    </div>
  );
}
