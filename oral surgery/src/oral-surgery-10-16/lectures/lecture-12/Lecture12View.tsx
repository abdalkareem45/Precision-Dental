import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport } from '../../components/ThreeViewport';
import { createContactShadow, createMandibleBase, createTrabecularBoneTexture } from '../../utils/threeHelpers';

interface Props {
  isDark: boolean;
  section?: 'all' | '3d' | '2d';
}

type OralSubsiteId =
  | 'tongue'
  | 'fom'
  | 'buccal'
  | 'lip'
  | 'mandible'
  | 'palate'
  | 'rmt';

const SUBSITES: Array<{ id: OralSubsiteId; name: string; notes: string }> = [
  { id: 'tongue', name: 'Oral Tongue (Ant 2/3)', notes: 'Most common subsite; rich lymphatics; high nodal metastasis propensity.' },
  { id: 'fom', name: 'Floor of Mouth', notes: 'Dependent pooling site for tobacco + alcohol toxins; common primary OSCC.' },
  { id: 'buccal', name: 'Buccal Mucosa', notes: '10% US vs 41% India; adjacent to buccinator, buccal space, parotid & alveoli.' },
  { id: 'lip', name: 'Mucosal Lip', notes: 'Anterior boundary at vermillion-cutaneous junction; perifacial/buccinator nodal risk.' },
  { id: 'mandible', name: 'Mandibular Gingiva & Ridge', notes: 'GBS lesions invade periosteum, cortex, or marrow (T4a if through cortical bone).' },
  { id: 'palate', name: 'Maxillary Gingiva & Hard Palate', notes: 'Posterosuperior boundary at hard/soft palate junction; sinus invasion = T4a.' },
  { id: 'rmt', name: 'Retromolar Trigone', notes: 'Frequently invades mandible, maxilla, or pterygoid column (upstages to T4).' },
];

interface NeckLevelInfo {
  id: string;
  label: string;
  landmarks: string;
  clinicalNote: string;
}

const NECK_LEVELS: NeckLevelInfo[] = [
  {
    id: 'IA',
    label: 'Level IA (Submental)',
    landmarks: 'Anterior belly of digastric (lateral), Hyoid bone (inferior), Mandibular symphysis (superior).',
    clinicalNote: 'First echelon for anterior floor of mouth, lower lip, and anterior mandibular alveolus.',
  },
  {
    id: 'IB',
    label: 'Level IB (Submandibular)',
    landmarks: 'Ant & post digastric bellies, mandible body (superior), stylohyoid (posterior). Contains submandibular gland.',
    clinicalNote: 'Gland removed for clearance. Modify dissection for perifacial/buccinator nodes in lip/cheek primaries.',
  },
  {
    id: 'IIA',
    label: 'Level IIA (Upper Jugular Ant)',
    landmarks: 'Upper 1/3 IJV; carotid bifurcation / inferior hyoid (inferior) to skull base (superior); anterior to CN XI.',
    clinicalNote: 'Major first-echelon basin for oral tongue and posterior oral cavity.',
  },
  {
    id: 'IIB',
    label: 'Level IIB (Upper Jugular Post)',
    landmarks: 'Separated from IIA by Spinal Accessory Nerve (CN XI); lateral border posterior SCM.',
    clinicalNote: '7% metastasis rate in pure OSCC; weigh dissection against CN XI shoulder morbidity.',
  },
  {
    id: 'III',
    label: 'Level III (Middle Jugular)',
    landmarks: 'Middle 1/3 IJV; hyoid / carotid bifurcation (superior) to omohyoid / cricoid lower border (inferior).',
    clinicalNote: 'Inferior limit of classic Supraomohyoid Selective Neck Dissection (Levels I–III) for cN0 OSCC.',
  },
  {
    id: 'IV',
    label: 'Level IV (Lower Jugular)',
    landmarks: 'Lower 1/3 IJV; omohyoid / cricoid arch (superior) to clavicle (inferior).',
    clinicalNote: 'Debated for cN0; low overall skip rate, though up to 10–12% in tongue primaries.',
  },
  {
    id: 'V',
    label: 'Level V (Posterior Triangle VA/VB)',
    landmarks: 'Anterior trapezius (posterior), posterior SCM (anterior), clavicle (inferior). Cricoid divides VA & VB.',
    clinicalNote: 'Very rare metastasis for OSCC primaries; VB includes supraclavicular / Virchow sentinel node.',
  },
];

export const Lecture12View: React.FC<Props> = ({ isDark, section = 'all' }) => {
  // 3D Sandbox 1: DOI & Subsites
  const [subsite, setSubsite] = useState<OralSubsiteId>('tongue');
  const [tumorWidthCm, setTumorWidthCm] = useState<number>(1.5);
  const [doiMm, setDoiMm] = useState<number>(7);
  const [exophyticMm, setExophyticMm] = useState<number>(2);
  const [boneExtension, setBoneExtension] = useState<'none' | 'superficial' | 't4a' | 't4b'>('none');

  const doiRef = useRef({ subsite, tumorWidthCm, doiMm, exophyticMm, boneExtension });
  doiRef.current = { subsite, tumorWidthCm, doiMm, exophyticMm, boneExtension };
  const doiSyncRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    doiSyncRef.current?.();
  }, [subsite, tumorWidthCm, doiMm, exophyticMm, boneExtension]);

  const computedTStage = useMemo(() => {
    if (boneExtension === 't4b') return 'T4b (Masticator space / pterygoid plates / skull base / ICA)';
    if (boneExtension === 't4a') return 'T4a (Through cortical bone, maxillary sinus, or facial skin)';
    if (tumorWidthCm <= 2 && doiMm <= 5) return 'T1 (≤ 2 cm AND DOI ≤ 5 mm)';
    if ((tumorWidthCm <= 2 && doiMm > 5 && doiMm <= 10) || (tumorWidthCm > 2 && tumorWidthCm <= 4 && doiMm <= 10)) {
      return 'T2 (≤ 2 cm with DOI > 5 mm, OR > 2–4 cm with DOI ≤ 10 mm)';
    }
    if ((tumorWidthCm > 2 && tumorWidthCm <= 4 && doiMm > 10) || (tumorWidthCm > 4 && doiMm <= 10)) {
      return 'T3 (> 2–4 cm with DOI > 10 mm, OR > 4 cm with DOI ≤ 10 mm)';
    }
    return 'T3/T4a (> 4 cm with DOI > 10 mm)';
  }, [boneExtension, tumorWidthCm, doiMm]);

  // 3D Sandbox 2: Cervical Lymph Node Levels
  const [activeNeckLevel, setActiveNeckLevel] = useState<string>('IIA');
  const [showEne, setShowEne] = useState<boolean>(false);
  const [highlightCnXI, setHighlightCnXI] = useState<boolean>(true);

  const neckRef = useRef({ activeNeckLevel, showEne, highlightCnXI });
  neckRef.current = { activeNeckLevel, showEne, highlightCnXI };
  const neckSyncRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    neckSyncRef.current?.();
  }, [activeNeckLevel, showEne, highlightCnXI]);

  const activeNeckInfo = useMemo(
    () => NECK_LEVELS.find((l) => l.id === activeNeckLevel) || NECK_LEVELS[0],
    [activeNeckLevel]
  );

  // 2D Sandbox 1: AJCC 8th Edition Table 81.1 TNM Stage Group Calculator
  const [tCat, setTCat] = useState<'Tis' | 'T1' | 'T2' | 'T3' | 'T4a' | 'T4b'>('T2');
  const [nCat, setNCat] = useState<'N0' | 'N1' | 'N2a' | 'N2b' | 'N2c' | 'N3a' | 'N3b'>('N0');
  const [mCat, setMCat] = useState<'M0' | 'M1'>('M0');

  const stageGroup = useMemo(() => {
    if (mCat === 'M1') return 'Stage IVC (Any T, Any N, M1)';
    if (tCat === 'T4b' || nCat === 'N3a' || nCat === 'N3b') {
      return 'Stage IVB (T4b Any N M0, or Any T N3 M0)';
    }
    if (tCat === 'T4a' || nCat === 'N2a' || nCat === 'N2b' || nCat === 'N2c') {
      return 'Stage IVA (T4a N0–N2 M0, or T1–T3 N2 M0)';
    }
    if (tCat === 'T3' || nCat === 'N1') {
      return 'Stage III (T3 N0 M0, or T1–T3 N1 M0)';
    }
    if (tCat === 'T2' && nCat === 'N0') return 'Stage II (T2 N0 M0)';
    if (tCat === 'T1' && nCat === 'N0') return 'Stage I (T1 N0 M0)';
    return 'Stage 0 (Tis N0 M0)';
  }, [tCat, nCat, mCat]);

  // 2D Sandbox 2: Etiology & Risk Multipliers
  const [smoking, setSmoking] = useState(true);
  const [betelNut, setBetelNut] = useState(false);
  const [alcohol, setAlcohol] = useState(true);
  const [ecig, setEcig] = useState(false);
  const [osmf, setOsmf] = useState(false);

  // 2D Sandbox 3: Imaging & Biopsy Zone
  const [imagingModality, setImagingModality] = useState<'ct' | 'mri' | 'pet'>('mri');
  const [biopsyZone, setBiopsyZone] = useState<'center' | 'margin' | 'deep'>('deep');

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
          {/* 3D SANDBOX 1: Subsites & DOI Cutaway */}
      <ThreeViewport
        title="3D AJCC Oral Subsites & Depth of Invasion (DOI) Cutaway"
        subtitle="Differentiate Depth of Invasion from Exophytic Thickness & inspect cortical bone upstaging"
        isDark={isDark}
        animated={false}
        presets={[
          { id: 'cutaway', label: 'DOI Cross-Section', position: [4.8, 3.2, 5.4], target: [0, 0, 0] },
          { id: 'top', label: 'Subsite Surface', position: [0.2, 6.2, 3.2], target: [0, 0, 0] },
          { id: 'side', label: 'Invasion Profile', position: [6.4, 0.8, 0.4], target: [0, -0.2, 0] },
        ]}
        legendItems={[
          { color: '#E89B9B', label: 'Basement Membrane / Oral Mucosa' },
          { color: '#DC2626', label: 'OSCC Tumor Invasion Volume (DOI)' },
          { color: '#F59E0B', label: 'Exophytic Growth (Verrucous pattern)' },
          { color: '#E9DEC8', label: 'Cortical & Medullary Bone' },
        ]}
        statusReadout={
          <div>
            <div className="font-semibold text-[#1B3A8C] dark:text-[#DFB860]">
              {SUBSITES.find((s) => s.id === subsite)?.name} · Width {tumorWidthCm.toFixed(1)} cm · DOI {doiMm} mm
            </div>
            <div className="mt-0.5 text-[11px] font-semibold">{computedTStage}</div>
          </div>
        }
        fallbackDescription="3D cutaway of oral mucosa, basement membrane, submucosa, muscle, and cortical/medullary bone comparing Depth of Invasion (DOI) vs exophytic thickness and AJCC 8th Edition T-stage."
        onBuildScene={({ scene, requestRender }) => {
          const root = new THREE.Group();
          scene.add(root);
          root.add(createContactShadow(4.5, 0.24));

          // Cortical & medullary bone base
          const boneMat = new THREE.MeshStandardMaterial({
            map: createTrabecularBoneTexture(),
            roughness: 0.72,
          });
          const boneBlock = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.05, 3.2), boneMat);
          boneBlock.position.set(0, -1.15, 0);
          root.add(boneBlock);

          // Cortical rim layer
          const cortexMat = new THREE.MeshStandardMaterial({ color: 0xf1eadb, roughness: 0.55 });
          const cortex = new THREE.Mesh(new THREE.BoxGeometry(4.82, 0.22, 3.22), cortexMat);
          cortex.position.set(0, -0.52, 0);
          root.add(cortex);

          // Muscular / submucosal bed
          const muscleMat = new THREE.MeshStandardMaterial({ color: 0xb93848, roughness: 0.5 });
          const muscle = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.75, 3.2), muscleMat);
          muscle.position.set(0, -0.05, 0);
          root.add(muscle);

          // Oral Epithelium + Basement Membrane plane
          const epiMat = new THREE.MeshPhysicalMaterial({
            color: 0xea9a9d,
            roughness: 0.35,
            clearcoat: 0.4,
          });
          const epi = new THREE.Mesh(new THREE.BoxGeometry(4.82, 0.26, 3.22), epiMat);
          epi.position.set(0, 0.45, 0);
          root.add(epi);

          // Reference Basement Membrane horizon line
          const bmLine = new THREE.Mesh(
            new THREE.BoxGeometry(4.86, 0.04, 3.26),
            new THREE.MeshBasicMaterial({ color: 0x1b3a8c })
          );
          bmLine.position.set(0, 0.32, 0);
          root.add(bmLine);

          // Endophytic DOI Cone/Hemisphere penetrating downward from basement membrane
          const doiMat = new THREE.MeshPhysicalMaterial({
            color: 0xdc2626,
            emissive: 0x7f1d1d,
            emissiveIntensity: 0.35,
            roughness: 0.38,
            clearcoat: 0.5,
          });
          const doiMesh = new THREE.Mesh(new THREE.SphereGeometry(0.6, 28, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), doiMat);
          doiMesh.position.set(0, 0.32, 0);
          root.add(doiMesh);

          // Exophytic component above basement membrane
          const exoMat = new THREE.MeshStandardMaterial({
            color: 0xf59e0b,
            roughness: 0.6,
          });
          const exoMesh = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), exoMat);
          exoMesh.position.set(0, 0.55, 0);
          root.add(exoMesh);

          const syncVisuals = () => {
            const st = doiRef.current;
            const wScale = st.tumorWidthCm / 1.8;
            const dScale = Math.max(0.25, st.doiMm / 5.5);
            const eScale = Math.max(0.1, st.exophyticMm / 5.0);

            doiMesh.scale.set(wScale, dScale, wScale);
            exoMesh.scale.set(wScale * 0.95, eScale, wScale * 0.95);
            exoMesh.visible = st.exophyticMm > 0;

            if (st.boneExtension === 't4a' || st.boneExtension === 't4b') {
              cortexMat.color.setHex(0xef4444);
              doiMesh.scale.y = Math.max(dScale, 2.3);
            } else if (st.boneExtension === 'superficial') {
              cortexMat.color.setHex(0xf59e0b);
            } else {
              cortexMat.color.setHex(0xf1eadb);
            }
            requestRender();
          };

          doiSyncRef.current = syncVisuals;
          syncVisuals();

          return {
            onDispose: () => {
              doiSyncRef.current = null;
            },
          };
        }}
        renderControls={() => (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {SUBSITES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSubsite(s.id)}
                  className={`px-2.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                    subsite === s.id
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                      : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>Greatest Width</span>
                  <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#DFB860]">{tumorWidthCm.toFixed(1)} cm</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={5.0}
                  step={0.1}
                  value={tumorWidthCm}
                  onChange={(e) => setTumorWidthCm(Number(e.target.value))}
                  className="pd-slider w-full"
                  aria-label="Tumor greatest width in cm"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>Depth of Invasion (DOI)</span>
                  <span className="font-mono-tabular text-rose-600 dark:text-rose-400">{doiMm} mm</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={15}
                  step={1}
                  value={doiMm}
                  onChange={(e) => setDoiMm(Number(e.target.value))}
                  className="pd-slider w-full"
                  aria-label="Depth of invasion in mm"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>Exophytic Height (Thickness only)</span>
                  <span className="font-mono-tabular text-amber-700 dark:text-amber-400">{exophyticMm} mm</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10}
                  step={1}
                  value={exophyticMm}
                  onChange={(e) => setExophyticMm(Number(e.target.value))}
                  className="pd-slider w-full"
                  aria-label="Exophytic thickness in mm"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E6E8EC] dark:border-[#1B3166]">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'none', label: 'No Bone Invasion' },
                  { id: 'superficial', label: 'Superficial Socket Erosion Alone (Not T4)' },
                  { id: 't4a', label: 'Through Cortical Bone / Sinus (T4a)' },
                  { id: 't4b', label: 'Pterygoid / Masticator / Skull Base (T4b)' },
                ].map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBoneExtension(b.id as typeof boneExtension)}
                    className={`px-2.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                      boneExtension === b.id
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                        : 'bg-[#FAF8F3] dark:bg-[#081536] border border-[#D4D8E2] dark:border-[#243E7E]'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
              <span className="text-xs text-[#475569] dark:text-[#94A3B8]">
                {SUBSITES.find((s) => s.id === subsite)?.notes}
              </span>
            </div>
          </div>
        )}
      />

      {/* 3D SANDBOX 2: Cervical Lymph Node Levels I-VII */}
      <ThreeViewport
        title="3D Cervical Lymph Node Levels (I–VII) & Surgical Landmarks"
        subtitle="Inspect nodal basins, Internal Jugular Vein, CN XI (IIA vs IIB) & Extranodal Extension (ENE+)"
        isDark={isDark}
        animated={false}
        presets={[
          { id: 'lateral', label: 'Right Neck Lateral', position: [5.5, 1.8, 5.2], target: [0, -0.3, 0] },
          { id: 'anterior', label: 'Submental (IA/IB)', position: [0.3, 1.5, 6.8], target: [0, 0.4, 0] },
          { id: 'posterior', label: 'Posterior Triangle (V)', position: [-5.4, 1.2, -3.5], target: [0, -0.5, 0] },
        ]}
        legendItems={[
          { color: '#E9DEC8', label: 'Mandible, Hyoid & Clavicle' },
          { color: '#2563EB', label: 'Internal Jugular Vein (IJV)' },
          { color: '#FACC15', label: 'Spinal Accessory Nerve (CN XI)' },
          { color: '#C9A24B', label: 'Selected Nodal Basin' },
          { color: '#DC2626', label: 'Extranodal Extension (ENE+ → N3b)' },
        ]}
        statusReadout={
          <div>
            <div className="font-semibold text-[#1B3A8C] dark:text-[#DFB860]">
              {activeNeckInfo.label} {showEne ? '· ENE (+) Clinically Overt → N3b' : ''}
            </div>
            <div className="mt-0.5 text-[11px]">{activeNeckInfo.landmarks}</div>
          </div>
        }
        fallbackDescription="3D anatomical neck model showing Mandible, Hyoid, Cricoid, Clavicle, Internal Jugular Vein, SCM, Trapezius, CN XI, and Cervical Lymph Node Levels IA, IB, IIA, IIB, III, IV, and V."
        onBuildScene={({ scene, requestRender }) => {
          const root = new THREE.Group();
          scene.add(root);
          root.add(createContactShadow(4.2, 0.24));

          // Mandible frame at top
          const boneMat = new THREE.MeshStandardMaterial({ color: 0xeae1cf, roughness: 0.62 });
          const mandible = createMandibleBase(boneMat);
          mandible.position.set(0, 1.35, 0);
          mandible.scale.set(0.85, 0.85, 0.85);
          root.add(mandible);

          // Hyoid bone & Cricoid ring & Clavicles
          const hyoid = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.07, 10, 20, Math.PI), boneMat);
          hyoid.rotation.x = Math.PI / 2;
          hyoid.position.set(0, 0.55, 0.5);
          root.add(hyoid);

          const cricoid = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.08, 12, 20), boneMat);
          cricoid.rotation.x = Math.PI / 2;
          cricoid.position.set(0, -0.45, 0.4);
          root.add(cricoid);

          const clavicleR = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.2, 12), boneMat);
          clavicleR.rotation.z = Math.PI / 2 - 0.15;
          clavicleR.position.set(1.15, -1.45, 0.25);
          root.add(clavicleR);

          // Internal Jugular Vein (IJV) on right neck
          const ijvMat = new THREE.MeshPhysicalMaterial({ color: 0x2563eb, roughness: 0.28, clearcoat: 0.6 });
          const ijv = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 2.85, 16), ijvMat);
          ijv.position.set(1.15, -0.05, 0.05);
          root.add(ijv);

          // Semi-transparent SCM silhouette
          const scmMat = new THREE.MeshStandardMaterial({
            color: 0xcf6a72,
            transparent: true,
            opacity: 0.28,
            roughness: 0.5,
          });
          const scm = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 3.0, 16), scmMat);
          scm.position.set(1.35, -0.1, -0.1);
          scm.rotation.z = 0.22;
          scm.rotation.x = 0.25;
          root.add(scm);

          // Spinal Accessory Nerve (CN XI) separating IIA and IIB and crossing Level V
          const cn11Curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(1.1, 1.15, -0.1),
            new THREE.Vector3(1.45, 0.55, -0.35),
            new THREE.Vector3(1.75, -0.35, -0.85),
          ]);
          const cn11Mat = new THREE.MeshStandardMaterial({
            color: 0xfacc15,
            emissive: 0xca8a04,
            emissiveIntensity: 0.35,
            roughness: 0.3,
          });
          const cn11Mesh = new THREE.Mesh(new THREE.TubeGeometry(cn11Curve, 24, 0.045, 8, false), cn11Mat);
          root.add(cn11Mesh);

          // Nodal Cluster Map
          const levelMeshes: Record<string, THREE.Mesh> = {};
          const levelPositions: Record<string, [number, number, number, number]> = {
            IA: [0, 0.88, 1.08, 0.24],
            IB: [0.85, 0.88, 0.72, 0.28],
            IIA: [1.18, 0.72, 0.15, 0.28],
            IIB: [1.38, 0.72, -0.45, 0.26],
            III: [1.18, -0.05, 0.08, 0.3],
            IV: [1.18, -0.95, 0.08, 0.3],
            V: [1.65, -0.65, -0.85, 0.34],
          };

          for (const [key, [x, y, z, r]] of Object.entries(levelPositions)) {
            const mat = new THREE.MeshPhysicalMaterial({
              color: 0x64748b,
              roughness: 0.35,
              clearcoat: 0.5,
            });
            const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 16), mat);
            m.position.set(x, y, z);
            m.scale.set(1.1, 1.25, 0.9);
            root.add(m);
            levelMeshes[key] = m;
          }

          // ENE Spiculated Halo around active node
          const eneHalo = new THREE.Mesh(
            new THREE.IcosahedronGeometry(0.45, 1),
            new THREE.MeshBasicMaterial({ color: 0xdc2626, wireframe: true })
          );
          root.add(eneHalo);

          const syncVisuals = () => {
            const { activeNeckLevel: lvl, showEne: ene, highlightCnXI: cn } = neckRef.current;
            cn11Mesh.visible = cn;

            for (const [key, mesh] of Object.entries(levelMeshes)) {
              const mat = mesh.material as THREE.MeshPhysicalMaterial;
              if (key === lvl) {
                mat.color.setHex(ene ? 0xdc2626 : 0xc9a24b);
                mat.emissive.setHex(ene ? 0x991b1b : 0x785b18);
                mat.emissiveIntensity = 0.45;
                mesh.scale.setScalar(1.3);
                eneHalo.position.copy(mesh.position);
              } else {
                mat.color.setHex(0x64748b);
                mat.emissive.setHex(0x000000);
                mat.emissiveIntensity = 0;
                mesh.scale.set(1.0, 1.15, 0.9);
              }
            }
            eneHalo.visible = ene;
            requestRender();
          };

          neckSyncRef.current = syncVisuals;
          syncVisuals();

          return {
            onDispose: () => {
              neckSyncRef.current = null;
            },
          };
        }}
        renderControls={() => (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {NECK_LEVELS.map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setActiveNeckLevel(lvl.id)}
                  className={`px-2.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                    activeNeckLevel === lvl.id
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                      : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
                  }`}
                >
                  {lvl.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E6E8EC] dark:border-[#1B3166] text-xs">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setShowEne((e) => !e)}
                  className={`px-3 py-1.5 font-semibold rounded-md cursor-pointer ${
                    showEne ? 'bg-rose-700 text-white' : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
                  }`}
                >
                  {showEne ? 'Extranodal Extension: ENE (+)' : 'Extranodal Extension: ENE (−)'}
                </button>
                <button
                  type="button"
                  onClick={() => setHighlightCnXI((c) => !c)}
                  className={`px-3 py-1.5 font-semibold rounded-md cursor-pointer ${
                    highlightCnXI
                      ? 'bg-[#C9A24B] text-[#061029]'
                      : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
                  }`}
                >
                  {highlightCnXI ? 'CN XI Nerve Visible' : 'Show CN XI Nerve'}
                </button>
              </div>
              <span className="text-[#475569] dark:text-[#94A3B8]">
                {activeNeckInfo.clinicalNote} (Note: ≥N1 lowers survival by ~50%; ~30% cN0 harbor occult metastasis)
              </span>
            </div>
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
          {/* 2D SANDBOX 1: AJCC 8th Edition Table 81.1 TNM Stage Calculator */}
      <div className="rounded-xl border border-[#D4D8E2] dark:border-[#1E3368] bg-white dark:bg-[#0B1B42] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-[#1B3A8C] dark:text-[#DFB860]">
              2D Interactive Sandbox 01 · AJCC 8th Edition Staging (Table 81.1)
            </div>
            <h3 className="font-display text-lg font-bold text-[#0B1F4D] dark:text-white">
              TNM Prognostic Stage Group Explorer
            </h3>
          </div>
          <div className="px-3.5 py-2 rounded-lg bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029] font-display text-sm font-bold">
            {stageGroup}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] p-3 space-y-2">
            <div className="text-xs font-bold text-[#0B1F4D] dark:text-white">T — Primary Tumor</div>
            <div className="flex flex-wrap gap-1.5">
              {(['Tis', 'T1', 'T2', 'T3', 'T4a', 'T4b'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTCat(t)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer ${
                    tCat === t
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                      : 'bg-white dark:bg-[#0B1B42] border border-[#D4D8E2] dark:border-[#243E7E]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] p-3 space-y-2">
            <div className="text-xs font-bold text-[#0B1F4D] dark:text-white">N — Regional Nodes (with ENE)</div>
            <div className="flex flex-wrap gap-1.5">
              {(['N0', 'N1', 'N2a', 'N2b', 'N2c', 'N3a', 'N3b'] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setNCat(n)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer ${
                    nCat === n
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                      : 'bg-white dark:bg-[#0B1B42] border border-[#D4D8E2] dark:border-[#243E7E]'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[#475569] dark:text-[#94A3B8]">
              N1: ≤3 cm ipsi ENE(−) · N2a: 3–6 cm ipsi · N2b: multiple ipsi ≤6 cm · N2c: bi/contra ≤6 cm · N3a: &gt;6 cm ENE(−) · N3b: Any node ENE(+)
            </p>
          </div>

          <div className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] p-3 space-y-2">
            <div className="text-xs font-bold text-[#0B1F4D] dark:text-white">M — Distant Metastasis</div>
            <div className="flex gap-2">
              {(['M0', 'M1'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMCat(m)}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded cursor-pointer ${
                    mCat === m
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                      : 'bg-white dark:bg-[#0B1B42] border border-[#D4D8E2] dark:border-[#243E7E]'
                  }`}
                >
                  {m === 'M0' ? 'M0 (No Distant Mets)' : 'M1 (Lungs / Bones)'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 2D SANDBOX 2: Etiology & Synergistic Risk Visualizer */}
      <div className="rounded-xl border border-[#D4D8E2] dark:border-[#1E3368] bg-white dark:bg-[#0B1B42] p-5 space-y-4">
        <div>
          <div className="text-xs font-medium text-[#1B3A8C] dark:text-[#DFB860]">
            2D Interactive Sandbox 02 · Epidemiology & Precancerous Conditions
          </div>
          <h3 className="font-display text-lg font-bold text-[#0B1F4D] dark:text-white">
            OSCC Carcinogenesis Risk Modulators & Field Cancerization Simulator
          </h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {[
            { label: 'Tobacco Smoking (6–8×)', active: smoking, toggle: () => setSmoking((v) => !v) },
            { label: 'Betel Nut + Smoking (123×)', active: betelNut, toggle: () => setBetelNut((v) => !v) },
            { label: 'Alcohol Synergy (Acetaldehyde)', active: alcohol, toggle: () => setAlcohol((v) => !v) },
            { label: 'E-Cigarettes (NNN / DNA breaks)', active: ecig, toggle: () => setEcig((v) => !v) },
            { label: 'OSMF Field Cancerization', active: osmf, toggle: () => setOsmf((v) => !v) },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.toggle}
              className={`px-3 py-2 text-xs font-semibold rounded-lg border text-left cursor-pointer ${
                item.active
                  ? 'border-[#C9A24B] bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                  : 'border-[#D4D8E2] dark:border-[#243E7E] bg-[#FAF8F3] dark:bg-[#071330] text-[#0B1F4D] dark:text-[#CBD5E1]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] p-4 text-xs text-[#334155] dark:text-[#CBD5E1] space-y-1.5">
          {smoking && <p>• <strong>Tobacco:</strong> &gt;300 carcinogenic chemicals; smokers are 6–8× more likely to develop oral cavity cancer.</p>}
          {betelNut && <p>• <strong>Betel Nut + Smoking:</strong> Reported 123-fold higher incidence of oral cavity cancer in individuals who smoke and chew betel nut.</p>}
          {alcohol && <p>• <strong>Alcohol Co-Risk:</strong> Ethanol breaks down to DNA-damaging acetaldehyde and solubilizes tobacco toxins into dependent zones (floor of mouth & lateral tongue).</p>}
          {ecig && <p>• <strong>E-Cigarettes:</strong> N-nitrosonornicotine (NNN) identified in saliva; induces DNA strand breaks independently of nicotine in vitro. (Note: 2004 meta-analysis showed no link with marijuana.)</p>}
          {osmf && <p>• <strong>OSMF & Field Cancerization:</strong> Entire oral mucosa becomes susceptible, producing second primaries at distant anatomical sites despite adequate first treatment. Precancerous lesions include leukoplakia, erythroplakia, CIS, and smoker’s palate.</p>}
          {!smoking && !betelNut && !alcohol && !ecig && !osmf && (
            <p>Select one or more risk factors above to inspect lecture-cited mechanisms. Additional factors: HPV-6/16 (controversial in oral cavity vs established in oropharynx), HSV-1, deficiencies of Vit A/folate/riboflavin/iodine/iron, poor oral hygiene, HIV/AIDS & transplant immunosuppression.</p>
          )}
        </div>
      </div>

      {/* 2D SANDBOX 3: Imaging & Biopsy Lab */}
      <div className="rounded-xl border border-[#D4D8E2] dark:border-[#1E3368] bg-white dark:bg-[#0B1B42] p-5 space-y-4">
        <div>
          <div className="text-xs font-medium text-[#1B3A8C] dark:text-[#DFB860]">
            2D Interactive Sandbox 03 · Pre-op Imaging & Biopsy Strategy
          </div>
          <h3 className="font-display text-lg font-bold text-[#0B1F4D] dark:text-white">
            CT vs. MRI vs. PET-CT Selector & Diagnostic Biopsy Zone Tester
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-3">
            <div className="flex gap-1.5">
              {[
                { id: 'ct', label: 'CT w/ Contrast' },
                { id: 'mri', label: 'MRI' },
                { id: 'pet', label: 'PET-CT' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setImagingModality(m.id as typeof imagingModality)}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                    imagingModality === m.id
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                      : 'bg-white dark:bg-[#0B1B42] border border-[#D4D8E2] dark:border-[#243E7E]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <div className="text-xs text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
              {imagingModality === 'ct' &&
                'Most commonly employed gold standard for primary tumor, nodal basins, and superior cortical bone erosion detail. Limitation: heavy dental restorations create CT streak artifacts obscuring the primary.'}
              {imagingModality === 'mri' &&
                'Superior soft-tissue resolution (especially tongue tumors), avoids dental restoration artifact, and is the ONLY modality able to evaluate bone marrow signal changes.'}
              {imagingModality === 'pet' &&
                'Limited routine initial role due to cost; primary indications are detecting an unknown primary prior to targeted biopsy and post-radiotherapy evaluation of the neck.'}
            </div>
          </div>

          <div className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-3">
            <div className="flex gap-1.5">
              {[
                { id: 'center', label: 'Central Ulcer Bed' },
                { id: 'margin', label: 'Peripheral Margin' },
                { id: 'deep', label: 'Deep Representative Incisional' },
              ].map((z) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setBiopsyZone(z.id as typeof biopsyZone)}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                    biopsyZone === z.id
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                      : 'bg-white dark:bg-[#0B1B42] border border-[#D4D8E2] dark:border-[#243E7E]'
                  }`}
                >
                  {z.label}
                </button>
              ))}
            </div>
            <div className="text-xs text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
              {biopsyZone === 'center' &&
                'Risk: Central regions frequently show only necrosis or inflammation, yielding false-negative histology. Take multiple biopsies in large lesions.'}
              {biopsyZone === 'margin' &&
                'Note: Margins often show dysplasia only. While older teaching required adjacent normal mucosa, this is NOT necessary for lesions highly suspicious for carcinoma.'}
              {biopsyZone === 'deep' &&
                'Optimal Strategy (after 2-week persistence rule): Ensure adequate depth to capture true Depth of Invasion (DOI), which dictates T-stage and elective neck dissection. Avoid premature excisional biopsy by referring provider that obscures primary site.'}
            </div>
          </div>
        </div>
      </div>
        </section>
      )}
    </div>
  );
};
