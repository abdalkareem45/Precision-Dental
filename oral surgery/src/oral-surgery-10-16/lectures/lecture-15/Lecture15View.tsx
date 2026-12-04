import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport } from '../../components/ThreeViewport';
import { createContactShadow, createTrabecularBoneTexture } from '../../utils/threeHelpers';

interface Props {
  isDark: boolean;
  section?: 'all' | '3d' | '2d';
}

type JewerCode = 'C' | 'L' | 'H' | 'LC' | 'HC' | 'LCL' | 'HCL' | 'HH';
type MandibleRecon = 'none' | 'plate' | 'nonvasc' | 'fibula' | 'dcia';
type DonorSiteId = 'ramus' | 'symphysis' | 'iliac' | 'cranium' | 'rib' | 'tibia';
type GraftCategory = 'autograft' | 'allograft' | 'xenograft' | 'alloplast' | 'bmp';
type PlateletGen = 'prp' | 'prf' | 'cgf';
type ReconModalId = 'plate' | 'nonvasc' | 'pedicled' | 'free';

const JEWER_MAP: Record<
  JewerCode,
  {
    label: string;
    desc: string;
    resectLeftCondyle: boolean;
    resectLeftBody: boolean;
    resectCentral: boolean;
    resectRightBody: boolean;
    resectRightCondyle: boolean;
  }
> = {
  C: {
    label: 'C · Central',
    desc: 'Anterior segment involving both mandibular canines (loss of genioglossus support → airway/chin contour risk).',
    resectLeftCondyle: false,
    resectLeftBody: false,
    resectCentral: true,
    resectRightBody: false,
    resectRightCondyle: false,
  },
  L: {
    label: 'L · Lateral',
    desc: 'Lateral mandibular segment of any length excluding the condyle.',
    resectLeftCondyle: false,
    resectLeftBody: true,
    resectCentral: false,
    resectRightBody: false,
    resectRightCondyle: false,
  },
  H: {
    label: 'H · Hemimandibular',
    desc: 'Hemimandible defect including the condyle (no significant crossing of midline).',
    resectLeftCondyle: true,
    resectLeftBody: true,
    resectCentral: false,
    resectRightBody: false,
    resectRightCondyle: false,
  },
  LC: {
    label: 'LC · Lateral-Central',
    desc: 'Lateral body + central canine-to-canine segment (condyle preserved).',
    resectLeftCondyle: false,
    resectLeftBody: true,
    resectCentral: true,
    resectRightBody: false,
    resectRightCondyle: false,
  },
  HC: {
    label: 'HC · Hemi-Central',
    desc: 'Condyle + lateral body + central symphysis across midline.',
    resectLeftCondyle: true,
    resectLeftBody: true,
    resectCentral: true,
    resectRightBody: false,
    resectRightCondyle: false,
  },
  LCL: {
    label: 'LCL · Subtotal Body',
    desc: 'Bilateral lateral bodies + central symphysis with both condyles preserved.',
    resectLeftCondyle: false,
    resectLeftBody: true,
    resectCentral: true,
    resectRightBody: true,
    resectRightCondyle: false,
  },
  HCL: {
    label: 'HCL · Subtotal + 1 Condyle',
    desc: 'One condyle + ipsilateral body + central segment + contralateral body.',
    resectLeftCondyle: true,
    resectLeftBody: true,
    resectCentral: true,
    resectRightBody: true,
    resectRightCondyle: false,
  },
  HH: {
    label: 'HH · Total Mandible',
    desc: 'Complete bilateral hemimandible resection including both condyles.',
    resectLeftCondyle: true,
    resectLeftBody: true,
    resectCentral: true,
    resectRightBody: true,
    resectRightCondyle: true,
  },
};

const DONOR_SITES: Record<
  DonorSiteId,
  {
    name: string;
    category: 'Intraoral' | 'Extraoral';
    boneType: string;
    dimensions: string;
    indications: string;
    complications: string[];
  }
> = {
  ramus: {
    name: 'Mandibular Ramus',
    category: 'Intraoral',
    boneType: 'Predominantly cortical bone',
    dimensions: '~1 × 3 cm cortical block',
    indications: 'Localized horizontal/vertical alveolar ridge augmentation.',
    complications: ['Inferior alveolar nerve (IAN) injury', 'Mandibular fracture'],
  },
  symphysis: {
    name: 'Mandibular Symphysis (Chin)',
    category: 'Intraoral',
    boneType: 'Corticocancellous block',
    dimensions: '~1.5 × 4 × 1 cm',
    indications: 'Largest intraoral block/particulate yield for alveolar defects.',
    complications: ['Mental nerve injury / anterior tooth numbness', 'Chin ptosis if mentalis improperly reattached'],
  },
  iliac: {
    name: 'Anterior Iliac Crest',
    category: 'Extraoral',
    boneType: 'Corticocancellous block + abundant PMCB',
    dimensions: 'Up to 5 × 5 cm block; ~50 cc cancellous bone',
    indications: 'Workhorse for large continuity defects; combine cortical block + PMCB or DCIA free flap.',
    complications: [
      'Gait disturbance / pain',
      'Fracture of anterior superior iliac spine (ASIS)',
      'Post-op ileus, hematoma, seroma',
      'Lateral femoral cutaneous nerve paresthesia',
    ],
  },
  cranium: {
    name: 'Cranium (Parietal Outer Table)',
    category: 'Extraoral',
    boneType: 'Dense cortical bone (low resorption)',
    dimensions: '1 × 4 cm cortical increments',
    indications: 'Orbital floor/rim, nasal, midfacial & dense cortical onlay grafting.',
    complications: ['Superior sagittal sinus hemorrhage', 'Dural tear & meningitis', 'Alopecia / hair loss along incision'],
  },
  rib: {
    name: 'Costochondral Rib',
    category: 'Extraoral',
    boneType: 'Cortical bone ± cartilaginous growth cap',
    dimensions: 'Contoured long curved rib segment',
    indications: 'TMJ condylar reconstruction (especially growing patients) & orbital/facial contour.',
    complications: ['Pneumothorax (pleural tear)', 'Chest wall cosmetic deformity', 'Intercostal paresthesia'],
  },
  tibia: {
    name: 'Proximal Tibia',
    category: 'Extraoral',
    boneType: 'Particulate Marrow & Cancellous Bone (PMCB)',
    dimensions: '~40 cc cancellous marrow',
    indications: 'Cleft alveolar grafting, sinus lift, cyst/osteotomy defects requiring cellular PMCB.',
    complications: ['Wound dehiscence', 'Gait disturbance', 'Tibial plateau fracture'],
  },
};

export const Lecture15View: React.FC<Props> = ({ isDark, section = 'all' }) => {
  // 3D Sandbox 1: Jewer HCL + Reconstruction
  const [jewer, setJewer] = useState<JewerCode>('LC');
  const [recon, setRecon] = useState<MandibleRecon>('fibula');

  const hclRef = useRef({ jewer, recon });
  hclRef.current = { jewer, recon };
  const hclSyncRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    hclSyncRef.current?.();
  }, [jewer, recon]);

  // 3D Sandbox 2: Donor Site Atlas
  const [donorId, setDonorId] = useState<DonorSiteId>('iliac');
  const donorRef = useRef({ donorId });
  donorRef.current = { donorId };
  const donorSyncRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    donorSyncRef.current?.();
  }, [donorId]);

  // 2D Sandbox 1: Two-Phase Osteogenesis
  const [healingWeek, setHealingWeek] = useState<number>(3);
  const [mechTab, setMechTab] = useState<'osteogenesis' | 'osteoinduction' | 'osteoconduction'>('osteogenesis');

  // 2D Sandbox 2: Graft Types & Platelet Concentrates
  const [graftCat, setGraftCat] = useState<GraftCategory>('autograft');
  const [plateletGen, setPlateletGen] = useState<PlateletGen>('prf');

  // 2D Sandbox 3: Mandibular Modalities Comparison
  const [modalId, setModalId] = useState<ReconModalId>('free');

  const activeJewer = JEWER_MAP[jewer];
  const activeDonor = DONOR_SITES[donorId];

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
          {/* 3D SANDBOX 1: Jewer et al. (1989) HCL Mandibular Defect Classifier & Reconstruction */}
      <ThreeViewport
        title="3D Jewer et al. (1989) HCL Mandibular Defect & Reconstruction Sandbox"
        subtitle="Inspect all 8 HCL continuity defects, muscle distraction vectors & titanium vs. free flap options"
        isDark={isDark}
        animated={false}
        presets={[
          { id: 'oblique', label: 'Anterior-Oblique', position: [4.2, 2.6, 6.2], target: [0, 0.1, 0] },
          { id: 'frontal', label: 'Frontal Symphysis', position: [0, 1.5, 7.0], target: [0, 0.1, 0] },
          { id: 'occlusal', label: 'Occlusal Arch', position: [0, 6.8, 2.2], target: [0, 0.1, 0] },
        ]}
        legendItems={[
          { color: '#E9DEC8', label: 'Residual Native Mandible' },
          { color: '#94A3B8', label: 'Titanium Reconstruction Plate' },
          { color: '#C9A24B', label: 'Autogenous / Fibula / DCIA Bone Graft' },
          { color: '#DC2626', label: 'Microvascular Pedicle (Peroneal / DCIA)' },
          { color: '#F97316', label: 'Muscle Distraction Vector (when unstabilized)' },
        ]}
        statusReadout={
          <div>
            <div className="font-semibold text-[#1B3A8C] dark:text-[#DFB860]">
              Type {activeJewer.label} ·{' '}
              {recon === 'none' && 'Unreconstructed (Severe Segment Collapse & Airway Risk if C)'}
              {recon === 'plate' && 'Titanium Plate Alone (No IMF, Fast, Long-Term Fracture/Dehiscence Risk)'}
              {recon === 'nonvasc' && 'Non-Vascularized Autogenous Graft (Small Defect, No RT, Watertight Seal)'}
              {recon === 'fibula' && 'Fibula Free Flap (Peroneal Artery · Long Span + Implants)'}
              {recon === 'dcia' && 'DCIA Iliac Crest Free Flap (Natural Height + Implants)'}
            </div>
            <div className="mt-0.5 text-[11px]">{activeJewer.desc}</div>
          </div>
        }
        fallbackDescription="3D mandibular arch segmented into Left Condyle/Ramus, Left Body, Central Symphysis (canine-to-canine), Right Body, and Right Condyle/Ramus demonstrating Jewer HCL classification, muscle distraction, titanium plates, non-vascularized bone, and fibula/DCIA free flaps."
        onBuildScene={({ scene, requestRender }) => {
          const root = new THREE.Group();
          scene.add(root);
          root.add(createContactShadow(4.6, 0.25));

          const boneMat = new THREE.MeshStandardMaterial({
            map: createTrabecularBoneTexture('#EAE0CB', '#BA9E7B'),
            roughness: 0.72,
          });
          const graftMat = new THREE.MeshStandardMaterial({
            color: 0xd8b158,
            roughness: 0.55,
          });
          const plateMat = new THREE.MeshPhysicalMaterial({
            color: 0x94a3b8,
            metalness: 0.88,
            roughness: 0.22,
          });
          const vesselMat = new THREE.MeshPhysicalMaterial({
            color: 0xdc2626,
            roughness: 0.35,
          });
          const veinMat = new THREE.MeshPhysicalMaterial({
            color: 0x2563eb,
            roughness: 0.35,
          });

          const buildSeg = (pts: THREE.Vector3[], mat: THREE.Material, radius = 0.3) => {
            const curve = new THREE.CatmullRomCurve3(pts);
            return new THREE.Mesh(new THREE.TubeGeometry(curve, 24, radius, 14, false), mat);
          };

          // Anatomical native segments
          const leftCondyle = buildSeg(
            [new THREE.Vector3(-2.4, 1.55, -1.65), new THREE.Vector3(-2.15, 0.15, -1.15)],
            boneMat,
            0.26
          );
          const leftCondyleHead = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), boneMat);
          leftCondyleHead.position.set(-2.4, 1.58, -1.65);
          leftCondyle.add(leftCondyleHead);

          const leftBody = buildSeg(
            [new THREE.Vector3(-2.15, 0.15, -1.15), new THREE.Vector3(-1.45, -0.35, 0.45), new THREE.Vector3(-0.68, -0.4, 1.25)],
            boneMat,
            0.32
          );
          const centralSeg = buildSeg(
            [new THREE.Vector3(-0.68, -0.4, 1.25), new THREE.Vector3(0, -0.45, 1.48), new THREE.Vector3(0.68, -0.4, 1.25)],
            boneMat,
            0.34
          );
          const rightBody = buildSeg(
            [new THREE.Vector3(0.68, -0.4, 1.25), new THREE.Vector3(1.45, -0.35, 0.45), new THREE.Vector3(2.15, 0.15, -1.15)],
            boneMat,
            0.32
          );
          const rightCondyle = buildSeg(
            [new THREE.Vector3(2.15, 0.15, -1.15), new THREE.Vector3(2.4, 1.55, -1.65)],
            boneMat,
            0.26
          );
          const rightCondyleHead = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), boneMat);
          rightCondyleHead.position.set(2.4, 1.58, -1.65);
          rightCondyle.add(rightCondyleHead);

          root.add(leftCondyle, leftBody, centralSeg, rightBody, rightCondyle);

          // Reconstruction grafts matching each resected zone
          const gLeftCondyle = buildSeg(
            [new THREE.Vector3(-2.35, 1.45, -1.6), new THREE.Vector3(-2.15, 0.15, -1.15)],
            graftMat,
            0.22
          );
          const gLeftBody = buildSeg(
            [new THREE.Vector3(-2.15, 0.15, -1.15), new THREE.Vector3(-1.45, -0.35, 0.45), new THREE.Vector3(-0.68, -0.4, 1.25)],
            graftMat,
            0.27
          );
          const gCentral = buildSeg(
            [new THREE.Vector3(-0.68, -0.4, 1.25), new THREE.Vector3(0, -0.45, 1.48), new THREE.Vector3(0.68, -0.4, 1.25)],
            graftMat,
            0.29
          );
          const gRightBody = buildSeg(
            [new THREE.Vector3(0.68, -0.4, 1.25), new THREE.Vector3(1.45, -0.35, 0.45), new THREE.Vector3(2.15, 0.15, -1.15)],
            graftMat,
            0.27
          );
          const gRightCondyle = buildSeg(
            [new THREE.Vector3(2.15, 0.15, -1.15), new THREE.Vector3(2.35, 1.45, -1.6)],
            graftMat,
            0.22
          );
          root.add(gLeftCondyle, gLeftBody, gCentral, gRightBody, gRightCondyle);

          // Titanium reconstruction plate spanning arch
          const fullPlate = buildSeg(
            [
              new THREE.Vector3(-2.28, 0.55, -1.35),
              new THREE.Vector3(-2.18, 0.1, -1.2),
              new THREE.Vector3(-1.5, -0.35, 0.45),
              new THREE.Vector3(0, -0.45, 1.62),
              new THREE.Vector3(1.5, -0.35, 0.45),
              new THREE.Vector3(2.18, 0.1, -1.2),
              new THREE.Vector3(2.28, 0.55, -1.35),
            ],
            plateMat,
            0.09
          );
          root.add(fullPlate);

          // Microvascular Pedicle (artery + vein)
          const pedicleGroup = new THREE.Group();
          const pedCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-1.35, -0.45, 0.4),
            new THREE.Vector3(-1.55, -1.0, -0.35),
            new THREE.Vector3(-1.8, -1.65, -0.9),
          ]);
          pedicleGroup.add(new THREE.Mesh(new THREE.TubeGeometry(pedCurve, 20, 0.055, 8, false), vesselMat));
          const veinCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-1.25, -0.48, 0.45),
            new THREE.Vector3(-1.45, -1.05, -0.3),
            new THREE.Vector3(-1.7, -1.65, -0.85),
          ]);
          pedicleGroup.add(new THREE.Mesh(new THREE.TubeGeometry(veinCurve, 20, 0.055, 8, false), veinMat));
          root.add(pedicleGroup);

          // Endosseous implants on free flaps
          const impGroup = new THREE.Group();
          const impPos: Array<[number, number, number]> = [
            [-1.3, 0.05, 0.55],
            [-0.4, -0.05, 1.35],
            [0.4, -0.05, 1.35],
            [1.3, 0.05, 0.55],
          ];
          for (const [ix, iy, iz] of impPos) {
            const imp = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.45, 12), plateMat);
            imp.position.set(ix, iy, iz);
            impGroup.add(imp);
          }
          root.add(impGroup);

          // Muscle distraction arrow when unreconstructed
          const distArrow = new THREE.ArrowHelper(
            new THREE.Vector3(0.45, -0.75, -0.48).normalize(),
            new THREE.Vector3(-1.1, -0.35, 0.7),
            1.2,
            0xf97316,
            0.28,
            0.16
          );
          root.add(distArrow);

          const syncVisuals = () => {
            const { jewer: j, recon: r } = hclRef.current;
            const cfg = JEWER_MAP[j];

            leftCondyle.visible = !cfg.resectLeftCondyle;
            leftBody.visible = !cfg.resectLeftBody;
            centralSeg.visible = !cfg.resectCentral;
            rightBody.visible = !cfg.resectRightBody;
            rightCondyle.visible = !cfg.resectRightCondyle;

            const hasBoneGraft = r === 'nonvasc' || r === 'fibula' || r === 'dcia';
            gLeftCondyle.visible = hasBoneGraft && cfg.resectLeftCondyle;
            gLeftBody.visible = hasBoneGraft && cfg.resectLeftBody;
            gCentral.visible = hasBoneGraft && cfg.resectCentral;
            gRightBody.visible = hasBoneGraft && cfg.resectRightBody;
            gRightCondyle.visible = hasBoneGraft && cfg.resectRightCondyle;

            const radiusScale = r === 'dcia' ? 1.25 : 0.95;
            [gLeftBody, gCentral, gRightBody].forEach((m) => m.scale.set(1, radiusScale, 1));

            fullPlate.visible = r !== 'none';
            pedicleGroup.visible = r === 'fibula' || r === 'dcia';
            impGroup.visible = r === 'fibula' || r === 'dcia';
            distArrow.visible = r === 'none';

            requestRender();
          };

          hclSyncRef.current = syncVisuals;
          syncVisuals();

          return {
            onDispose: () => {
              hclSyncRef.current = null;
            },
          };
        }}
        renderControls={() => (
          <div className="space-y-4">
            <div>
              <div className="text-xs font-semibold mb-1.5">Jewer et al. (1989) HCL Defect Classification (8 Patterns)</div>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(JEWER_MAP) as JewerCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setJewer(code)}
                    className={`px-2.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                      jewer === code
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-[#E6E8EC] dark:border-[#1B3166]">
              <div className="text-xs font-semibold mb-1.5">Reconstruction Strategy</div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'none', label: 'Unreconstructed (Muscle Pull)' },
                  { id: 'plate', label: 'Titanium Plate Alone' },
                  { id: 'nonvasc', label: 'Non-Vascularized Graft' },
                  { id: 'fibula', label: 'Fibula Free Flap (Peroneal A.)' },
                  { id: 'dcia', label: 'Iliac Crest Free Flap (DCIA)' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setRecon(opt.id as MandibleRecon)}
                    className={`px-2.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                      recon === opt.id
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      />

      {/* 3D SANDBOX 2: Autogenous Bone Graft Donor Site Atlas */}
      <ThreeViewport
        title="3D Autogenous Bone Graft Donor Site & Morbidity Atlas"
        subtitle="Compare intraoral (Ramus, Symphysis) and extraoral (Iliac Crest, Cranium, Rib, Tibia) harvest zones"
        isDark={isDark}
        animated={false}
        presets={[
          { id: 'threequarter', label: 'Harvest Focus', position: [4.2, 2.8, 5.2], target: [0, 0, 0] },
          { id: 'anterior', label: 'Anterior View', position: [0, 1.2, 6.2], target: [0, 0, 0] },
          { id: 'top', label: 'Superior Margin', position: [0.5, 5.6, 2.2], target: [0, 0, 0] },
        ]}
        legendItems={[
          { color: '#E9DEC8', label: 'Host Donor Bone Region' },
          { color: '#C9A24B', label: 'Harvested Graft Block / Marrow Zone' },
          { color: '#FACC15', label: 'At-Risk Nerve / Canal (IAN, Mental, Intercostal)' },
          { color: '#DC2626', label: 'Critical Hazard Structure (Sinus/Dura/Pleura)' },
        ]}
        statusReadout={
          <div>
            <div className="font-semibold text-[#1B3A8C] dark:text-[#DFB860]">
              {activeDonor.name} ({activeDonor.category}) · {activeDonor.dimensions}
            </div>
            <div className="mt-0.5 text-[11px]">
              {activeDonor.boneType} — {activeDonor.indications}
            </div>
          </div>
        }
        fallbackDescription="3D anatomical donor site atlas showing harvested cortical/cancellous dimensions and adjacent neural/visceral risk structures for Ramus, Symphysis, Anterior Iliac Crest, Cranium, Rib, and Proximal Tibia."
        onBuildScene={({ scene, requestRender }) => {
          const root = new THREE.Group();
          scene.add(root);
          root.add(createContactShadow(4.2, 0.24));

          const boneMat = new THREE.MeshStandardMaterial({
            map: createTrabecularBoneTexture('#E9DEC8', '#B89F7D'),
            roughness: 0.72,
          });
          const blockMat = new THREE.MeshStandardMaterial({
            color: 0xc9a24b,
            roughness: 0.45,
          });
          const nerveMat = new THREE.MeshStandardMaterial({
            color: 0xfacc15,
            emissive: 0x854d0e,
            emissiveIntensity: 0.25,
          });
          const dangerMat = new THREE.MeshPhysicalMaterial({
            color: 0xdc2626,
            transparent: true,
            opacity: 0.6,
          });

          // Build dedicated mini-assemblies toggled per donorId
          const groups: Record<DonorSiteId, THREE.Group> = {
            ramus: new THREE.Group(),
            symphysis: new THREE.Group(),
            iliac: new THREE.Group(),
            cranium: new THREE.Group(),
            rib: new THREE.Group(),
            tibia: new THREE.Group(),
          };

          // 1. Ramus
          {
            const g = groups.ramus;
            const ramusPlate = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 0.55), boneMat);
            g.add(ramusPlate);
            const graftBlock = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.65, 0.22), blockMat);
            graftBlock.position.set(0.1, 0.35, 0.34);
            g.add(graftBlock);
            const ian = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.7, 12), nerveMat);
            ian.rotation.z = Math.PI / 2;
            ian.position.set(0, -0.35, 0.0);
            g.add(ian);
          }

          // 2. Symphysis
          {
            const g = groups.symphysis;
            const chinCurve = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.6, 1.4, 24, 1, false, -0.8, 1.6), boneMat);
            g.add(chinCurve);
            const graftBlock = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.62, 0.35), blockMat);
            graftBlock.position.set(0, -0.1, 1.45);
            g.add(graftBlock);
            for (const x of [-1.1, 1.1]) {
              const mn = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), nerveMat);
              mn.position.set(x, 0.05, 1.05);
              g.add(mn);
            }
          }

          // 3. Iliac Crest
          {
            const g = groups.iliac;
            const wing = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.1, 0.65), boneMat);
            wing.rotation.z = -0.18;
            g.add(wing);
            const block = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.25, 0.72), blockMat);
            block.position.set(-0.2, 0.45, 0);
            g.add(block);
            const asis = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 14), dangerMat);
            asis.position.set(-1.65, 1.05, 0.15);
            g.add(asis);
          }

          // 4. Cranium (Parietal)
          {
            const g = groups.cranium;
            const dome = new THREE.Mesh(new THREE.SphereGeometry(2.0, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.42), boneMat);
            dome.position.y = -0.85;
            g.add(dome);
            const strip = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.22, 0.55), blockMat);
            strip.position.set(0.75, 0.85, 0.2);
            strip.rotation.z = -0.38;
            g.add(strip);
            const sinus = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.4, 14), dangerMat);
            sinus.rotation.x = Math.PI / 2;
            sinus.position.set(0, 1.05, 0);
            g.add(sinus);
          }

          // 5. Rib (Costochondral)
          {
            const g = groups.rib;
            const ribCurve = new THREE.CatmullRomCurve3([
              new THREE.Vector3(-2.1, 0.5, -0.5),
              new THREE.Vector3(0, 0.2, 0.9),
              new THREE.Vector3(1.5, -0.1, 0.5),
            ]);
            const ribMesh = new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 28, 0.22, 12, false), blockMat);
            g.add(ribMesh);
            const cart = new THREE.Mesh(
              new THREE.CylinderGeometry(0.2, 0.18, 0.65, 14),
              new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, roughness: 0.25 })
            );
            cart.rotation.z = Math.PI / 2;
            cart.position.set(1.85, -0.15, 0.32);
            g.add(cart);
            const pleura = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.6, 0.12), dangerMat);
            pleura.position.set(-0.2, 0.1, -0.3);
            g.add(pleura);
          }

          // 6. Proximal Tibia
          {
            const g = groups.tibia;
            const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.55, 2.6, 20), boneMat);
            shaft.position.y = -0.2;
            g.add(shaft);
            const plateau = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.8, 0.35, 20), dangerMat);
            plateau.position.y = 1.15;
            g.add(plateau);
            const marrow = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 14), blockMat);
            marrow.position.set(0.15, 0.55, 0.45);
            g.add(marrow);
          }

          (Object.keys(groups) as DonorSiteId[]).forEach((k) => root.add(groups[k]));

          const syncVisuals = () => {
            const current = donorRef.current.donorId;
            (Object.keys(groups) as DonorSiteId[]).forEach((k) => {
              groups[k].visible = k === current;
            });
            requestRender();
          };

          donorSyncRef.current = syncVisuals;
          syncVisuals();

          return {
            onDispose: () => {
              donorSyncRef.current = null;
            },
          };
        }}
        renderControls={() => (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(DONOR_SITES) as DonorSiteId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setDonorId(id)}
                  className={`px-2.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                    donorId === id
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                      : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
                  }`}
                >
                  {DONOR_SITES[id].name}
                </button>
              ))}
            </div>
            <div className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#081536] p-3 text-xs space-y-1">
              <div className="font-semibold text-[#0B1F4D] dark:text-white">Documented Surgical Complications:</div>
              <ul className="list-disc pl-5 text-[#475569] dark:text-[#CBD5E1] space-y-0.5">
                {activeDonor.complications.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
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
          {/* 2D SANDBOX 1: Two-Phase Theory of Osteogenesis & 3 Mechanisms */}
      <div className="rounded-xl border border-[#D4D8E2] dark:border-[#1E3368] bg-white dark:bg-[#0B1B42] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-[#1B3A8C] dark:text-[#DFB860]">
              2D Interactive Sandbox 01 · Bone Graft Healing Physiology
            </div>
            <h3 className="font-display text-lg font-bold text-[#0B1F4D] dark:text-white">
              Two-Phase Theory of Osteogenesis & Bone Regeneration Mechanisms
            </h3>
          </div>
          <span className="font-mono-tabular text-xs font-bold text-[#1B3A8C] dark:text-[#DFB860]">
            Week {healingWeek} · {healingWeek < 2 ? 'Phase I (Transplanted Cell Osteoid)' : 'Phase II (Angiogenesis, Host Cells & Remodeling)'}
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={16}
          step={1}
          value={healingWeek}
          onChange={(e) => setHealingWeek(Number(e.target.value))}
          className="pd-slider w-full"
          aria-label="Bone graft healing timeline in weeks"
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-center">
          <div className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] p-4">
            <svg viewBox="0 0 360 140" className="w-full h-36" role="img" aria-label="Two-phase bone graft healing curves">
              <line x1="34" y1="115" x2="340" y2="115" stroke="#64748B" strokeWidth="1.5" />
              <line x1="34" y1="20" x2="34" y2="115" stroke="#64748B" strokeWidth="1.5" />
              {/* Phase I curve (autogenous only, peaks early then fades around week 4) */}
              <path
                d="M 34 115 Q 70 30 130 95 Q 170 112 220 115"
                fill="none"
                stroke="#1B3A8C"
                strokeWidth="3"
              />
              {/* Phase II curve (begins week 2, rises into remodeling) */}
              <path
                d="M 72 115 Q 130 50 205 42 Q 280 38 335 48"
                fill="none"
                stroke="#C9A24B"
                strokeWidth="3"
              />
              {/* Scrubber line */}
              <line
                x1={34 + (healingWeek / 16) * 300}
                y1="18"
                x2={34 + (healingWeek / 16) * 300}
                y2="115"
                stroke="#DC2626"
                strokeWidth="2"
                strokeDasharray="4 2"
              />
              <text x="48" y="34" fill="#1B3A8C" fontSize="9.5" fontWeight="bold">
                Phase I (Autogenous only)
              </text>
              <text x="178" y="32" fill="#B45309" fontSize="9.5" fontWeight="bold">
                Phase II (Begins ~Wk 2)
              </text>
              <text x="34" y="132" fill="#64748B" fontSize="9">
                Wk 0 (Diffusion survival) → Wk 2 (Angiogenesis) → Wk 16 (Mature remodeling)
              </text>
            </svg>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'osteogenesis', label: 'Osteogenesis' },
                { id: 'osteoinduction', label: 'Osteoinduction' },
                { id: 'osteoconduction', label: 'Osteoconduction' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMechTab(m.id as typeof mechTab)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer ${
                    mechTab === m.id
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                      : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
              {mechTab === 'osteogenesis' &&
                'Living osteocompetent cells within the graft directly synthesize new osteoid (Phase I). Only autogenous grafts carry surviving cells — especially PMCB, which offers the highest cell concentration and nutrient diffusion.'}
              {mechTab === 'osteoinduction' &&
                'Growth factors and signaling proteins (such as BMP-2 and BMP-7) stimulate host mesenchymal/osteoprogenitor cells to differentiate into osteoblasts during Phase II.'}
              {mechTab === 'osteoconduction' &&
                'The graft acts as an inert 3D physical scaffold guiding capillary ingrowth and new bone apposition from the recipient bed (characteristic of allografts, xenografts, and synthetic alloplasts).'}
            </p>
          </div>
        </div>
      </div>

      {/* 2D SANDBOX 2: Graft Types & Platelet Concentrates (PRP / PRF / CGF) */}
      <div className="rounded-xl border border-[#D4D8E2] dark:border-[#1E3368] bg-white dark:bg-[#0B1B42] p-5 space-y-4">
        <div>
          <div className="text-xs font-medium text-[#1B3A8C] dark:text-[#DFB860]">
            2D Interactive Sandbox 02 · Graft Classification & Biologic Adjuvants
          </div>
          <h3 className="font-display text-lg font-bold text-[#0B1F4D] dark:text-white">
            Graft Materials Explorer & 1st / 2nd / 3rd Generation Platelet Concentrates
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Left: Graft Materials */}
          <div className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-2.5">
            <div className="text-xs font-bold text-[#0B1F4D] dark:text-white">Graft Source & Immunobiology</div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'autograft', label: 'Autogenous (Block / PMCB)' },
                { id: 'allograft', label: 'Allograft' },
                { id: 'xenograft', label: 'Xenograft' },
                { id: 'alloplast', label: 'Alloplast' },
                { id: 'bmp', label: 'BMP-2 / BMP-7' },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGraftCat(g.id as GraftCategory)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer ${
                    graftCat === g.id
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                      : 'bg-white dark:bg-[#0B1B42] border border-[#D4D8E2] dark:border-[#243E7E]'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
              {graftCat === 'autograft' &&
                'Same individual. Ideal combination pairs structural corticocancellous block with cellular PMCB (Particulate Marrow and Cancellous Bone). Participates in both Phase I and Phase II.'}
              {graftCat === 'allograft' &&
                'Different individual of same species. Untreated allograft triggers T-lymphocyte cell-mediated rejection; freeze-dried bone is most common. No Phase I living cells; acts via Phase II scaffold/osteoinduction; requires strict donor screening.'}
              {graftCat === 'xenograft' &&
                'Derived from another species; requires stronger processing to eliminate antigenicity, leaving an osteoconductive mineral matrix.'}
              {graftCat === 'alloplast' &&
                'Synthetic biocompatible matrices (hydroxyapatite, tricalcium phosphates, bioactive glasses). Purely osteoconductive physical scaffold with zero donor morbidity.'}
              {graftCat === 'bmp' &&
                'Transforming Growth Factor-beta (TGF-β) superfamily (>20 members; BMP-2 & BMP-7 most studied). Delivered as a liquid requiring an absorbable collagen sponge carrier to osteoinduce bone.'}
            </p>
          </div>

          {/* Right: Platelet Concentrates */}
          <div className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#0B1F4D] dark:text-white">
                Autologous Platelet Concentrates (PDGF, TGF-β, IGF, EGF, VEGF)
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'prp', label: 'PRP (1st Gen)' },
                { id: 'prf', label: 'PRF (2nd Gen)' },
                { id: 'cgf', label: 'CGF (3rd Gen)' },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPlateletGen(p.id as PlateletGen)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer ${
                    plateletGen === p.id
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                      : 'bg-white dark:bg-[#0B1B42] border border-[#D4D8E2] dark:border-[#243E7E]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2 text-[11px] font-mono-tabular">
              <div className="rounded bg-white dark:bg-[#0B1B42] p-2 border border-[#E6E8EC] dark:border-[#1B3166]">
                <div className="text-[#475569] dark:text-[#94A3B8]">Centrifuge</div>
                <div className="font-bold">
                  {plateletGen === 'prp' ? '2-Step' : plateletGen === 'prf' ? '1-Step Const.' : '1-Step Alt. Speed'}
                </div>
              </div>
              <div className="rounded bg-white dark:bg-[#0B1B42] p-2 border border-[#E6E8EC] dark:border-[#1B3166]">
                <div className="text-[#475569] dark:text-[#94A3B8]">Anticoagulant</div>
                <div className="font-bold">{plateletGen === 'prp' ? 'Required (+)' : 'None (Pure)'}</div>
              </div>
              <div className="rounded bg-white dark:bg-[#0B1B42] p-2 border border-[#E6E8EC] dark:border-[#1B3166]">
                <div className="text-[#475569] dark:text-[#94A3B8]">GF Release</div>
                <div className="font-bold">
                  {plateletGen === 'prp' ? '~24h Burst' : plateletGen === 'prf' ? '> 7 Days' : 'Up to 14 Days'}
                </div>
              </div>
            </div>
            <p className="text-xs text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
              {plateletGen === 'prp' &&
                'PRP uses a 2-step spin with anticoagulant and exogenous thrombin activation, releasing an immediate ~24-hour burst of growth factors.'}
              {plateletGen === 'prf' &&
                'PRF uses single-step constant-speed centrifugation with NO anticoagulant, trapping leukocytes (anti-inflammatory) inside a natural 3D fibrin network with sustained growth-factor release > 7 days.'}
              {plateletGen === 'cgf' &&
                'Concentrated Growth Factors (CGF) uses single-step alternating-speed centrifugation with NO anticoagulant, producing a denser, more cross-linked fibrin matrix releasing factors for up to 14 days.'}
            </p>
          </div>
        </div>
      </div>

      {/* 2D SANDBOX 3: Mandibular Reconstruction Decision Matrix */}
      <div className="rounded-xl border border-[#D4D8E2] dark:border-[#1E3368] bg-white dark:bg-[#0B1B42] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-[#1B3A8C] dark:text-[#DFB860]">
              2D Interactive Sandbox 03 · Reconstructive Ladder Comparator
            </div>
            <h3 className="font-display text-lg font-bold text-[#0B1F4D] dark:text-white">
              Mandibular Reconstruction Trade-Off Matrix
            </h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'plate', label: 'Titanium Plate Alone' },
              { id: 'nonvasc', label: 'Non-Vascularized Graft' },
              { id: 'pedicled', label: 'Pedicled Clavicle/SCM' },
              { id: 'free', label: 'Vascularized Free Flap' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setModalId(m.id as ReconModalId)}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                  modalId === m.id
                    ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                    : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          {[
            {
              label: 'Infection / Oral Contamination',
              val: modalId === 'free' ? 'High Resistance' : modalId === 'pedicled' ? 'Moderate' : modalId === 'plate' ? 'Exposure Risk' : 'High Failure Risk',
            },
            {
              label: 'Dental Implants Possible',
              val: modalId === 'plate' ? 'No (Hardware only)' : modalId === 'nonvasc' ? 'Small non-RT only' : modalId === 'pedicled' ? 'Limited' : 'Yes (Gold Standard)',
            },
            {
              label: 'IMF Avoidance',
              val: modalId === 'plate' || modalId === 'free' ? 'Permits Active Movement' : 'Requires Rigid 8–12 wk',
            },
            {
              label: 'Primary Limitation',
              val:
                modalId === 'plate'
                  ? 'Plate fracture / screw loosening / dehiscence'
                  : modalId === 'nonvasc'
                    ? 'Poor vascularity & high resorption in RT/long spans'
                    : modalId === 'pedicled'
                      ? 'Restricted arc & variable reliability'
                      : 'Microvascular expertise & longer OR time',
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] p-3"
            >
              <div className="text-[11px] text-[#475569] dark:text-[#94A3B8]">{item.label}</div>
              <div className="font-semibold text-[#0B1F4D] dark:text-white mt-0.5">{item.val}</div>
            </div>
          ))}
        </div>
      </div>
        </section>
      )}
    </div>
  );
};
