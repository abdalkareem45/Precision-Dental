import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport } from '../../components/ThreeViewport';
import { createContactShadow, createMandibleBase } from '../../utils/threeHelpers';

interface Props {
  isDark: boolean;
  section?: 'all' | '3d' | '2d';
}

type MarginStatus = 'clear' | 'close' | 'positive';
type DissectionType = 'rnd' | 'mrnd1' | 'mrnd2' | 'mrnd3' | 'snd13' | 'snd14' | 'extended';

const DISSECTION_INFO: Record<
  DissectionType,
  {
    name: string;
    levels: string;
    preserveIJV: boolean;
    preserveSCM: boolean;
    preserveCN11: boolean;
    extraRemoved: boolean;
    notes: string;
  }
> = {
  rnd: {
    name: 'Radical Neck Dissection (RND — Crile 1905)',
    levels: 'Levels I–V',
    preserveIJV: false,
    preserveSCM: false,
    preserveCN11: false,
    extraRemoved: false,
    notes: 'Removes ipsilateral nodes Levels I–V + IJV + SCM + CN XI. Used in N+ neck with gross involvement; carries painful shoulder syndrome morbidity.',
  },
  mrnd1: {
    name: 'MRND Type I',
    levels: 'Levels I–V (1 nonlymphatic preserved)',
    preserveIJV: false,
    preserveSCM: false,
    preserveCN11: true,
    extraRemoved: false,
    notes: 'Removes Levels I–V while preserving 1 structure (commonly Spinal Accessory Nerve CN XI to prevent painful shoulder syndrome).',
  },
  mrnd2: {
    name: 'MRND Type II',
    levels: 'Levels I–V (2 nonlymphatics preserved)',
    preserveIJV: true,
    preserveSCM: false,
    preserveCN11: true,
    extraRemoved: false,
    notes: 'Removes Levels I–V while preserving 2 structures (e.g., CN XI + IJV). Preserved structures must be named.',
  },
  mrnd3: {
    name: 'MRND Type III',
    levels: 'Levels I–V (All 3 preserved)',
    preserveIJV: true,
    preserveSCM: true,
    preserveCN11: true,
    extraRemoved: false,
    notes: 'Removes Levels I–V while preserving CN XI, IJV, and SCM.',
  },
  snd13: {
    name: 'Selective Neck Dissection (Levels I–III)',
    levels: 'Levels I–III (formerly Supraomohyoid)',
    preserveIJV: true,
    preserveSCM: true,
    preserveCN11: true,
    extraRemoved: false,
    notes: 'Standard elective neck dissection for cN0 oral cavity cancer; Shah et al. showed eradication of occult metastasis in 95% of patients.',
  },
  snd14: {
    name: 'Selective Neck Dissection (Levels I–IV)',
    levels: 'Levels I–IV (Extended Supraomohyoid)',
    preserveIJV: true,
    preserveSCM: true,
    preserveCN11: true,
    extraRemoved: false,
    notes: 'Includes Level IV to address the 10–12% risk of skip metastases to Level IV in oral tongue OSCC.',
  },
  extended: {
    name: 'Extended Neck Dissection',
    levels: 'Levels I–V + Additional Nodes / Structures',
    preserveIJV: false,
    preserveSCM: false,
    preserveCN11: false,
    extraRemoved: true,
    notes: 'Removes additional lymph node groups (e.g., mediastinal) and/or nonlymphatic structures (carotid artery, hypoglossal nerve).',
  },
};

export const Lecture13View: React.FC<Props> = ({ isDark, section = 'all' }) => {
  // 3D Sandbox 1: Margin Mapping & Field Cancerization
  const [marginCm, setMarginCm] = useState<number>(1.2);
  const [marginStatus, setMarginStatus] = useState<MarginStatus>('clear');
  const [showFieldFoci, setShowFieldFoci] = useState<boolean>(true);

  const marginRef = useRef({ marginCm, marginStatus, showFieldFoci });
  marginRef.current = { marginCm, marginStatus, showFieldFoci };
  const marginSyncRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    marginSyncRef.current?.();
  }, [marginCm, marginStatus, showFieldFoci]);

  // 3D Sandbox 2: Neck Dissection
  const [dissection, setDissection] = useState<DissectionType>('snd13');
  const dissectionRef = useRef(dissection);
  dissectionRef.current = dissection;
  const dissectionSyncRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    dissectionSyncRef.current?.();
  }, [dissection]);

  // 2D Sandbox 1: Radiotherapy & Dose Converter
  const [grayInput, setGrayInput] = useState<number>(60);
  const [fractionMode, setFractionMode] = useState<'standard' | 'accelerated' | 'hyper' | 'imrt' | 'brachy'>('imrt');
  const [dnaMode, setDnaMode] = useState<'indirect' | 'direct'>('indirect');

  // 2D Sandbox 2: Chemotherapy Kinetics
  const [chemoIntent, setChemoIntent] = useState<'neoadjuvant' | 'adjuvant' | 'palliative'>('adjuvant');
  const [chemoAgent, setChemoAgent] = useState<'cisplatin' | 'carboplatin' | 'antimetabolite'>('cisplatin');

  // 2D Sandbox 3: Tongue vs Buccal Subsite Explorer
  const [siteTab, setSiteTab] = useState<'tongue' | 'buccal'>('tongue');
  const [defectSize, setDefectSize] = useState<'small' | 'moderate' | 'large'>('large');

  const dInfo = DISSECTION_INFO[dissection];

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
          {/* 3D SANDBOX 1: Surgical Margin Mapping & Field Cancerization */}
      <ThreeViewport
        title="3D Surgical Margin Mapping, Frozen Sections & Field Cancerization"
        subtitle="Inspect 1–1.5 cm excision margins, oriented frozen strips & Slaughter multifocal dysplasia"
        isDark={isDark}
        animated={false}
        presets={[
          { id: 'specimen', label: 'Resection Specimen', position: [4.6, 4.2, 5.0], target: [0, 0, 0] },
          { id: 'deep', label: 'Deep Margin Plane', position: [5.5, 0.8, 1.5], target: [0, -0.2, 0] },
          { id: 'top', label: 'Mucosal Map', position: [0.1, 6.8, 1.4], target: [0, 0, 0] },
        ]}
        legendItems={[
          { color: '#DC2626', label: 'Primary OSCC Tumor' },
          { color: '#22C55E', label: '1–1.5 cm Clear Surgical Cuff' },
          { color: '#F59E0B', label: 'Oriented Frozen-Section Strips' },
          { color: '#A855F7', label: 'Field Cancerization / p53 Premalignant Foci' },
        ]}
        statusReadout={
          <div>
            <div className="font-semibold text-[#1B3A8C] dark:text-[#DFB860]">
              Excision Cuff: {marginCm.toFixed(1)} cm · Margin Status: {marginStatus.toUpperCase()}
            </div>
            <div className="mt-0.5 text-[11px]">
              {marginStatus === 'clear'
                ? 'Adequate 1–1.5 cm cuff; histologic risk assessment still guides prognosis'
                : marginStatus === 'close'
                  ? 'Close margin (<5 mm): consider adjuvant PORT if poor histologic factors present'
                  : 'Positive margin: correlates with PNI/LVI aggressiveness; favors multimodality therapy over re-excision alone'}
            </div>
          </div>
        }
        fallbackDescription="3D surgical resection block showing primary oral carcinoma, 1-1.5 cm peripheral surgical margin cuff, deep margin plane, oriented frozen-section tissue strips, and field cancerization foci."
        onBuildScene={({ scene, requestRender }) => {
          const root = new THREE.Group();
          scene.add(root);
          root.add(createContactShadow(4.5, 0.24));

          // Host mucosal bed
          const hostBed = new THREE.Mesh(
            new THREE.BoxGeometry(5.8, 0.65, 4.2),
            new THREE.MeshStandardMaterial({ color: 0xdf8f95, roughness: 0.45 })
          );
          hostBed.position.set(0, -0.55, 0);
          root.add(hostBed);

          // Resected specimen margin block
          const cuffMat = new THREE.MeshPhysicalMaterial({
            color: 0x22c55e,
            transparent: true,
            opacity: 0.36,
            roughness: 0.2,
            depthWrite: false,
          });
          const cuffBlock = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.45, 0.72, 32), cuffMat);
          cuffBlock.position.set(0, 0.12, 0);
          root.add(cuffBlock);

          // Primary tumor mass
          const tumorMat = new THREE.MeshPhysicalMaterial({
            color: 0xdc2626,
            roughness: 0.45,
            clearcoat: 0.4,
          });
          const tumor = new THREE.Mesh(new THREE.SphereGeometry(0.68, 24, 18), tumorMat);
          tumor.scale.set(1.15, 0.68, 1.0);
          tumor.position.set(0, 0.22, 0);
          root.add(tumor);

          // 4 Oriented Frozen-section peripheral mucosal strips + 1 deep strip
          const stripMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 });
          const strips: THREE.Mesh[] = [];
          const dirs: Array<[number, number]> = [
            [1.65, 0],
            [-1.65, 0],
            [0, 1.65],
            [0, -1.65],
          ];
          for (const [dx, dz] of dirs) {
            const s = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.55), stripMat);
            s.position.set(dx, 0.38, dz);
            if (dx === 0) s.rotation.y = Math.PI / 2;
            root.add(s);
            strips.push(s);
          }
          const deepStrip = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.08, 24), stripMat);
          deepStrip.position.set(0, -0.22, 0);
          root.add(deepStrip);

          // Distant Field Cancerization foci (Slaughter 1953: 11% multifocal, 52% p53)
          const fieldGroup = new THREE.Group();
          const fociMat = new THREE.MeshStandardMaterial({
            color: 0xa855f7,
            emissive: 0x7e22ce,
            emissiveIntensity: 0.35,
          });
          const fociCoords: Array<[number, number, number]> = [
            [-2.25, -0.18, 1.3],
            [2.15, -0.18, -1.2],
            [2.05, -0.18, 1.45],
          ];
          for (const [fx, fy, fz] of fociCoords) {
            const f = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), fociMat);
            f.scale.set(1.2, 0.45, 1.2);
            f.position.set(fx, fy, fz);
            fieldGroup.add(f);
          }
          root.add(fieldGroup);

          const syncVisuals = () => {
            const st = marginRef.current;
            const radiusScale = st.marginCm / 1.2;
            cuffBlock.scale.set(radiusScale, 1, radiusScale);

            if (st.marginStatus === 'clear') {
              cuffMat.color.setHex(0x22c55e);
              tumor.scale.set(1.1, 0.65, 1.0);
            } else if (st.marginStatus === 'close') {
              cuffMat.color.setHex(0xf59e0b);
              tumor.scale.set(1.38, 0.72, 1.32);
            } else {
              cuffMat.color.setHex(0xef4444);
              tumor.scale.set(1.75, 0.78, 1.68);
            }

            const stripDist = 1.55 * radiusScale + 0.14;
            strips[0].position.x = stripDist;
            strips[1].position.x = -stripDist;
            strips[2].position.z = stripDist;
            strips[3].position.z = -stripDist;

            fieldGroup.visible = st.showFieldFoci;
            requestRender();
          };

          marginSyncRef.current = syncVisuals;
          syncVisuals();

          return {
            onDispose: () => {
              marginSyncRef.current = null;
            },
          };
        }}
        renderControls={() => (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span>Normal Tissue Excision Cuff</span>
                <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#DFB860]">
                  {marginCm.toFixed(1)} cm
                </span>
              </div>
              <input
                type="range"
                min={0.3}
                max={2.0}
                step={0.1}
                value={marginCm}
                onChange={(e) => setMarginCm(Number(e.target.value))}
                className="pd-slider w-full"
                aria-label="Normal tissue excision margin in cm"
              />
            </div>

            <div>
              <div className="text-xs font-semibold mb-1.5">Pathologic Margin Status</div>
              <div className="flex gap-1.5">
                {(['clear', 'close', 'positive'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setMarginStatus(st)}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-md capitalize cursor-pointer ${
                      marginStatus === st
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold mb-1.5">Slaughter Field Cancerization (1953)</div>
              <button
                type="button"
                onClick={() => setShowFieldFoci((v) => !v)}
                className={`w-full py-1.5 px-3 text-xs font-semibold rounded-md cursor-pointer ${
                  showFieldFoci
                    ? 'bg-purple-700 text-white'
                    : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
                }`}
              >
                {showFieldFoci ? 'Multifocal Dysplasia / p53 Foci Shown (11% / 52%)' : 'Show Field Cancerization Foci'}
              </button>
            </div>
          </div>
        )}
      />

      {/* 3D SANDBOX 2: Neck Dissection Classification */}
      <ThreeViewport
        title="3D Neck Dissection Classification (RND, MRND Types I–III, SND I–III / I–IV)"
        subtitle="Compare removed nodal levels vs. preservation of IJV, SCM, and Spinal Accessory Nerve (CN XI)"
        isDark={isDark}
        animated={false}
        presets={[
          { id: 'lat', label: 'Neck Dissection Field', position: [5.4, 1.8, 5.4], target: [0, -0.2, 0] },
          { id: 'ant', label: 'Anterior View', position: [0.3, 1.4, 7.0], target: [0, -0.1, 0] },
        ]}
        legendItems={[
          { color: '#2563EB', label: 'Internal Jugular Vein (IJV)' },
          { color: '#CF6A72', label: 'Sternocleidomastoid (SCM)' },
          { color: '#FACC15', label: 'Spinal Accessory Nerve (CN XI)' },
          { color: '#94A3B8', label: 'Preserved Nodal Basin' },
          { color: '#DC2626', label: 'Resected / Dissected Region' },
        ]}
        statusReadout={
          <div>
            <div className="font-semibold text-[#1B3A8C] dark:text-[#DFB860]">{dInfo.name}</div>
            <div className="mt-0.5 text-[11px]">
              Dissected: {dInfo.levels} · IJV: {dInfo.preserveIJV ? 'Preserved' : 'Sacrificed'} · SCM:{' '}
              {dInfo.preserveSCM ? 'Preserved' : 'Sacrificed'} · CN XI:{' '}
              {dInfo.preserveCN11 ? 'Preserved' : 'Sacrificed'}
            </div>
          </div>
        }
        fallbackDescription="3D surgical neck dissection model showing removal or preservation of cervical levels I-V and nonlymphatic structures (IJV, SCM, and CN XI)."
        onBuildScene={({ scene, requestRender }) => {
          const root = new THREE.Group();
          scene.add(root);
          root.add(createContactShadow(4.2, 0.24));

          const boneMat = new THREE.MeshStandardMaterial({ color: 0xeae1cf, roughness: 0.65 });
          const mandible = createMandibleBase(boneMat);
          mandible.position.set(0, 1.35, 0);
          mandible.scale.set(0.85, 0.85, 0.85);
          root.add(mandible);

          const clavicle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.3, 12), boneMat);
          clavicle.rotation.z = Math.PI / 2 - 0.15;
          clavicle.position.set(1.15, -1.45, 0.25);
          root.add(clavicle);

          // 3 Key Nonlymphatic Structures
          const ijvMat = new THREE.MeshPhysicalMaterial({ color: 0x2563eb, roughness: 0.3, transparent: true, opacity: 1 });
          const ijv = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 2.85, 16), ijvMat);
          ijv.position.set(1.1, -0.05, 0.08);
          root.add(ijv);

          const scmMat = new THREE.MeshStandardMaterial({ color: 0xcf6a72, roughness: 0.5, transparent: true, opacity: 0.85 });
          const scm = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 3.0, 16), scmMat);
          scm.position.set(1.42, -0.1, -0.08);
          scm.rotation.z = 0.22;
          scm.rotation.x = 0.24;
          root.add(scm);

          const cn11Curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(1.1, 1.15, -0.1),
            new THREE.Vector3(1.45, 0.55, -0.35),
            new THREE.Vector3(1.75, -0.35, -0.85),
          ]);
          const cn11Mat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, transparent: true, opacity: 1 });
          const cn11 = new THREE.Mesh(new THREE.TubeGeometry(cn11Curve, 24, 0.05, 8, false), cn11Mat);
          root.add(cn11);

          // Extended structures (Carotid + Mediastinal node)
          const extendedNode = new THREE.Mesh(
            new THREE.SphereGeometry(0.28, 16, 14),
            new THREE.MeshStandardMaterial({ color: 0xdc2626, wireframe: true })
          );
          extendedNode.position.set(0.65, -1.85, 0.2);
          root.add(extendedNode);

          // Nodal levels I..V
          const levelMeshes: Record<string, THREE.Mesh> = {};
          const coords: Record<string, [number, number, number]> = {
            I: [0.55, 0.9, 0.88],
            II: [1.22, 0.72, -0.12],
            III: [1.18, -0.05, 0.08],
            IV: [1.18, -0.95, 0.08],
            V: [1.68, -0.65, -0.82],
          };
          for (const [id, pos] of Object.entries(coords)) {
            const m = new THREE.Mesh(
              new THREE.SphereGeometry(0.29, 18, 14),
              new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4, transparent: true, opacity: 0.9 })
            );
            m.position.set(...pos);
            root.add(m);
            levelMeshes[id] = m;
          }

          const syncVisuals = () => {
            const type = dissectionRef.current;
            const info = DISSECTION_INFO[type];

            const styleStruct = (mat: THREE.Material & { opacity: number }, keep: boolean) => {
              mat.opacity = keep ? 0.95 : 0.14;
            };
            styleStruct(ijvMat, info.preserveIJV);
            styleStruct(scmMat, info.preserveSCM);
            styleStruct(cn11Mat, info.preserveCN11);

            const removedSet =
              type === 'snd13'
                ? new Set(['I', 'II', 'III'])
                : type === 'snd14'
                  ? new Set(['I', 'II', 'III', 'IV'])
                  : new Set(['I', 'II', 'III', 'IV', 'V']);

            for (const [id, mesh] of Object.entries(levelMeshes)) {
              const mat = mesh.material as THREE.MeshStandardMaterial;
              if (removedSet.has(id)) {
                mat.color.setHex(0xdc2626);
                mat.opacity = 0.25;
                mat.wireframe = true;
              } else {
                mat.color.setHex(0x94a3b8);
                mat.opacity = 0.95;
                mat.wireframe = false;
              }
            }
            extendedNode.visible = info.extraRemoved;
            requestRender();
          };

          dissectionSyncRef.current = syncVisuals;
          syncVisuals();

          return {
            onDispose: () => {
              dissectionSyncRef.current = null;
            },
          };
        }}
        renderControls={() => (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(DISSECTION_INFO) as DissectionType[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setDissection(key)}
                  className={`px-2.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                    dissection === key
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                      : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
                  }`}
                >
                  {DISSECTION_INFO[key].name}
                </button>
              ))}
            </div>
            <p className="text-xs text-[#334155] dark:text-[#CBD5E1]">
              {dInfo.notes} (Terminology note: avoid “prophylactic neck dissection”; use <strong>elective neck dissection</strong> for cN0 vs <strong>therapeutic</strong> for cN+.)
            </p>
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
          {/* 2D SANDBOX 1: Radiotherapy & DNA Damage Simulator */}
      <div className="rounded-xl border border-[#D4D8E2] dark:border-[#1E3368] bg-white dark:bg-[#0B1B42] p-5 space-y-4">
        <div>
          <div className="text-xs font-medium text-[#1B3A8C] dark:text-[#DFB860]">
            2D Interactive Sandbox 01 · Radiobiology & Fractionation
          </div>
          <h3 className="font-display text-lg font-bold text-[#0B1F4D] dark:text-white">
            Radiotherapy DNA Damage, Dose Unit Converter (Gy / cGy / rad) & Schedules
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Dose converter + DNA Mechanism */}
          <div className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-3">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span>Absorbed Radiation Dose</span>
                <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#DFB860]">
                  {grayInput} Gy = {grayInput * 100} cGy = {grayInput * 100} rad
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={74}
                step={2}
                value={grayInput}
                onChange={(e) => setGrayInput(Number(e.target.value))}
                className="pd-slider w-full"
                aria-label="Radiation dose in Gray"
              />
              <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] mt-1">
                1 Gray (Gy) = 1 J/kg = 100 rad · 1 centigray (cGy) = 1 rad
              </div>
            </div>

            <div className="flex gap-1.5 pt-2">
              <button
                type="button"
                onClick={() => setDnaMode('indirect')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                  dnaMode === 'indirect'
                    ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                    : 'bg-white dark:bg-[#0B1B42] border border-[#D4D8E2] dark:border-[#243E7E]'
                }`}
              >
                Indirect H₂O Interaction (Most Common)
              </button>
              <button
                type="button"
                onClick={() => setDnaMode('direct')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                  dnaMode === 'direct'
                    ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                    : 'bg-white dark:bg-[#0B1B42] border border-[#D4D8E2] dark:border-[#243E7E]'
                }`}
              >
                Direct Particle-DNA Hit
              </button>
            </div>
            <p className="text-xs text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
              {dnaMode === 'indirect'
                ? 'Radiation impacts H₂O molecules, generating secondary reactive particles that damage cellular DNA. Double-strand breaks are much harder to repair than single-strand breaks, inducing reproductive cell death or apoptosis.'
                : 'Photons (X-rays or Co-60 gamma rays) or particles (electrons, neutrons for salivary malignancy) directly strike DNA helices.'}
            </p>
          </div>

          {/* Fractionation & PORT Timeline */}
          <div className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'standard', label: 'Standard (5d/wk)' },
                { id: 'accelerated', label: 'Accelerated' },
                { id: 'hyper', label: 'Hyperfractionation' },
                { id: 'imrt', label: 'IMRT Conformal' },
                { id: 'brachy', label: 'Brachytherapy' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFractionMode(f.id as typeof fractionMode)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                    fractionMode === f.id
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                      : 'bg-white dark:bg-[#0B1B42] border border-[#D4D8E2] dark:border-[#243E7E]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="text-xs text-[#334155] dark:text-[#CBD5E1] space-y-1.5 leading-relaxed">
              {fractionMode === 'standard' && 'Administered daily, 5 days/week with weekends off to spare normal tissues while damaging rapidly dividing tumor cells.'}
              {fractionMode === 'accelerated' && 'Reduces overall treatment time by delivering ≥2 daily-dose fractions close to conventional fraction size.'}
              {fractionMode === 'hyper' && 'Maintains conventional/slightly reduced time while increasing total dose via ≥2 small-dose fractions each treatment day.'}
              {fractionMode === 'imrt' && 'Intensity-modulated radiotherapy varies radiation beam doses across conformal targets in head & neck patients to limit collateral salivary/mandibular damage.'}
              {fractionMode === 'brachy' && 'Interstitial radiotherapy placing Radium (226Ra) or Iridium (192Ir) directly into the tumor via needles or loop catheters for continuous localized delivery.'}
              <div className="pt-2 border-t border-[#D4D8E2] dark:border-[#1E3368]">
                <strong>PORT Timing & Indications:</strong> Begin within <strong>6 weeks</strong> and finish within <strong>100 days</strong> of surgery. Indicated for ≥2 positive nodes, ECE, extensive PNI/LVI, close/positive margins, or T3/T4 primaries.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2D SANDBOX 2: Chemotherapy Kinetics & Survival Outcomes */}
      <div className="rounded-xl border border-[#D4D8E2] dark:border-[#1E3368] bg-white dark:bg-[#0B1B42] p-5 space-y-4">
        <div>
          <div className="text-xs font-medium text-[#1B3A8C] dark:text-[#DFB860]">
            2D Interactive Sandbox 02 · Systemic Therapy & Outcomes
          </div>
          <h3 className="font-display text-lg font-bold text-[#0B1F4D] dark:text-white">
            Chemotherapy Intent, Cell-Cycle Mechanisms & Survival Benchmarks
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-2.5">
            <div className="text-xs font-bold">Chemotherapy Timing & Intent</div>
            <div className="flex gap-1.5">
              {(['neoadjuvant', 'adjuvant', 'palliative'] as const).map((i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setChemoIntent(i)}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded capitalize cursor-pointer ${
                    chemoIntent === i
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                      : 'bg-white dark:bg-[#0B1B42] border border-[#D4D8E2] dark:border-[#243E7E]'
                  }`}
                >
                  {i}
                </button>
              ))}
            </div>
            <p className="text-xs text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
              {chemoIntent === 'neoadjuvant' &&
                'Induction chemo given BEFORE definitive surgery/RT to shrink tumor volume (“downstaging” to resectable size, though true stage does NOT change). Lecture note: induction chemo + surgery has NOT shown survival benefit in oral cavity cancer.'}
              {chemoIntent === 'adjuvant' &&
                'Given AFTER surgery/RT to eliminate occult disease/distant mets. Post-op chemo (often concurrent chemo-RT) is reserved for extracapsular extension (ECE) and/or positive resection margins.'}
              {chemoIntent === 'palliative' &&
                'Given for incurable, metastatic, or recurrent disease (the clearest current indication for chemotherapy in oral cancer) to temporarily reduce tumor burden and improve quality of life.'}
            </p>
          </div>

          <div className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-2.5">
            <div className="text-xs font-bold">Drug Class & Toxicity Comparison</div>
            <div className="flex gap-1.5">
              {[
                { id: 'cisplatin', label: 'Cisplatin' },
                { id: 'carboplatin', label: 'Carboplatin' },
                { id: 'antimetabolite', label: 'MTX / 5-FU' },
              ].map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setChemoAgent(a.id as typeof chemoAgent)}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded cursor-pointer ${
                    chemoAgent === a.id
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                      : 'bg-white dark:bg-[#0B1B42] border border-[#D4D8E2] dark:border-[#243E7E]'
                  }`}
                >
                  {a.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
              {chemoAgent === 'cisplatin' &&
                'Alkylating agent forming DNA cross-links to arrest cell division (non-cell-cycle-specific). More effective in OSCC than carboplatin, but carries higher renal and neurologic toxicity.'}
              {chemoAgent === 'carboplatin' &&
                'Alkylating platinum analog with reduced renal and neurologic side effects compared with cisplatin.'}
              {chemoAgent === 'antimetabolite' &&
                'Methotrexate & 5-Fluorouracil (5-FU) are cell-cycle-specific antimetabolites blocking metabolites critical for DNA synthesis.'}
            </p>
            <div className="text-[11px] font-mono-tabular text-[#1B3A8C] dark:text-[#DFB860] pt-1 border-t border-[#D4D8E2] dark:border-[#1E3368]">
              2-Yr Overall Survival: Early Stage 83–100% · Stage III 41% · Stage IV 15%
            </div>
          </div>
        </div>
      </div>

      {/* 2D SANDBOX 3: Tongue vs Buccal Subsite Management */}
      <div className="rounded-xl border border-[#D4D8E2] dark:border-[#1E3368] bg-white dark:bg-[#0B1B42] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-[#1B3A8C] dark:text-[#DFB860]">
              2D Interactive Sandbox 03 · Site-Specific Surgery & Reconstruction
            </div>
            <h3 className="font-display text-lg font-bold text-[#0B1F4D] dark:text-white">
              SCC of the Oral Tongue vs. Buccal Mucosa Planner
            </h3>
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setSiteTab('tongue')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                siteTab === 'tongue'
                  ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                  : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
              }`}
            >
              Oral Tongue (Ant 2/3)
            </button>
            <button
              type="button"
              onClick={() => setSiteTab('buccal')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                siteTab === 'buccal'
                  ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                  : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
              }`}
            >
              Buccal Mucosa
            </button>
          </div>
        </div>

        {siteTab === 'tongue' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="space-y-2 text-xs text-[#334155] dark:text-[#CBD5E1]">
              <p>
                <strong>Behavior:</strong> Typically presents as painless indurated ulceration (pain suggests secondary infection). Rich lymphatic network + low muscular resistance → high occult metastasis; END widely recommended for <strong>cT2+</strong> and consider <strong>Level IV</strong> for 10–12% skip metastasis.
              </p>
              <div className="flex gap-1.5 pt-1">
                {(['small', 'moderate', 'large'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setDefectSize(sz)}
                    className={`flex-1 py-1.5 font-semibold rounded capitalize cursor-pointer ${
                      defectSize === sz
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                        : 'bg-[#FAF8F3] dark:bg-[#071330] border border-[#D4D8E2] dark:border-[#243E7E]'
                    }`}
                  >
                    {sz} Defect
                  </button>
                ))}
              </div>
            </div>
            <div className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] p-4 text-xs">
              <div className="font-bold text-[#1B3A8C] dark:text-[#DFB860] mb-1">
                Tongue Reconstruction Ladder ({defectSize.toUpperCase()}):
              </div>
              {defectSize === 'small' && 'Primary closure preserves speech, mastication, and deglutition.'}
              {defectSize === 'moderate' && 'Split-thickness skin grafts or biologic dressings to prevent tethering.'}
              {defectSize === 'large' &&
                'Hemiglossectomy / subtotal / total glossectomy: Locoregional flaps (FAMM flap, submental island flap) or Free tissue transfers (Radial Forearm Free Flap, Anterolateral Thigh Flap). Mandibulotomy may be needed for posterior access.'}
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] p-4 text-xs text-[#334155] dark:text-[#CBD5E1] space-y-1.5 leading-relaxed">
            <p>
              <strong>Epidemiology:</strong> 10% of oral cancers in US vs. <strong>41% in India</strong>.
            </p>
            <p>
              <strong>Spread Paths:</strong> Penetrates buccinator muscle into buccal space → pterygoid space posteriorly, parotid gland laterally, or maxillary/mandibular alveolus superiorly/inferiorly.
            </p>
            <p>
              <strong>Neck & Treatment:</strong> Up to 50% present with nodal mets (~10% occult). Elective neck treatment (surgery or RT) indicated for T3/T4, and consider for deep T1 (&gt;4 mm) and larger T2 lesions. Combined surgery + RT offers best cure for large lesions.
            </p>
          </div>
        )}
      </div>
        </section>
      )}
    </div>
  );
};
