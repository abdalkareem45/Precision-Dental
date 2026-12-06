import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeStage } from '../components/three/ThreeStage';
import {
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

type CosletType = 'IA' | 'IB' | 'IIA' | 'IIB';
type SmileRx = 'baseline' | 'crown_length' | 'lip_repo';

export const Lecture07SmileDepigmentation: React.FC<LectureProps> = ({ isDark }) => {
  // 3D Sandbox 1: Smile Frame & Gummy Smile
  const [gingivalDisplayMm, setGingivalDisplayMm] = useState<number>(4.5);
  const [smileRx, setSmileRx] = useState<SmileRx>('baseline');

  // 3D Sandbox 2: Coslet Type IA-IIB
  const [cosletType, setCosletType] = useState<CosletType>('IB');
  const [cosletTreated, setCosletTreated] = useState<boolean>(false);

  // 2D Sandbox 1: Differential Tree
  const [lipLengthMm, setLipLengthMm] = useState<number>(21);
  const [shortClinicalCrown, setShortClinicalCrown] = useState<boolean>(true);
  const [archExtent, setArchExtent] = useState<'anterior' | 'entire'>('anterior');

  // 2D Sandbox 2: Chu's Aesthetic Gauge
  const [chuWidthMm, setChuWidthMm] = useState<number>(8.5);
  const [chuLengthMm, setChuLengthMm] = useState<number>(11.0);

  // 2D Sandbox 3: Lip Repositioning & VME
  const [desiredReductionMm, setDesiredReductionMm] = useState<number>(4.0);
  const [vmeDegree, setVmeDegree] = useState<'d1' | 'd2' | 'd3'>('d1');

  // 2D Sandbox 4: DOPI / Hedin & Depigmentation
  const [dopiScore, setDopiScore] = useState<number>(2);
  const [depigMethod, setDepigMethod] = useState<'scraping' | 'bur' | 'laser' | 'cryo' | 'phenol'>('scraping');

  const s1Refs = useRef<{
    upperLipCurtain?: THREE.Mesh;
    gingivaCurtain?: THREE.Mesh;
  }>({});

  const s2Refs = useRef<{
    ktBand?: THREE.Mesh;
    boneCrest?: THREE.Mesh;
    soundingProbe?: THREE.Mesh;
    gingivaMargin?: THREE.Mesh;
  }>({});

  const wlRatioPct = Math.round((chuWidthMm / chuLengthMm) * 100);
  const chuDiagnosis =
    wlRatioPct < 65
      ? 'Too Narrow (<65%)'
      : wlRatioPct <= 80
        ? 'Ideal Esthetic Zone (75–80%)'
        : 'Too Square (>85%)';

  const excisionWidthMm = Math.min(12, desiredReductionMm * 2);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* 3D SANDBOX 1: Smile Frame & Gummy Smile */}
        <ThreeStage
          title="3D Smile Frame, Golden Proportion & Gummy Smile"
          subtitle="Adjust gingival display during smile and preview Crown Lengthening vs. Lip Repositioning"
          badgeText="3D Sandbox 7A"
          isDark={isDark}
          defaultCameraPos={[0, 1.3, 6.2]}
          defaultTarget={[0, 0.2, 0]}
          legend={[
            { label: 'Upper Lip Curtain', color: '#b4485c' },
            { label: 'Gingival Display (0–2 mm ideal)', color: '#e58b94' },
            { label: 'Golden Proportion 1:0.618', color: '#f7f3e8' },
          ]}
          accessibleSummary="3D maxillary anterior smile frame showing central incisors, lateral incisors, and canines in 1:0.618 golden width proportion beneath an adjustable upper lip curtain simulating normal 0–2 mm vs. gummy smile display and surgical corrections."
          onSetup={({ scene }) => {
            const { materials, disposeTextures } = createPeriodontalMaterials();

            // Inverted maxillary anterior teeth (Central 1.0, Lateral 0.62, Canine 0.45 apparent width)
            const layout: [number, number][] = [
              [-0.55, 0.92],
              [0.55, 0.92],
              [-1.42, 0.72],
              [1.42, 0.72],
              [-2.15, 0.8],
              [2.15, 0.8],
            ];
            layout.forEach(([x, s]) => {
              const t = buildSingleRootedTooth(materials, s);
              t.rotation.z = Math.PI;
              t.position.set(x, 0.9, 0);
              scene.add(t);
            });

            // Maxillary gingiva curtain
            const gingivaCurtain = new THREE.Mesh(
              new THREE.BoxGeometry(5.2, 1.4, 0.85),
              materials.gingiva
            );
            gingivaCurtain.position.set(0, 1.15, 0.12);
            scene.add(gingivaCurtain);

            // Dynamic Upper Lip Curtain
            const lipMat = new THREE.MeshPhysicalMaterial({
              color: 0xb4485c,
              roughness: 0.4,
              clearcoat: 0.2,
            });
            const upperLipCurtain = new THREE.Mesh(
              new THREE.BoxGeometry(5.8, 1.15, 1.05),
              lipMat
            );
            upperLipCurtain.position.set(0, 1.85, 0.25);
            scene.add(upperLipCurtain);

            s1Refs.current = { upperLipCurtain, gingivaCurtain };
            return () => {
              disposeTextures();
            };
          }}
          onUpdate={() => {
            const r = s1Refs.current;
            if (!r.upperLipCurtain || !r.gingivaCurtain) return;

            // Effective display adjusted by selected treatment
            const effDisplay =
              smileRx === 'baseline'
                ? gingivalDisplayMm
                : smileRx === 'crown_length'
                  ? Math.max(1.0, gingivalDisplayMm - 2.5)
                  : Math.max(1.0, gingivalDisplayMm - 3.5);

            // Higher gingival display means upper lip retracts higher (+y)
            r.upperLipCurtain.position.y = 1.48 + (effDisplay / 6) * 0.65;
            // Crown lengthening elevates gingival margin apically (+y)
            r.gingivaCurtain.position.y = smileRx === 'crown_length' ? 1.48 : 1.12;
          }}
          controls={
            <div className="space-y-3">
              <RangeSlider
                id="l7-gummy-mm"
                label="Baseline Gingival Display (Ideal: 0–2 mm)"
                value={gingivalDisplayMm}
                min={0}
                max={8}
                step={0.5}
                unit="mm"
                onChange={setGingivalDisplayMm}
              />
              <SegmentedControl
                label="Simulation Preview"
                value={smileRx}
                onChange={setSmileRx}
                options={[
                  { id: 'baseline', label: 'Baseline Smile' },
                  { id: 'crown_length', label: 'Crown Lengthening (APE)' },
                  { id: 'lip_repo', label: 'Lip Repositioning / BTX-A' },
                ]}
              />
            </div>
          }
        />

        {/* 3D SANDBOX 2: Coslet Type IA-IIB */}
        <ThreeStage
          title="3D Altered Passive Eruption (Coslet Type IA–IIB)"
          subtitle="Toggle Coslet Type to see KT width, CEJ-to-bone crest relationship & surgical treatment"
          badgeText="3D Sandbox 7B"
          isDark={isDark}
          defaultCameraPos={[4.1, 2.5, 4.9]}
          defaultTarget={[0, 0.1, 0]}
          legend={[
            { label: 'Keratinized Tissue (KT)', color: '#e58b94' },
            { label: 'Alveolar Bone Crest', color: '#ebdcb8' },
            { label: 'Bone Sounding Probe', color: '#94a3b8' },
          ]}
          accessibleSummary="3D maxillary incisor cutaway demonstrating Coslet et al. 1977 Altered Passive Eruption subtypes IA, IB, IIA, and IIB with keratinized gingiva width, CEJ-to-alveolar crest sounding, and surgical ostectomy vs. APF correction."
          onSetup={({ scene }) => {
            const { materials, disposeTextures } = createPeriodontalMaterials();
            const tooth = buildSingleRootedTooth(materials, 1.0);
            tooth.rotation.z = Math.PI;
            tooth.position.set(0, 0.35, 0);
            scene.add(tooth);

            // Keratinized Gingiva Block
            const ktBand = new THREE.Mesh(
              new THREE.BoxGeometry(1.75, 0.9, 0.42),
              materials.gingiva
            );
            ktBand.position.set(0, 0.55, 0.52);
            scene.add(ktBand);

            // Gingival coronal excess flap (APE overlap)
            const gingivaMargin = new THREE.Mesh(
              new THREE.BoxGeometry(1.72, 0.45, 0.36),
              materials.gingiva
            );
            gingivaMargin.position.set(0, -0.05, 0.48);
            scene.add(gingivaMargin);

            // Alveolar Bone Crest
            const boneCrest = new THREE.Mesh(
              new THREE.BoxGeometry(1.9, 1.1, 0.65),
              materials.cancellousBone
            );
            boneCrest.position.set(0, 0.85, 0.18);
            scene.add(boneCrest);

            // Sounding probe
            const soundingProbe = new THREE.Mesh(
              new THREE.CylinderGeometry(0.03, 0.03, 1.5, 10),
              new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.25 })
            );
            soundingProbe.position.set(0.45, 0.1, 0.58);
            scene.add(soundingProbe);

            s2Refs.current = { ktBand, boneCrest, soundingProbe, gingivaMargin };
            return () => {
              disposeTextures();
            };
          }}
          onUpdate={() => {
            const r = s2Refs.current;
            if (!r.ktBand || !r.boneCrest || !r.gingivaMargin) return;

            const isWideKt = cosletType === 'IA' || cosletType === 'IB';
            const isCrestAtCej = cosletType === 'IB' || cosletType === 'IIB';

            // Type 1 wide KT vs Type 2 narrow KT
            r.ktBand.scale.y = isWideKt ? 1.15 : 0.48;
            // Subtype B has crest directly at CEJ (lower/more coronal = 0.52 vs 0.95)
            r.boneCrest.position.y = cosletTreated
              ? 1.02
              : isCrestAtCej
                ? 0.54
                : 0.96;

            r.gingivaMargin.visible = !cosletTreated;
          }}
          controls={
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <SegmentedControl
                  label="Coslet (1977) Classification"
                  value={cosletType}
                  onChange={setCosletType}
                  options={[
                    { id: 'IA', label: 'Type IA' },
                    { id: 'IB', label: 'Type IB' },
                    { id: 'IIA', label: 'Type IIA' },
                    { id: 'IIB', label: 'Type IIB' },
                  ]}
                />
                <button
                  type="button"
                  onClick={() => setCosletTreated((v) => !v)}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#1B3A8C] text-[#FAF8F3] border border-[#C9A24B] cursor-pointer"
                >
                  {cosletTreated ? 'Show Untreated APE' : 'Apply Indicated Surgery'}
                </button>
              </div>
              <div className="text-xs rounded-xl px-3 py-2 bg-white dark:bg-[#0B1F4D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3]">
                {cosletType === 'IA' && 'Type IA: Wide KT + Alveolar crest >1.5 mm apical to CEJ → Rx: Gingivectomy alone.'}
                {cosletType === 'IB' && 'Type IB: Wide KT + Alveolar crest AT CEJ → Rx: Gingivectomy/APF + Ostectomy/Osteoplasty.'}
                {cosletType === 'IIA' && 'Type IIA: Narrow KT + Alveolar crest >1.5 mm apical to CEJ → Rx: Apically Positioned Flap (APF).'}
                {cosletType === 'IIB' && 'Type IIB: Narrow KT + Alveolar crest AT CEJ → Rx: APF + Ostectomy/Osteoplasty.'}
              </div>
            </div>
          }
        />
      </div>

      {/* 4 Interactive 2D Sandboxes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 2D SANDBOX 1: Gummy Smile Differential Tree */}
        <Sandbox2DCard
          indexLabel="7.1"
          title="Gummy Smile Differential Diagnosis Decision Tree"
          subtitle="Evaluate upper lip length (F 20–22 / M 22–24 mm), arch extent & clinical crown length"
        >
          <RangeSlider
            id="l7-lip-len"
            label="Upper Lip Length (Subnasale to Stomion)"
            value={lipLengthMm}
            min={15}
            max={26}
            step={1}
            unit="mm"
            onChange={setLipLengthMm}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setShortClinicalCrown((v) => !v)}
              className="min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold border border-[#C9A24B] bg-[#FAF8F3] dark:bg-[#09183D] text-[#0B1F4D] dark:text-[#FAF8F3] cursor-pointer"
            >
              Short Clinical Crowns: <strong>{shortClinicalCrown ? 'YES' : 'NO'}</strong>
            </button>
            <SegmentedControl
              label="Gingival Excess Extent"
              value={archExtent}
              onChange={setArchExtent}
              options={[
                { id: 'anterior', label: 'Limited to Anterior' },
                { id: 'entire', label: 'Entire Maxillary Arch' },
              ]}
            />
          </div>
          <div className="rounded-xl p-3.5 bg-[#FAF8F3] dark:bg-[#09183D] border border-[#C9A24B]/50 text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
            <strong>Primary Differential Pathway:</strong>{' '}
            {lipLengthMm < 20
              ? 'Short Upper Lip (<20 mm) → consider Lip Repositioning or BTX-A.'
              : shortClinicalCrown && archExtent === 'anterior'
                ? 'Altered Passive Eruption (APE — prevalence 12.1%: 7% M, 14% F) OR Anterior Dentoalveolar Extrusion (check incisal wear / overbite).'
                : archExtent === 'entire' && !shortClinicalCrown
                  ? 'Vertical Maxillary Excess (VME) — skeletal maxillary vertical overgrowth (assess Degree I–III).'
                  : 'Hyperactive Upper Lip Elevator Muscles (lip shift >8 mm, up to 1.5–2x normal elevation).'}
          </div>
        </Sandbox2DCard>

        {/* 2D SANDBOX 2: Chu's Aesthetic Gauges */}
        <Sandbox2DCard
          indexLabel="7.2"
          title="Chu’s Aesthetic Gauges Virtual Proportion Caliper"
          subtitle="Measure central incisor width-to-length ratio against the 75–80% esthetic target"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <RangeSlider
              id="l7-chu-w"
              label="Central Incisor Width"
              value={chuWidthMm}
              min={6.5}
              max={10.5}
              step={0.5}
              unit="mm"
              onChange={setChuWidthMm}
            />
            <RangeSlider
              id="l7-chu-l"
              label="Central Incisor Length"
              value={chuLengthMm}
              min={7.5}
              max={13.0}
              step={0.5}
              unit="mm"
              onChange={setChuLengthMm}
            />
          </div>
          <div className="rounded-xl p-3.5 bg-[#FAF8F3] dark:bg-[#09183D] border border-[#E6E8EC] dark:border-[#1E3A7A] flex items-center justify-between gap-3 text-xs">
            <div>
              <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">{chuDiagnosis}</div>
              <div className="text-[#0B1F4D]/75 dark:text-[#E6E8EC]/75">
                Chu’s Proportion Gauge (T-Bar/Inline) + Crown Lengthening BLPG/Papilla + Sounding Tips
              </div>
            </div>
            <div className="font-mono-num text-xl font-bold text-[#0B1F4D] dark:text-[#FAF8F3] shrink-0">
              {wlRatioPct}%
            </div>
          </div>
        </Sandbox2DCard>

        {/* 2D SANDBOX 3: Lip Repositioning, BTX-A & VME */}
        <Sandbox2DCard
          indexLabel="7.3"
          title="Lip Repositioning Excision, BTX-A & VME Planner"
          subtitle="Compute 2x mucosal strip excision (max 10–12 mm) and compare VME Degrees I–III"
        >
          <RangeSlider
            id="l7-lip-red"
            label="Desired Gingival Display Reduction"
            value={desiredReductionMm}
            min={1}
            max={6}
            step={0.5}
            unit="mm"
            onChange={setDesiredReductionMm}
          />
          <div className="rounded-xl px-3.5 py-2.5 bg-[#FAF8F3] dark:bg-[#09183D] border border-[#C9A24B]/50 text-xs flex items-center justify-between gap-2">
            <span>Rubinstein & Kostianovsky Excision Width (2x, max 10–12 mm):</span>
            <strong className="font-mono-num text-base text-[#1B3A8C] dark:text-[#C9A24B]">
              {excisionWidthMm.toFixed(1)} mm
            </strong>
          </div>
          <SegmentedControl
            label="Vertical Maxillary Excess (VME) Degree"
            value={vmeDegree}
            onChange={setVmeDegree}
            options={[
              { id: 'd1', label: 'Degree I (2–4 mm)' },
              { id: 'd2', label: 'Degree II (4–8 mm)' },
              { id: 'd3', label: 'Degree III (>=8 mm)' },
            ]}
          />
          <p className="text-xs text-[#0B1F4D]/85 dark:text-[#E6E8EC]/85">
            {vmeDegree === 'd1' && 'VME Degree I (2–4 mm): Orthodontic intrusion alone or periodontic/restorative crown lengthening.'}
            {vmeDegree === 'd2' && 'VME Degree II (4–8 mm): Periodontal + restorative therapy or orthognathic Le Fort I impaction.'}
            {vmeDegree === 'd3' && 'VME Degree III (>=8 mm): Orthognathic surgery +/- periodontal/restorative crown lengthening. (Transitory BTX-A: 2.5 U into LLSAN, LLS & Zm).'}
          </p>
        </Sandbox2DCard>

        {/* 2D SANDBOX 4: DOPI / Hedin & Depigmentation */}
        <Sandbox2DCard
          indexLabel="7.4"
          title="Gingival Melanin Indices (DOPI/Hedin) & Depigmentation"
          subtitle="Score Dummett Oral Pigmentation Index (0–3) and compare depigmentation techniques"
        >
          <RangeSlider
            id="l7-dopi"
            label="Dummett Oral Pigmentation Index (DOPI)"
            value={dopiScore}
            min={0}
            max={3}
            step={1}
            unit="/ 3"
            onChange={setDopiScore}
          />
          <SegmentedControl
            label="Depigmentation Modality"
            value={depigMethod}
            onChange={setDepigMethod}
            options={[
              { id: 'scraping', label: 'Surgical Scraping' },
              { id: 'bur', label: 'Bur Abrasion' },
              { id: 'laser', label: 'CO2 / Er:YAG Laser' },
              { id: 'cryo', label: 'Cryosurgery' },
              { id: 'phenol', label: 'Phenol-Alcohol' },
            ]}
          />
          <div className="rounded-xl p-3.5 bg-[#FAF8F3] dark:bg-[#09183D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs space-y-1 text-[#0B1F4D] dark:text-[#FAF8F3]">
            <div>
              <strong>DOPI Score {dopiScore}:</strong>{' '}
              {['0: No clinical pigmentation (pink)', '1: Mild clinical pigmentation (light brown)', '2: Moderate pigmentation (medium brown / mixed)', '3: Heavy clinical pigmentation (deep brown / blue-black)'][dopiScore]}{' '}
              (Hedin Melanin Index scales 0–4).
            </div>
            <div>
              {depigMethod === 'scraping' && 'Surgical Scraping: Gold standard—predictable epithelial removal with #15 blade and fast uneventful healing.'}
              {depigMethod === 'bur' && 'Bur Abrasion: Diamond round bur under copious saline irrigation; simple and low cost.'}
              {depigMethod === 'laser' && 'CO2 (epithelial peeling) & Er:YAG (brush-stroke): Precise ablation with hemostasis and minimal post-op pain.'}
              {depigMethod === 'cryo' && 'Cryosurgery: Liquid nitrogen freeze-thaw destroys melanocytes without bleeding or sutures.'}
              {depigMethod === 'phenol' && 'Phenol-Alcohol: Chemical cauterization—less predictable depth and soft-tissue burn risk.'}
            </div>
          </div>
        </Sandbox2DCard>
      </div>
    </div>
  );
};
