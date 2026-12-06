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

export const Lecture03RegenerationGtr: React.FC<LectureProps> = ({ isDark }) => {
  // 3D Sandbox 1: GTR Membrane & 4-Cell Race
  const [membraneType, setMembraneType] = useState<'none' | 'eptfe' | 'resorbable'>('eptfe');
  const [defectWalls, setDefectWalls] = useState<'1wall' | '2wall' | '3wall'>('3wall');
  const [gtrWeeks, setGtrWeeks] = useState<number>(6);

  // 3D Sandbox 2: Biologic Width & Probe Penetration
  const [probeDepthMm, setProbeDepthMm] = useState<number>(3.0);
  const [showGraftFill, setShowGraftFill] = useState<boolean>(true);

  // 2D Sandbox 1: CAL Calculator
  const [gmPosition, setGmPosition] = useState<'coronal' | 'cej' | 'apical'>('apical');
  const [gmOffsetMm, setGmOffsetMm] = useState<number>(2.0);
  const [calProbeMm, setCalProbeMm] = useState<number>(4.0);

  // 2D Sandbox 2: Graft & Gen 1-3 Selector
  const [graftKey, setGraftKey] = useState<'autogenous' | 'dfdba' | 'xenograft' | 'alloplast' | 'emd'>('dfdba');

  // 2D Sandbox 3: Outcomes & Root Conditioning
  const [outcomeKey, setOutcomeKey] = useState<'regeneration' | 'repair' | 'new_attach' | 'reattach' | 'adaptation'>('regeneration');

  // 2D Sandbox 4: Evaluation Method
  const [evalKey, setEvalKey] = useState<'clinical' | 'radiograph' | 'reentry' | 'histology'>('clinical');

  const s1Refs = useRef<{
    membraneMesh?: THREE.Mesh;
    epiDowngrowth?: THREE.Mesh;
    pdlUpwardFill?: THREE.Mesh;
    boneWallLeft?: THREE.Mesh;
    boneWallBack?: THREE.Mesh;
  }>({});

  const s2Refs = useRef<{
    probeGroup?: THREE.Group;
    graftParticles?: THREE.Group;
  }>({});

  const computedCal =
    gmPosition === 'cej'
      ? calProbeMm
      : gmPosition === 'apical'
        ? calProbeMm + gmOffsetMm
        : Math.max(0, calProbeMm - gmOffsetMm);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* 3D SANDBOX 1: GTR Membrane & 4-Cell Race */}
        <ThreeStage
          title="3D GTR Barrier & 4-Cell Repopulation Race"
          subtitle="Exclude fast epithelium & gingival CT so slow PDL & bone cells regenerate attachment"
          badgeText="3D Sandbox 3A"
          isDark={isDark}
          defaultCameraPos={[4.4, 3.0, 5.2]}
          defaultTarget={[0, -0.2, 0]}
          legend={[
            { label: 'GTR Barrier', color: '#FAF8F3' },
            { label: 'Epithelium (Long JE)', color: '#38bdf8' },
            { label: 'PDL Regeneration', color: '#C9A24B' },
          ]}
          accessibleSummary="3D intrabony defect model showing 1-wall, 2-wall, and 3-wall bone defects with or without non-resorbable ePTFE or resorbable collagen GTR barriers controlling epithelial downgrowth vs. PDL regeneration."
          onSetup={({ scene }) => {
            const { materials, disposeTextures } = createPeriodontalMaterials();
            const tooth = buildSingleRootedTooth(materials, 1.0);
            scene.add(tooth);

            // Base bone floor & tooth-adjacent defect walls
            const floor = new THREE.Mesh(
              new THREE.BoxGeometry(2.8, 0.9, 2.0),
              materials.cancellousBone
            );
            floor.position.set(0.3, -1.55, 0);
            scene.add(floor);

            // Wall 1 (Distal/Right wall always present)
            const wall1 = new THREE.Mesh(
              new THREE.BoxGeometry(0.7, 1.0, 1.8),
              materials.cancellousBone
            );
            wall1.position.set(1.25, -0.62, 0);
            scene.add(wall1);

            // Wall 2 (Back/Lingual wall for 2-wall and 3-wall)
            const boneWallBack = new THREE.Mesh(
              new THREE.BoxGeometry(1.1, 1.0, 0.5),
              materials.cancellousBone
            );
            boneWallBack.position.set(0.55, -0.62, -0.65);
            scene.add(boneWallBack);

            // Wall 3 (Front/Buccal partial cutaway wall for 3-wall)
            const boneWallLeft = new THREE.Mesh(
              new THREE.BoxGeometry(1.1, 0.85, 0.35),
              materials.corticalBone
            );
            boneWallLeft.position.set(0.55, -0.68, 0.65);
            scene.add(boneWallLeft);

            // GTR Barrier draped over defect against root neck
            const membraneMat = new THREE.MeshPhysicalMaterial({
              color: 0xfaf8f3,
              roughness: 0.45,
              transparent: true,
              opacity: 0.9,
              side: THREE.DoubleSide,
            });
            const membraneMesh = new THREE.Mesh(
              new THREE.CylinderGeometry(0.95, 1.08, 1.15, 16, 1, true, -0.2, Math.PI * 0.72),
              membraneMat
            );
            membraneMesh.position.set(0.32, -0.5, 0);
            scene.add(membraneMesh);

            // Epithelial downgrowth wedge (cyan)
            const epiDowngrowth = new THREE.Mesh(
              new THREE.CylinderGeometry(0.45, 0.42, 1.1, 16, 1, true, -0.4, Math.PI * 0.9),
              new THREE.MeshStandardMaterial({
                color: 0x38bdf8,
                transparent: true,
                opacity: 0.82,
                side: THREE.DoubleSide,
              })
            );
            epiDowngrowth.position.set(0, -0.35, 0);
            scene.add(epiDowngrowth);

            // PDL + New Cementum/Bone upward regeneration fill (Gold)
            const pdlUpwardFill = new THREE.Mesh(
              new THREE.BoxGeometry(0.75, 0.95, 0.85),
              new THREE.MeshStandardMaterial({
                color: 0xc9a24b,
                transparent: true,
                opacity: 0.82,
              })
            );
            pdlUpwardFill.position.set(0.62, -0.65, 0);
            scene.add(pdlUpwardFill);

            s1Refs.current = {
              membraneMesh,
              epiDowngrowth,
              pdlUpwardFill,
              boneWallLeft,
              boneWallBack,
            };

            return () => {
              disposeTextures();
            };
          }}
          onUpdate={() => {
            const r = s1Refs.current;
            if (!r.membraneMesh || !r.epiDowngrowth || !r.pdlUpwardFill || !r.boneWallLeft || !r.boneWallBack) return;

            r.boneWallBack.visible = defectWalls === '2wall' || defectWalls === '3wall';
            r.boneWallLeft.visible = defectWalls === '3wall';

            const hasMembrane = membraneType !== 'none';
            r.membraneMesh.visible =
              hasMembrane && !(membraneType === 'eptfe' && gtrWeeks > 6);

            const mMat = r.membraneMesh.material as THREE.MeshPhysicalMaterial;
            if (membraneType === 'resorbable') {
              mMat.color.setHex(0xe8d5b7);
              mMat.opacity = Math.max(0.2, 0.9 - (gtrWeeks / 18) * 0.7);
            } else {
              mMat.color.setHex(0xfaf8f3);
              mMat.opacity = 0.92;
            }

            const t = Math.min(1, gtrWeeks / 12);
            const wallBonus = defectWalls === '3wall' ? 1 : defectWalls === '2wall' ? 0.78 : 0.35;

            if (!hasMembrane) {
              // Epithelium wins the race down the root!
              r.epiDowngrowth.visible = true;
              r.epiDowngrowth.scale.set(1, 0.25 + 0.85 * t, 1);
              r.pdlUpwardFill.scale.set(1, 0.15 * t, 1);
            } else {
              // GTR blocks epithelial downgrowth; PDL fills upward
              r.epiDowngrowth.visible = true;
              r.epiDowngrowth.scale.set(1, 0.16, 1);
              r.pdlUpwardFill.scale.set(1, Math.max(0.1, t * wallBonus), 1);
            }
          }}
          controls={
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <SegmentedControl
                  label="GTR Barrier Membrane"
                  value={membraneType}
                  onChange={setMembraneType}
                  options={[
                    { id: 'none', label: 'No Barrier (Control)' },
                    { id: 'eptfe', label: 'ePTFE (Remove 3–6w)' },
                    { id: 'resorbable', label: 'Resorbable Collagen' },
                  ]}
                />
                <SegmentedControl
                  label="Intrabony Walls"
                  value={defectWalls}
                  onChange={setDefectWalls}
                  options={[
                    { id: '3wall', label: '3-Wall (Best)' },
                    { id: '2wall', label: '2-Wall (Good)' },
                    { id: '1wall', label: '1-Wall (Poor)' },
                  ]}
                />
              </div>
              <RangeSlider
                id="l3-gtr-wks"
                label="Post-GTR Healing Time"
                value={gtrWeeks}
                min={1}
                max={16}
                step={1}
                unit="wks"
                onChange={setGtrWeeks}
              />
              <div className="text-xs rounded-xl px-3 py-2 bg-white dark:bg-[#0B1F4D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3]">
                {membraneType === 'none'
                  ? 'Without barrier exclusion, oral epithelium migrates fastest along the root → healing by Repair (Long Junctional Epithelium).'
                  : membraneType === 'eptfe' && gtrWeeks > 6
                    ? 'ePTFE non-resorbable barrier removed at 3–6 weeks; regenerated PDL & bone continue maturing.'
                    : `Barrier excludes epithelium/gingival CT; ${defectWalls === '3wall' ? '3-wall space preservation yields optimal regeneration.' : defectWalls === '2wall' ? '2-wall defect heals predictably.' : '1-wall defect provides limited space/vascular support.'}`}
              </div>
            </div>
          }
        />

        {/* 3D SANDBOX 2: Biologic Width & Bone Sounding */}
        <ThreeStage
          title="3D Biologic Width (Gargiulo 2.04 mm) & Probing"
          subtitle="Visualize 0.69 mm sulcus, 0.97 mm JE, 1.07 mm CT, 0.3 mm probe penetration & graft fill"
          badgeText="3D Sandbox 3B"
          isDark={isDark}
          defaultCameraPos={[4.1, 2.5, 4.9]}
          defaultTarget={[0, 0.0, 0]}
          legend={[
            { label: 'Sulcus (0.69 mm)', color: '#f4a5b2' },
            { label: 'JE (0.97 mm)', color: '#38bdf8' },
            { label: 'CT Attachment (1.07 mm)', color: '#C9A24B' },
          ]}
          accessibleSummary="3D dentogingival junction cutaway displaying Gargiulo et al. biologic width measurements (0.69 mm histological sulcus, 0.97 mm epithelial attachment, 1.07 mm connective tissue attachment = 2.04 mm total) with an interactive periodontal probe."
          onSetup={({ scene }) => {
            const { materials, disposeTextures } = createPeriodontalMaterials();
            const tooth = buildSingleRootedTooth(materials, 1.0);
            scene.add(tooth);

            // Sulcus cuff (0.69 mm band)
            const sulcusRing = new THREE.Mesh(
              new THREE.CylinderGeometry(0.62, 0.64, 0.25, 22, 1, false, -0.4, Math.PI * 1.4),
              materials.gingiva
            );
            sulcusRing.position.y = 0.22;
            scene.add(sulcusRing);

            // Junctional Epithelium band (0.97 mm)
            const jeBand = new THREE.Mesh(
              new THREE.CylinderGeometry(0.56, 0.56, 0.34, 22, 1, false, -0.4, Math.PI * 1.4),
              new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4 })
            );
            jeBand.position.y = -0.08;
            scene.add(jeBand);

            // Connective Tissue Attachment band (1.07 mm)
            const ctBand = new THREE.Mesh(
              new THREE.CylinderGeometry(0.58, 0.6, 0.38, 22, 1, false, -0.4, Math.PI * 1.4),
              new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.45 })
            );
            ctBand.position.y = -0.44;
            scene.add(ctBand);

            // Alveolar bone crest below CT
            const boneBase = new THREE.Mesh(
              new THREE.CylinderGeometry(0.95, 1.05, 1.15, 22, 1, false, -0.4, Math.PI * 1.4),
              materials.cancellousBone
            );
            boneBase.position.y = -1.2;
            scene.add(boneBase);

            // Periodontal Probe with mm bands
            const probeGroup = new THREE.Group();
            const handle = new THREE.Mesh(
              new THREE.CylinderGeometry(0.032, 0.025, 1.6, 12),
              new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.25 })
            );
            handle.position.y = 0.8;
            probeGroup.add(handle);
            // Black 3mm indicator bands
            [0.15, 0.45, 0.75].forEach((by) => {
              const band = new THREE.Mesh(
                new THREE.CylinderGeometry(0.035, 0.035, 0.08, 12),
                new THREE.MeshStandardMaterial({ color: 0x0b1f4d, roughness: 0.4 })
              );
              band.position.y = by;
              probeGroup.add(band);
            });
            probeGroup.position.set(0.49, 0.25, 0);
            probeGroup.rotation.z = -0.06;
            scene.add(probeGroup);

            // Graft granules cluster
            const graftParticles = new THREE.Group();
            const gGeo = new THREE.DodecahedronGeometry(0.075, 0);
            const gMat = new THREE.MeshStandardMaterial({ color: 0xfaf8f3, roughness: 0.7 });
            for (let i = 0; i < 16; i++) {
              const p = new THREE.Mesh(gGeo, gMat);
              p.position.set(
                0.55 + (i % 4) * 0.12,
                -0.65 - Math.floor(i / 4) * 0.14,
                ((i % 3) - 1) * 0.16
              );
              graftParticles.add(p);
            }
            scene.add(graftParticles);

            s2Refs.current = { probeGroup, graftParticles };

            return () => {
              disposeTextures();
            };
          }}
          onUpdate={() => {
            const r = s2Refs.current;
            if (r.probeGroup) {
              // Probe penetrates ~0.3mm deeper than histological sulcus into inflamed JE
              const depthOffset = (probeDepthMm / 6) * 0.65;
              r.probeGroup.position.y = 0.35 - depthOffset;
            }
            if (r.graftParticles) {
              r.graftParticles.visible = showGraftFill;
            }
          }}
          controls={
            <div className="space-y-3">
              <RangeSlider
                id="l3-probe-depth"
                label="Clinical Probing Depth (Includes ~0.3 mm JE Penetration)"
                value={probeDepthMm}
                min={1}
                max={6}
                step={0.5}
                unit="mm"
                onChange={setProbeDepthMm}
              />
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-[#0B1F4D] dark:text-[#FAF8F3]">
                  <strong>Biologic Width = 2.04 mm</strong> (0.97 mm JE + 1.07 mm CT) beneath 0.69 mm sulcus.
                </span>
                <button
                  type="button"
                  onClick={() => setShowGraftFill((v) => !v)}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#1B3A8C] text-[#FAF8F3] border border-[#C9A24B] cursor-pointer"
                >
                  {showGraftFill ? 'Hide Particulate Graft' : 'Show Particulate Graft'}
                </button>
              </div>
            </div>
          }
        />
      </div>

      {/* 4 Interactive 2D Sandboxes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 2D SANDBOX 1: CAL Calculator */}
        <Sandbox2DCard
          indexLabel="3.1"
          title="Clinical Attachment Level (CAL) vs. Probing Depth Lab"
          subtitle="Apply the 3 CEJ-to-Gingival-Margin measurement rules with an acrylic reference stent"
        >
          <SegmentedControl
            label="Gingival Margin Relative to CEJ"
            value={gmPosition}
            onChange={setGmPosition}
            options={[
              { id: 'coronal', label: 'Coronal to CEJ (Hyperplasia)' },
              { id: 'cej', label: 'At CEJ' },
              { id: 'apical', label: 'Apical to CEJ (Recession)' },
            ]}
          />
          <RangeSlider
            id="l3-cal-pd"
            label="Probing Depth (GM to Pocket Base)"
            value={calProbeMm}
            min={1}
            max={10}
            step={0.5}
            unit="mm"
            onChange={setCalProbeMm}
          />
          {gmPosition !== 'cej' && (
            <RangeSlider
              id="l3-gm-offset"
              label={gmPosition === 'apical' ? 'Recession (CEJ to GM)' : 'Coronal Overgrowth (GM to CEJ)'}
              value={gmOffsetMm}
              min={0.5}
              max={5}
              step={0.5}
              unit="mm"
              onChange={setGmOffsetMm}
            />
          )}
          <div className="rounded-xl p-3.5 bg-[#FAF8F3] dark:bg-[#09183D] border border-[#C9A24B]/50 flex items-center justify-between gap-4">
            <div className="text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
              {gmPosition === 'cej' && 'Formula: CAL = Probing Depth'}
              {gmPosition === 'apical' && 'Formula: CAL = Probing Depth + Recession'}
              {gmPosition === 'coronal' && 'Formula: CAL = Probing Depth − Coronal Margin Distance'}
            </div>
            <div className="font-mono-num text-xl font-bold text-[#1B3A8C] dark:text-[#C9A24B] shrink-0">
              CAL: {computedCal.toFixed(1)} mm
            </div>
          </div>
        </Sandbox2DCard>

        {/* 2D SANDBOX 2: Bone Grafts & Gen 1-3 */}
        <Sandbox2DCard
          indexLabel="3.2"
          title="Bone Grafts & Generations 1–3 Mechanism Explorer"
          subtitle="Match graft material to Osteogenesis, Osteoinduction, and Osteoconduction"
        >
          <SegmentedControl
            label="Select Biomaterial"
            value={graftKey}
            onChange={setGraftKey}
            options={[
              { id: 'autogenous', label: 'Autogenous' },
              { id: 'dfdba', label: 'DFDBA (Allograft)' },
              { id: 'xenograft', label: 'Bio-Oss (Xenograft)' },
              { id: 'alloplast', label: 'HA / TCP (Alloplast)' },
              { id: 'emd', label: 'EMD / Gen 2–3' },
            ]}
          />
          <div className="rounded-xl p-4 bg-[#FAF8F3] dark:bg-[#09183D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs space-y-2 text-[#0B1F4D] dark:text-[#FAF8F3]">
            {graftKey === 'autogenous' && (
              <>
                <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Autogenous Graft (Cortical / Cancellous Marrow / Bone Blend)</div>
                <p><strong>Mechanism:</strong> Osteogenesis + Osteoinduction + Osteoconduction. Contains viable patient osteoblasts and osteoprogenitor cells from intraoral or iliac donor sites.</p>
              </>
            )}
            {graftKey === 'dfdba' && (
              <>
                <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">DFDBA vs. FDBA (Allograft)</div>
                <p><strong>Mechanism:</strong> Osteoinduction + Osteoconduction. Acid demineralization of FDBA exposes Bone Morphogenetic Proteins (BMPs) that recruit host mesenchymal stem cells to differentiate into osteoblasts.</p>
              </>
            )}
            {graftKey === 'xenograft' && (
              <>
                <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Deproteinized Bovine Bone (Bio-Oss)</div>
                <p><strong>Mechanism:</strong> Osteoconduction. Porous anorganic mineral scaffold guiding host vascular ingrowth and creeping substitution without live donor cells.</p>
              </>
            )}
            {graftKey === 'alloplast' && (
              <>
                <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Alloplastic Substitutes (Hydroxyapatite, β-TCP, Bioactive Glass)</div>
                <p><strong>Mechanism:</strong> Synthetic osteoconductive scaffold. Dense HA is non-resorbable; Tricalcium Phosphate (TCP) is partially resorbable.</p>
              </>
            )}
            {graftKey === 'emd' && (
              <>
                <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">Gen 2 (EMD / ADMA) & Gen 3 (Growth Factors / Tissue Engineering)</div>
                <p><strong>Emdogain (EMD):</strong> 90% porcine amelogenins mimicking Hertwig’s epithelial root sheath to stimulate acellular cementogenesis. <strong>Gen 3:</strong> PDGF, IGF, BMPs, TGF + stem cells.</p>
              </>
            )}
          </div>
        </Sandbox2DCard>

        {/* 2D SANDBOX 3: Outcomes & Root Conditioning */}
        <Sandbox2DCard
          indexLabel="3.3"
          title="Healing Outcomes & Root Conditioning Comparator"
          subtitle="Contrast true New Attachment, Reattachment, Long JE Repair, and root biomodification"
        >
          <SegmentedControl
            label="Periodontal Healing Definition"
            value={outcomeKey}
            onChange={setOutcomeKey}
            options={[
              { id: 'regeneration', label: 'Regeneration' },
              { id: 'repair', label: 'Repair (Long JE)' },
              { id: 'new_attach', label: 'New Attachment' },
              { id: 'reattach', label: 'Reattachment' },
              { id: 'adaptation', label: 'Epithelial Adaptation' },
            ]}
          />
          <div className="rounded-xl p-4 bg-[#FAF8F3] dark:bg-[#09183D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs space-y-2 text-[#0B1F4D] dark:text-[#FAF8F3]">
            {outcomeKey === 'regeneration' && <p><strong>Regeneration:</strong> Complete restoration of lost architecture and function (new cementum, PDL, alveolar bone) from precursor cells.</p>}
            {outcomeKey === 'repair' && <p><strong>Repair:</strong> Healing of a wound by tissue that does not fully restore original architecture/function (e.g., Long Junctional Epithelium).</p>}
            {outcomeKey === 'new_attach' && <p><strong>New Attachment:</strong> Embedding of new PDL fibers into new cementum on a root surface <em>previously exposed to a periodontal pocket</em>.</p>}
            {outcomeKey === 'reattach' && <p><strong>Reattachment:</strong> Reunion of connective tissue and root surface separated by surgical incision or acute trauma <em>without prior periodontal disease exposure</em>.</p>}
            {outcomeKey === 'adaptation' && <p><strong>Epithelial Adaptation:</strong> Close apposition of gingival epithelium to tooth surface leaving a 4–5 mm inactive sulcus with no bleeding on probing.</p>}
            <div className="pt-2 border-t border-[#E6E8EC] dark:border-[#1E3A7A] text-[11px] text-[#1B3A8C] dark:text-[#C9A24B]">
              <strong>Root Conditioning Agents:</strong> Citric acid (pH 1 for 2–5 min), Tetracycline, & Fibronectin remove the smear layer and expose dentinal collagen fibrils.
            </div>
          </div>
        </Sandbox2DCard>

        {/* 2D SANDBOX 4: Evaluation Methods */}
        <Sandbox2DCard
          indexLabel="3.4"
          title="Regeneration Assessment Tradeoff Matrix"
          subtitle="Evaluate why clinical probing and radiographs cannot prove true histologic new attachment"
        >
          <SegmentedControl
            label="Assessment Method"
            value={evalKey}
            onChange={setEvalKey}
            options={[
              { id: 'clinical', label: 'Clinical Probing & Sounding' },
              { id: 'radiograph', label: 'Radiographic Fill' },
              { id: 'reentry', label: 'Surgical Re-entry' },
              { id: 'histology', label: 'Histology (Gold Std)' },
            ]}
          />
          <div className="rounded-xl p-4 bg-[#FAF8F3] dark:bg-[#09183D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
            {evalKey === 'clinical' && 'Measures PD, CAL (acrylic stent), GI (Loe & Silness), SBI (Muhlemann & Son), and trans-gingival bone sounding under anesthesia. Cannot distinguish Long JE from new cementum.'}
            {evalKey === 'radiograph' && 'Non-invasive standardized radiographs detect hard-tissue defect fill, though they routinely underestimate early crestal bone changes and miss soft-tissue attachment type.'}
            {evalKey === 'reentry' && 'Directly visualizes regenerated osseous volume at a second surgical procedure, but requires re-operation and still cannot verify cementum-PDL histology.'}
            {evalKey === 'histology' && 'The ONLY method proving true new cementum + inserting PDL fibers + new bone; restricted to animal models because it requires block section extraction.'}
          </div>
        </Sandbox2DCard>
      </div>
    </div>
  );
};
