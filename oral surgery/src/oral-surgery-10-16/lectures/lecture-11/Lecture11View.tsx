import React, { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport } from '../../components/ThreeViewport';
import {
  createAnatomicalTooth,
  createContactShadow,
  createTrabecularBoneTexture,
} from '../../utils/threeHelpers';

interface Props {
  isDark: boolean;
  section?: 'all' | '3d' | '2d';
}

type SinusStage = 'child12' | 'adult' | 'edentulous';
type OacTechniqueId =
  | 'spontaneous'
  | 'gelfoam'
  | 'buccal'
  | 'bfp'
  | 'palatal'
  | 'tongue'
  | 'mesh';

export const Lecture11View: React.FC<Props> = ({ isDark, section = 'all' }) => {
  // 3D Sandbox 1 state
  const [sinusStage, setSinusStage] = useState<SinusStage>('adult');
  const [ostiumBlocked, setOstiumBlocked] = useState(false);

  const sinusRef = useRef({ stage: sinusStage, blocked: ostiumBlocked });
  sinusRef.current = { stage: sinusStage, blocked: ostiumBlocked };

  // 3D Sandbox 2 state
  const [defectMm, setDefectMm] = useState<number>(6);
  const [flapTechnique, setFlapTechnique] = useState<OacTechniqueId>('buccal');

  const oacRef = useRef({ defectMm, technique: flapTechnique });
  oacRef.current = { defectMm, technique: flapTechnique };
  const oacSyncRef = useRef<(() => void) | null>(null);

  React.useEffect(() => {
    oacSyncRef.current?.();
  }, [defectMm, flapTechnique]);

  // 2D Sandbox 1 state: Imaging & Transillumination
  const [imagingTab, setImagingTab] = useState<
    'normal' | 'acute' | 'chronic' | 'periapical' | 'pseudocyst' | 'mucocele'
  >('acute');
  const [transilluminationOn, setTransilluminationOn] = useState(true);

  // 2D Sandbox 2 state: OAC/OAF Decision Tree
  const [oacSizeInput, setOacSizeInput] = useState<number>(6);
  const [hasInfection, setHasInfection] = useState<boolean>(true);
  const [isDelayedOaf, setIsDelayedOaf] = useState<boolean>(true);
  const [adjacentRootInvolved, setAdjacentRootInvolved] = useState<boolean>(false);

  // 2D Sandbox 3 state: Sinusitis & Root Retrieval
  const [sinusType, setSinusType] = useState<'odontogenic-acute' | 'odontogenic-chronic' | 'nonodontogenic'>(
    'odontogenic-acute'
  );
  const [retrievalStep, setRetrievalStep] = useState<0 | 1 | 2>(0);

  const recommendedOacPlan = useMemo(() => {
    if (hasInfection) {
      return 'Treat acute/chronic maxillary sinusitis medically or surgically FIRST (culture & sensitivity, antibiotics, nasal decongestants, FESS/antrostomy if refractory) before definitive closure to avoid impaired drainage.';
    }
    if (isDelayedOaf) {
      return 'Delayed OAF Protocol: ENT consultation → Excise epithelialized fistula tract & all granulation tissue FIRST to expose true osseous defect (bone defect is always much larger than soft-tissue opening) → Elevate definitive flap with margins over solid bone.';
    }
    if (oacSizeInput < 2) {
      return 'Diameter < 2 mm in a healthy sinus: Typically closes spontaneously with blood clot stabilization and sinus precautions.';
    }
    if (oacSizeInput <= 5) {
      return 'Diameter 2–5 mm: Place Gelfoam or resorbable collagen plug secured with figure-of-8 sutures; close within 24 hours with regular follow-ups.';
    }
    if (oacSizeInput <= 10) {
      return 'Diameter > 5 mm (up to 10 mm): Surgical repair required — Buccal Advancement Flap (Rehrmann, ~5 mm; note 50% permanent vestibular reduction) or Buccal Fat Pad pedicle flap (4×5 mm; start mouth-opening exercises day 5 for trismus).';
    }
    if (oacSizeInput <= 15) {
      return 'Diameter > 10 mm: Palatal Rotation Flap (robust greater palatine artery, preserves buccal vestibule, thicker keratinized mucosa; avoid if prior palatoplasty, smoking, or coagulopathy).';
    }
    return 'Diameter > 15 mm or failed buccal/palatal flaps: Tongue Flap (anterior- or posterior-based; consider MMF post-op to prevent mobility failure).';
  }, [hasInfection, isDelayedOaf, oacSizeInput]);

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
          {/* 3D SANDBOX 1: Pyramidal Maxillary Sinus & Mucociliary Clearance */}
      <ThreeViewport
        title="3D Pyramidal Maxillary Sinus (Antrum of Highmore) & Ostium Drainage"
        subtitle="Explore age-related pneumatization, non-dependent ostium mechanics & posterior molar proximity"
        isDark={isDark}
        animated={true}
        presets={[
          { id: 'anterior', label: 'Anterolateral', position: [5.4, 2.2, 6.2], target: [0, 0, 0] },
          { id: 'medial', label: 'Medial Ostium', position: [-5.8, 2.5, 4.0], target: [0, 0.2, 0] },
          { id: 'floor', label: 'Sinus Floor & Roots', position: [0.5, -1.2, 6.8], target: [0, -0.5, 0] },
        ]}
        legendItems={[
          { color: '#60A5FA', label: 'Pyramidal Antrum (15–20 mL)' },
          { color: '#C9A24B', label: 'Non-Dependent Ostium (2/3 up medial wall)' },
          { color: '#FACC15', label: 'Infraorbital Canal / Foramen' },
          { color: '#F4EFE4', label: 'Maxillary Molar Roots' },
          { color: '#22C55E', label: 'Ciliated Mucus Stream (6 mm/min)' },
        ]}
        statusReadout={
          <div>
            <div className="font-semibold text-[#1B3A8C] dark:text-[#DFB860]">
              {sinusStage === 'child12'
                ? 'Age 12–13 Years: Sinus floor level with nasal cavity floor'
                : sinusStage === 'adult'
                  ? 'Adult (34×33×23 mm, 15–20 mL): Floor 7 mm below nasal floor'
                  : 'Posterior Edentulous: Sinus pneumatizes into residual alveolar ridge'}
            </div>
            <div className="mt-0.5 text-[11px]">
              Drainage: {ostiumBlocked ? 'OSTIUM OBSTRUCTED — Mucostasis & bacterial overgrowth' : 'Patent Ostium — Cilia beating ≤1000 strokes/min (6 mm/min)'}
            </div>
          </div>
        }
        fallbackDescription="3D pyramidal maxillary sinus showing medial wall ostium two-thirds up into middle meatus, zygomatic apex, orbital roof infraorbital canal, and posterior maxillary molar root relationship."
        onBuildScene={({ scene }) => {
          const root = new THREE.Group();
          scene.add(root);
          root.add(createContactShadow(4.5, 0.24));

          // Nasal cavity medial reference column
          const nasalFloorMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.65 });
          const nasalFloor = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 2.8), nasalFloorMat);
          nasalFloor.position.set(-2.35, -0.55, 0);
          root.add(nasalFloor);

          // Pyramidal Sinus Volume (4-sided pyramid lying on medial base)
          const sinusGroup = new THREE.Group();
          const wallMat = new THREE.MeshPhysicalMaterial({
            color: 0x60a5fa,
            transparent: true,
            opacity: 0.26,
            roughness: 0.15,
            side: THREE.DoubleSide,
            depthWrite: false,
          });
          // Pyramid base at medial wall (x = -1.5), apex pointing toward zygoma (x = +1.9)
          const pyrGeo = new THREE.ConeGeometry(1.55, 3.3, 4);
          pyrGeo.rotateZ(-Math.PI / 2);
          pyrGeo.rotateX(Math.PI / 4);
          const pyrMesh = new THREE.Mesh(pyrGeo, wallMat);
          pyrMesh.position.set(0.25, 0.25, 0);
          sinusGroup.add(pyrMesh);

          const wireMat = new THREE.LineBasicMaterial({ color: 0x1b3a8c, transparent: true, opacity: 0.5 });
          const edges = new THREE.LineSegments(new THREE.EdgesGeometry(pyrGeo), wireMat);
          edges.position.copy(pyrMesh.position);
          sinusGroup.add(edges);
          root.add(sinusGroup);

          // Orbital roof + Infraorbital canal (gold/yellow tube on superior wall)
          const nerveMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });
          const infraCanal = new THREE.Mesh(
            new THREE.CylinderGeometry(0.06, 0.06, 2.6, 12),
            nerveMat
          );
          infraCanal.rotation.x = Math.PI / 2;
          infraCanal.position.set(-0.2, 1.38, 0.1);
          root.add(infraCanal);

          // Non-dependent Ostium ring 2/3 up the medial wall
          const ostiumMat = new THREE.MeshStandardMaterial({
            color: 0xc9a24b,
            emissive: 0xc9a24b,
            emissiveIntensity: 0.35,
            roughness: 0.3,
          });
          const ostiumRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 12, 24), ostiumMat);
          ostiumRing.rotation.y = Math.PI / 2;
          ostiumRing.position.set(-1.42, 0.72, 0);
          root.add(ostiumRing);

          // Mucosa obstruction plug (visible when blocked)
          const plugMat = new THREE.MeshStandardMaterial({
            color: 0xdc2626,
            roughness: 0.45,
          });
          const ostiumPlug = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 14), plugMat);
          ostiumPlug.position.set(-1.42, 0.72, 0);
          root.add(ostiumPlug);

          // Fluid accumulation pool inside sinus when blocked
          const fluidMat = new THREE.MeshPhysicalMaterial({
            color: 0xf59e0b,
            transparent: true,
            opacity: 0.52,
            roughness: 0.15,
          });
          const fluidPool = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.65, 1.8), fluidMat);
          fluidPool.position.set(-0.2, -0.68, 0);
          root.add(fluidPool);

          // Alveolar ridge bone bar
          const alvMat = new THREE.MeshStandardMaterial({
            map: createTrabecularBoneTexture(),
            transparent: true,
            opacity: 0.72,
            roughness: 0.7,
          });
          const alvBone = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.55, 1.65), alvMat);
          alvBone.position.set(0.15, -1.12, 0);
          root.add(alvBone);

          // Two Maxillary Molar Teeth projecting close to sinus floor
          const teethGroup = new THREE.Group();
          const molar1 = createAnatomicalTooth({ scale: 0.78, multiRoot: true });
          molar1.rotation.x = Math.PI; // Roots pointing upward toward sinus floor
          molar1.position.set(-0.45, -1.35, 0);
          teethGroup.add(molar1);

          const molar2 = createAnatomicalTooth({ scale: 0.74, multiRoot: true });
          molar2.rotation.x = Math.PI;
          molar2.position.set(0.55, -1.35, 0);
          teethGroup.add(molar2);
          root.add(teethGroup);

          // Ciliated mucus stream particles moving upward along medial wall to ostium
          const pCount = 18;
          const pGeo = new THREE.SphereGeometry(0.055, 8, 8);
          const pMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
          const particles = new THREE.InstancedMesh(pGeo, pMat, pCount);
          const dummy = new THREE.Object3D();
          const streamCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0.4, -0.75, 0),
            new THREE.Vector3(-0.6, -0.65, 0.2),
            new THREE.Vector3(-1.25, 0.1, 0.1),
            new THREE.Vector3(-1.42, 0.72, 0),
            new THREE.Vector3(-2.1, 0.6, 0),
          ]);
          const pt = new THREE.Vector3();
          root.add(particles);

          return {
            onFrame: (_dt, elapsed) => {
              const { stage, blocked } = sinusRef.current;

              // Floor height changes with stage
              if (stage === 'child12') {
                sinusGroup.scale.set(0.85, 0.72, 0.85);
                sinusGroup.position.y = 0.25;
                teethGroup.visible = true;
              } else if (stage === 'adult') {
                sinusGroup.scale.set(1.0, 1.0, 1.0);
                sinusGroup.position.y = 0;
                teethGroup.visible = true;
              } else {
                // Edentulous pneumatization expands inferiorly into alveolar bone
                sinusGroup.scale.set(1.08, 1.24, 1.08);
                sinusGroup.position.y = -0.28;
                teethGroup.visible = false;
              }

              ostiumPlug.visible = blocked;
              fluidPool.visible = blocked;
              pMat.color.setHex(blocked ? 0xef4444 : 0x22c55e);

              for (let i = 0; i < pCount; i++) {
                const t = blocked
                  ? 0.08 + ((i / pCount) * 0.45) + Math.sin(elapsed * 2 + i) * 0.02
                  : (elapsed * 0.22 + i / pCount) % 1;
                streamCurve.getPointAt(Math.min(0.99, Math.max(0.01, t)), pt);
                dummy.position.copy(pt);
                dummy.scale.setScalar(1);
                dummy.updateMatrix();
                particles.setMatrixAt(i, dummy.matrix);
              }
              particles.instanceMatrix.needsUpdate = true;
            },
          };
        }}
        renderControls={() => (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="text-xs font-semibold text-[#0B1F4D] dark:text-[#E2E8F0] mb-1.5">
                Developmental Stage & Pneumatization
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'child12', label: 'Age 12–13 (Level w/ Nasal Floor)' },
                  { id: 'adult', label: 'Adult (7 mm Below Nasal Floor)' },
                  { id: 'edentulous', label: 'Posterior Edentulous Pneumatization' },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSinusStage(s.id as SinusStage)}
                    className={`px-2.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                      sinusStage === s.id
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-[#0B1F4D] dark:text-[#E2E8F0] mb-1.5">
                Ostium Patency & Mucociliary Transport
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setOstiumBlocked(false)}
                  className={`flex-1 px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                    !ostiumBlocked
                      ? 'bg-emerald-700 text-white'
                      : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
                  }`}
                >
                  Patent Ostium (Sterile Drainage)
                </button>
                <button
                  type="button"
                  onClick={() => setOstiumBlocked(true)}
                  className={`flex-1 px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                    ostiumBlocked
                      ? 'bg-rose-700 text-white'
                      : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
                  }`}
                >
                  Obstructed Ostium (Mucostasis & Fluid)
                </button>
              </div>
            </div>
          </div>
        )}
      />

      {/* 3D SANDBOX 2: OAC Defect & Surgical Flap Closure */}
      <ThreeViewport
        title="3D Oroantral Communication (OAC) & Flap Reconstruction Sandbox"
        subtitle="Adjust defect diameter (1–18 mm) and visualize surgical closure techniques"
        isDark={isDark}
        animated={false}
        presets={[
          { id: 'occlusal', label: 'Palatal / Occlusal', position: [0.4, 5.6, 4.4], target: [0, 0, 0] },
          { id: 'buccal', label: 'Buccal Vestibule', position: [4.8, 2.0, 4.8], target: [0, 0, 0] },
          { id: 'palate', label: 'Palate View', position: [-4.2, 3.2, 4.2], target: [0, 0, 0] },
        ]}
        legendItems={[
          { color: '#E9DEC8', label: 'Maxillary Alveolar Bone' },
          { color: '#E27D84', label: 'Gingival / Palatal Mucosa' },
          { color: '#FACC15', label: 'Buccal Fat Pad / Greater Palatine Pedicle' },
          { color: '#1B3A8C', label: 'Active Closure Flap / Membrane' },
        ]}
        statusReadout={
          <div>
            <div className="font-semibold text-[#1B3A8C] dark:text-[#DFB860]">
              Defect Diameter: {defectMm} mm · Active Technique: {flapTechnique.toUpperCase()}
            </div>
            <div className="mt-0.5 text-[11px]">
              {defectMm < 2
                ? '< 2 mm: Spontaneous closure likely in healthy sinus'
                : defectMm <= 5
                  ? '2–5 mm: Gelfoam / Collagen plug + Figure-of-8 suture'
                  : defectMm <= 10
                    ? '> 5 mm: Surgical flap indicated (Buccal Advancement or BFP)'
                    : defectMm <= 15
                      ? '> 10 mm: Palatal Rotation Flap (Greater Palatine Artery)'
                      : '> 15 mm: Tongue Flap (consider MMF) or failed flap salvage'}
            </div>
          </div>
        }
        fallbackDescription="3D posterior maxillary defect illustrating OAC diameter and closure via Rehrmann buccal advancement flap, buccal fat pad, greater palatine palatal rotation flap, tongue flap, or titanium mesh."
        onBuildScene={({ scene, requestRender }) => {
          const root = new THREE.Group();
          scene.add(root);
          root.add(createContactShadow(4.4, 0.25));

          // Maxillary bone ridge + palate block
          const boneMat = new THREE.MeshStandardMaterial({
            map: createTrabecularBoneTexture(),
            roughness: 0.72,
          });
          const ridgeLeft = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.0, 2.4), boneMat);
          ridgeLeft.position.set(-1.75, -0.3, 0);
          root.add(ridgeLeft);

          const ridgeRight = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.0, 2.4), boneMat);
          ridgeRight.position.set(1.75, -0.3, 0);
          root.add(ridgeRight);

          // Adjacent molar teeth flanking the defect
          const t1 = createAnatomicalTooth({ scale: 0.75, multiRoot: true });
          t1.position.set(-1.7, 0.55, 0.2);
          root.add(t1);
          const t2 = createAnatomicalTooth({ scale: 0.75, multiRoot: true });
          t2.position.set(1.7, 0.55, 0.2);
          root.add(t2);

          // Buccal mucosa & Palatal mucosa plates
          const mucosaMat = new THREE.MeshPhysicalMaterial({
            color: 0xe27d84,
            roughness: 0.35,
            clearcoat: 0.45,
          });
          const palatalBed = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.32, 1.8), mucosaMat);
          palatalBed.position.set(0, 0.16, -1.6);
          root.add(palatalBed);

          const buccalBed = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.35, 1.1), mucosaMat);
          buccalBed.position.set(0, -0.1, 1.55);
          root.add(buccalBed);

          // Dark OAC perforation ring (scales with defectMm)
          const holeMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
          const holeDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.9, 28), holeMat);
          holeDisk.position.set(0, -0.25, 0.1);
          root.add(holeDisk);

          // Surgical closure elements (toggled by technique)
          const plugMesh = new THREE.Mesh(
            new THREE.CylinderGeometry(0.42, 0.38, 0.42, 24),
            new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 })
          );
          plugMesh.position.set(0, 0.24, 0.1);
          root.add(plugMesh);

          // Buccal Advancement Flap (trapezoidal wide base)
          const flapMat = new THREE.MeshPhysicalMaterial({
            color: 0xd94662,
            roughness: 0.32,
            clearcoat: 0.5,
          });
          const buccalFlap = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.18, 1.7), flapMat);
          buccalFlap.position.set(0, 0.38, 0.55);
          root.add(buccalFlap);

          // Buccal Fat Pad Lobulated Pedicle (yellow adipose)
          const bfpMat = new THREE.MeshPhysicalMaterial({
            color: 0xfacc15,
            roughness: 0.38,
            clearcoat: 0.6,
          });
          const bfpMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.25, 8, 16), bfpMat);
          bfpMesh.rotation.x = Math.PI / 2;
          bfpMesh.position.set(0, 0.38, 0.45);
          root.add(bfpMesh);

          // Palatal Rotation Flap + Greater Palatine Artery
          const palatalGroup = new THREE.Group();
          const palFlap = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.2, 2.0), flapMat);
          palFlap.position.set(0.1, 0.42, -0.5);
          palFlap.rotation.y = 0.35;
          palatalGroup.add(palFlap);
          const gpa = new THREE.Mesh(
            new THREE.CylinderGeometry(0.06, 0.06, 2.0, 12),
            new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3 })
          );
          gpa.rotation.x = Math.PI / 2;
          gpa.rotation.z = -0.35;
          gpa.position.set(0.1, 0.53, -0.5);
          palatalGroup.add(gpa);
          root.add(palatalGroup);

          // Tongue Flap
          const tongueFlap = new THREE.Mesh(
            new THREE.BoxGeometry(1.3, 0.28, 2.2),
            new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.55 })
          );
          tongueFlap.position.set(0, 0.46, -0.2);
          root.add(tongueFlap);

          // Titanium Mesh / Collagen Membrane
          const meshPlate = new THREE.Mesh(
            new THREE.BoxGeometry(1.6, 0.08, 1.4),
            new THREE.MeshPhysicalMaterial({
              color: 0x94a3b8,
              metalness: 0.88,
              roughness: 0.25,
              wireframe: true,
            })
          );
          meshPlate.position.set(0, 0.34, 0.1);
          root.add(meshPlate);

          const syncVisuals = () => {
            const { defectMm: mm, technique } = oacRef.current;
            const holeScale = Math.max(0.22, mm / 9.5);
            holeDisk.scale.set(holeScale, 1, holeScale);

            plugMesh.visible = technique === 'gelfoam';
            buccalFlap.visible = technique === 'buccal';
            bfpMesh.visible = technique === 'bfp';
            palatalGroup.visible = technique === 'palatal';
            tongueFlap.visible = technique === 'tongue';
            meshPlate.visible = technique === 'mesh';

            // Rehrmann buccal flap shortens buccal vestibule visually
            buccalBed.position.y = technique === 'buccal' ? 0.14 : -0.1;
            requestRender();
          };

          // Attach updater to ref for external react triggers
          oacSyncRef.current = syncVisuals;
          syncVisuals();

          return {
            onFrame: () => {},
            onDispose: () => {
              oacSyncRef.current = null;
            },
          };
        }}
        renderControls={() => (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-[#0B1F4D] dark:text-[#E2E8F0]">OAC Defect Diameter</span>
                  <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#DFB860]">
                    {defectMm} mm
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={18}
                  step={1}
                  value={defectMm}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setDefectMm(val);
                    if (val < 2) setFlapTechnique('spontaneous');
                    else if (val <= 5) setFlapTechnique('gelfoam');
                    else if (val <= 9) setFlapTechnique('buccal');
                    else if (val <= 15) setFlapTechnique('palatal');
                    else setFlapTechnique('tongue');
                  }}
                  className="pd-slider w-full"
                  aria-label="OAC defect diameter in millimeters"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'spontaneous', label: 'Spontaneous (<2mm)' },
                  { id: 'gelfoam', label: 'Gelfoam + Fig-8 (2–5mm)' },
                  { id: 'buccal', label: 'Buccal Flap (~5mm)' },
                  { id: 'bfp', label: 'Buccal Fat Pad (4×5mm)' },
                  { id: 'palatal', label: 'Palatal Rotation (>10mm)' },
                  { id: 'tongue', label: 'Tongue Flap (>15mm)' },
                  { id: 'mesh', label: 'Ti Mesh / Membrane' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFlapTechnique(opt.id as OacTechniqueId)}
                    className={`px-2.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                      flapTechnique === opt.id
                        ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                        : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
              Clinical note: Buccal Advancement Flap (Rehrmann) causes permanent reduction of the buccal vestibule in 50% of cases; Palatal Rotation Flap preserves the vestibule using the greater palatine artery.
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
          {/* 2D SANDBOX 1: Clinical Transillumination & Radiographic Findings */}
      <div className="rounded-xl border border-[#D4D8E2] dark:border-[#1E3368] bg-white dark:bg-[#0B1B42] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-[#1B3A8C] dark:text-[#DFB860]">
              2D Interactive Sandbox 01 · Diagnostic Imaging & Transillumination
            </div>
            <h3 className="font-display text-lg font-bold text-[#0B1F4D] dark:text-white">
              Waters (37°) Radiograph, Antral Cysts & Fiberoptic Transillumination
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setTransilluminationOn((t) => !t)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              transilluminationOn
                ? 'bg-[#C9A24B] text-[#061029]'
                : 'bg-[#E6E8EC] text-[#0B1F4D] dark:bg-[#14295E] dark:text-[#CBD5E1]'
            }`}
          >
            {transilluminationOn ? 'Palatal Fiberoptic Light: ON' : 'Palatal Fiberoptic Light: OFF'}
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'normal', label: 'Normal Antrum' },
            { id: 'acute', label: 'Acute Sinusitis (Air-Fluid)' },
            { id: 'chronic', label: 'Chronic (Mucosal Thickening)' },
            { id: 'periapical', label: 'Periapical Cyst' },
            { id: 'pseudocyst', label: 'Antral Pseudocyst' },
            { id: 'mucocele', label: 'Surgical Ciliated Cyst (Mucocele)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setImagingTab(tab.id as typeof imagingTab)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                imagingTab === tab.id
                  ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                  : 'bg-[#FAF8F3] dark:bg-[#081536] border border-[#D4D8E2] dark:border-[#243E7E] text-[#0B1F4D] dark:text-[#CBD5E1]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-center">
          {/* Interactive SVG Radiograph / Transillumination Viewer */}
          <div className="rounded-lg border border-[#1E3368] bg-[#060E24] p-4 text-white">
            <svg viewBox="0 0 380 200" className="w-full h-48" role="img" aria-label="Maxillary sinus diagnostic view">
              {/* Left side: Healthy comparison */}
              <text x="20" y="18" fill="#94A3B8" fontSize="10" fontWeight="600">
                LEFT (HEALTHY CONTROL)
              </text>
              <path
                d="M 30 45 L 155 45 L 145 145 Q 95 160 40 135 Z"
                fill={transilluminationOn ? '#FDE047' : '#0F172A'}
                fillOpacity={transilluminationOn ? 0.35 : 1}
                stroke="#E2E8F0"
                strokeWidth="2.5"
              />
              <text x="52" y="102" fill="#CBD5E1" fontSize="10">
                {transilluminationOn ? 'Bright Glow' : 'Radiolucent'}
              </text>

              {/* Right side: Pathology side */}
              <text x="205" y="18" fill="#DFB860" fontSize="10" fontWeight="600">
                RIGHT (SELECTED CONDITION)
              </text>
              <path
                d="M 215 45 L 340 45 L 330 145 Q 280 160 225 135 Z"
                fill={
                  imagingTab === 'normal'
                    ? transilluminationOn
                      ? '#FDE047'
                      : '#0F172A'
                    : '#1E293B'
                }
                fillOpacity={imagingTab === 'normal' && transilluminationOn ? 0.35 : 0.85}
                stroke="#E2E8F0"
                strokeWidth="2.5"
              />

              {imagingTab === 'acute' && (
                <>
                  <path d="M 222 100 L 334 100 L 330 145 Q 280 160 225 135 Z" fill="#F59E0B" fillOpacity="0.6" />
                  <line x1="222" y1="100" x2="334" y2="100" stroke="#FBBF24" strokeWidth="2" strokeDasharray="4 2" />
                  <text x="234" y="128" fill="#FEF3C7" fontSize="10" fontWeight="600">
                    Air-Fluid Level
                  </text>
                </>
              )}

              {imagingTab === 'chronic' && (
                <>
                  <path
                    d="M 218 48 L 337 48 L 328 142 Q 280 156 227 132 Z"
                    fill="none"
                    stroke="#F87171"
                    strokeWidth="10"
                    strokeOpacity="0.55"
                  />
                  <circle cx="280" cy="128" r="14" fill="#F87171" fillOpacity="0.7" />
                  <text x="234" y="96" fill="#FECACA" fontSize="10" fontWeight="600">
                    Mucosal Thickening + Polyp
                  </text>
                </>
              )}

              {imagingTab === 'periapical' && (
                <>
                  <path
                    d="M 250 148 A 26 26 0 1 1 305 148"
                    fill="#334155"
                    stroke="#F8FAFC"
                    strokeWidth="3"
                  />
                  <text x="228" y="114" fill="#F8FAFC" fontSize="10" fontWeight="600">
                    Radiopaque Osseous Margin
                  </text>
                </>
              )}

              {imagingTab === 'pseudocyst' && (
                <>
                  <path d="M 245 146 Q 280 92 315 146 Z" fill="#94A3B8" fillOpacity="0.65" />
                  <text x="230" y="92" fill="#E2E8F0" fontSize="10" fontWeight="600">
                    Dome-Shaped Serum (2–10%)
                  </text>
                </>
              )}

              {imagingTab === 'mucocele' && (
                <>
                  <circle cx="280" cy="108" r="34" fill="#DC2626" fillOpacity="0.45" stroke="#FCA5A5" strokeWidth="2" />
                  <text x="226" y="64" fill="#FECACA" fontSize="10" fontWeight="600">
                    Expansile Erosive Cyst
                  </text>
                </>
              )}

              <text x="20" y="186" fill="#94A3B8" fontSize="9.5">
                Waters View (Occipitomental): Head tipped 37° to central beam · CBCT/CT provides highest precision
              </text>
            </svg>
          </div>

          <div className="space-y-2.5 text-sm text-[#334155] dark:text-[#CBD5E1]">
            <div className="font-display font-bold text-[#0B1F4D] dark:text-white">
              {imagingTab === 'normal' && 'Normal Maxillary Antrum'}
              {imagingTab === 'acute' && 'Acute Maxillary Sinusitis (Air-Fluid Level)'}
              {imagingTab === 'chronic' && 'Chronic Maxillary Sinusitis'}
              {imagingTab === 'periapical' && 'Odontogenic Periapical Cyst / Granuloma'}
              {imagingTab === 'pseudocyst' && 'Antral Pseudocyst (Non-Epithelialized)'}
              {imagingTab === 'mucocele' && 'Sinus Mucocele / Surgical Ciliated Cyst'}
            </div>
            <p className="text-xs leading-relaxed">
              {imagingTab === 'normal' &&
                'Air-filled radiolucent cavity outlined peripherally by a well-demarcated layer of cortical bone. Bright light transmits symmetrically during palatal fiberoptic transillumination.'}
              {imagingTab === 'acute' &&
                'Accumulation of fluid/pus decreases transillumination and produces characteristic air-fluid levels. Patients frequently report dental percussion pain across several maxillary posterior teeth.'}
              {imagingTab === 'chronic' &&
                'Shows mucosal hypertrophy/thickening, sinus opacification, and nasal or antral polyps. Lasts > 4 weeks with postnasal drainage, halitosis, and reduced taste/smell.'}
              {imagingTab === 'periapical' &&
                'Distinguished from normal sinus anatomy by direct association with a tooth apex and a radiopaque osseous margin separating the lesion from the sinus cavity.'}
              {imagingTab === 'pseudocyst' &&
                'Seen in 2–10% of panoramic radiographs; caused by serum (not mucus) accumulation under sinus mucosa. Of no clinical consequence, requires NO treatment, and often resolves spontaneously.'}
              {imagingTab === 'mucocele' &&
                'True epithelium-lined cyst often following prior sinus surgery (postoperative maxillary cyst). Can become expansile, erode sinus walls, and requires surgical removal and biopsy. (Retention cysts from blocked gland ducts are usually too small to appear on radiographs.)'}
            </p>
          </div>
        </div>
      </div>

      {/* 2D SANDBOX 2: OAC / OAF Decision Matrix */}
      <div className="rounded-xl border border-[#D4D8E2] dark:border-[#1E3368] bg-white dark:bg-[#0B1B42] p-5 space-y-4">
        <div>
          <div className="text-xs font-medium text-[#1B3A8C] dark:text-[#DFB860]">
            2D Interactive Sandbox 02 · Clinical Decision Simulator
          </div>
          <h3 className="font-display text-lg font-bold text-[#0B1F4D] dark:text-white">
            OAC / Delayed Oroantral Fistula (OAF) Management Engine
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] p-3">
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span>Defect Size</span>
              <span className="font-mono-tabular text-[#1B3A8C] dark:text-[#DFB860]">{oacSizeInput} mm</span>
            </div>
            <input
              type="range"
              min={1}
              max={18}
              value={oacSizeInput}
              onChange={(e) => setOacSizeInput(Number(e.target.value))}
              className="pd-slider w-full"
              aria-label="Clinical defect size in mm"
            />
          </div>

          <button
            type="button"
            onClick={() => setHasInfection((v) => !v)}
            className={`rounded-lg border p-3 text-left text-xs cursor-pointer transition-colors ${
              hasInfection
                ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200'
                : 'border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] text-[#0B1F4D] dark:text-[#E2E8F0]'
            }`}
          >
            <div className="font-bold">Sinus Infection Present?</div>
            <div className="mt-1">{hasInfection ? 'YES — Acute/Chronic Sinusitis' : 'NO — Healthy Sinus'}</div>
          </button>

          <button
            type="button"
            onClick={() => setIsDelayedOaf((v) => !v)}
            className={`rounded-lg border p-3 text-left text-xs cursor-pointer transition-colors ${
              isDelayedOaf
                ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
                : 'border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] text-[#0B1F4D] dark:text-[#E2E8F0]'
            }`}
          >
            <div className="font-bold">Timing of Diagnosis</div>
            <div className="mt-1">{isDelayedOaf ? 'Delayed (>24h / Epithelialized OAF)' : 'Immediate (<24h Fresh OAC)'}</div>
          </button>

          <button
            type="button"
            onClick={() => setAdjacentRootInvolved((v) => !v)}
            className={`rounded-lg border p-3 text-left text-xs cursor-pointer transition-colors ${
              adjacentRootInvolved
                ? 'border-[#1B3A8C] bg-[#1B3A8C]/10 dark:border-[#C9A24B] dark:bg-[#C9A24B]/15'
                : 'border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330]'
            }`}
          >
            <div className="font-bold">Adjacent Tooth Root Proximity?</div>
            <div className="mt-1">
              {adjacentRootInvolved ? 'YES — Extraction of adjacent tooth may be required' : 'NO — Clear alveolar bone'}
            </div>
          </button>
        </div>

        <div className="rounded-lg border border-[#1B3A8C]/30 dark:border-[#C9A24B]/40 bg-[#FAF8F3] dark:bg-[#071330] p-4 text-xs sm:text-sm text-[#0B1F4D] dark:text-[#F1F5F9] space-y-1.5">
          <div className="font-bold text-[#1B3A8C] dark:text-[#DFB860]">Recommended Lecture Protocol:</div>
          <p className="leading-relaxed">{recommendedOacPlan}</p>
          <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
            Post-op care (Buccal Advancement): Antibiotic 7 days, nasal decongestant 5 days, analgesic, suture removal at 14 days. Valsalva (nose blowing) test predicts OAC.
          </p>
        </div>
      </div>

      {/* 2D SANDBOX 3: Microbiology & Displaced Root Retrieval */}
      <div className="rounded-xl border border-[#D4D8E2] dark:border-[#1E3368] bg-white dark:bg-[#0B1B42] p-5 space-y-4">
        <div>
          <div className="text-xs font-medium text-[#1B3A8C] dark:text-[#DFB860]">
            2D Interactive Sandbox 03 · Microbiology & Foreign Body Retrieval
          </div>
          <h3 className="font-display text-lg font-bold text-[#0B1F4D] dark:text-white">
            Sinusitis Pathogens, Antibiotic Regimens & Displaced Root Retrieval
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'odontogenic-acute', label: 'Odontogenic Acute (<2 wk)' },
                { id: 'odontogenic-chronic', label: 'Odontogenic Chronic (>4 wk)' },
                { id: 'nonodontogenic', label: 'Non-Odontogenic' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSinusType(t.id as typeof sinusType)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                    sinusType === t.id
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                      : 'bg-white dark:bg-[#0B1B42] border border-[#D4D8E2] dark:border-[#243E7E]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="text-xs space-y-1.5 text-[#334155] dark:text-[#CBD5E1]">
              {sinusType === 'odontogenic-acute' && (
                <>
                  <p><strong>Share:</strong> 10–12% of all maxillary sinusitis cases are odontogenic.</p>
                  <p><strong>Pathogens:</strong> Aerobic <em>S. pneumoniae</em>, <em>S. aureus</em> + anaerobic Gram-negative bacilli, <em>Peptostreptococcus</em> spp., <em>Fusobacterium</em> spp.</p>
                  <p><strong>Symptoms:</strong> Fever, malaise, facial swelling, pain when bending forward.</p>
                </>
              )}
              {sinusType === 'odontogenic-chronic' && (
                <>
                  <p><strong>Duration:</strong> Lasts &gt; 4 weeks; mixed aerobic & anaerobic flora.</p>
                  <p><strong>Symptoms:</strong> Postnasal drainage, halitosis, diminished sense of taste and smell.</p>
                  <p><strong>Refractory Surgery:</strong> FESS (transnasal minimally invasive) or Caldwell-Luc antrostomy.</p>
                </>
              )}
              {sinusType === 'nonodontogenic' && (
                <>
                  <p><strong>Important Aerobes:</strong> <em>S. pneumoniae</em>, <em>H. influenzae</em>, <em>Branhamella catarrhalis</em>.</p>
                  <p><strong>Anaerobes:</strong> <em>S. viridans</em>, <em>S. aureus</em>, Enterobacteriaceae, <em>Fusobacterium</em>.</p>
                </>
              )}
              <p className="pt-1 border-t border-[#D4D8E2] dark:border-[#1E3368]">
                <strong>Lecture Medical Regimen (≥10 days):</strong> Augmentin 875 mg BID, Clindamycin 300 mg QID, or Cefixime 400 mg once daily + culture/sensitivity if purulent + decongestants/antihistamines/steroids. Untreated spread risks orbital cellulitis & cavernous sinus thrombosis.
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-[#E6E8EC] dark:border-[#1B3166] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-3">
            <div className="text-xs font-bold text-[#0B1F4D] dark:text-white">
              Displaced Root Tip / Instrument Retrieval Escalation Ladder
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {['1. Locate (Radiograph)', '2. Socket / Suction', '3. Caldwell-Luc'].map((step, i) => (
                <button
                  key={step}
                  type="button"
                  onClick={() => setRetrievalStep(i as 0 | 1 | 2)}
                  className={`px-2 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                    retrievalStep === i
                      ? 'bg-[#1B3A8C] text-white dark:bg-[#C9A24B] dark:text-[#061029]'
                      : 'bg-white dark:bg-[#0B1B42] border border-[#D4D8E2] dark:border-[#243E7E]'
                  }`}
                >
                  {step}
                </button>
              ))}
            </div>
            <div className="rounded-md bg-white dark:bg-[#0B1B42] border border-[#D4D8E2] dark:border-[#1E3368] p-3 text-xs leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
              {retrievalStep === 0 &&
                'Use periapical, occlusal, or panoramic radiographs (or CBCT) to confirm whether the displaced root fragment or broken instrument lies inside the sinus versus beneath the sinus mucosa.'}
              {retrievalStep === 1 &&
                'Slightly enlarge the initial socket opening for direct visualization and retrieve with small forceps or suction. Irrigating/flooding the sinus with saline followed by suction frequently brings the root tip close to the opening.'}
              {retrievalStep === 2 &&
                'If conservative socket retrieval fails, open the sinus via a Caldwell-Luc lateral antral approach to directly visualize and retrieve the displaced root or foreign body, followed by closure.'}
            </div>
          </div>
        </div>
      </div>
        </section>
      )}
    </div>
  );
};
