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

type SutureTech = 'interrupted' | 'sling' | 'continuous' | 'mattress' | 'periosteal';
type PackType = 'coepak' | 'zoe' | 'barricaid';

export const Lecture05SuturingDressings: React.FC<LectureProps> = ({ isDark }) => {
  // 3D Sandbox 1: Suturing Path
  const [sutureTech, setSutureTech] = useState<SutureTech>('interrupted');
  const [biteDistMm, setBiteDistMm] = useState<number>(2.5);
  const [knotLateral, setKnotLateral] = useState<boolean>(true);

  // 3D Sandbox 2: Periodontal Pack Adaptation
  const [packType, setPackType] = useState<PackType>('coepak');
  const [packOverextended, setPackOverextended] = useState<boolean>(false);
  const [packDay, setPackDay] = useState<number>(0);

  // 2D Sandbox 1: Suture Material Matcher
  const [sutureMatKey, setSutureMatKey] = useState<'silk' | 'nylon' | 'eptfe' | 'plain_gut' | 'chromic' | 'vicryl' | 'monocryl'>('vicryl');

  // 2D Sandbox 2: Dressing Chemistry
  const [chemistryKey, setChemistryKey] = useState<'coepak' | 'zoe' | 'barricaid' | 'cyano'>('coepak');

  // 2D Sandbox 3: Bite & Tension Simulator
  const [edgeMm, setEdgeMm] = useState<number>(2.5);

  // 2D Sandbox 4: Post-Op Timeline
  const [postOpStep, setPostOpStep] = useState<'h3' | 'day1' | 'day7'>('h3');

  const s1Refs = useRef<{
    pathGroup?: THREE.Group;
    knotSphere?: THREE.Mesh;
    periosteumBand?: THREE.Mesh;
  }>({});

  const s2Refs = useRef<{
    packMesh?: THREE.Mesh;
    overExtFlange?: THREE.Mesh;
    suturesBeneath?: THREE.Group;
  }>({});

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* 3D SANDBOX 1: Suturing Trajectories */}
        <ThreeStage
          title="3D Periodontal Suturing Trajectories & Knot Placement"
          subtitle="Compare Interrupted, Independent Sling, Continuous Sling, Horizontal Mattress & Periosteal loops"
          badgeText="3D Sandbox 5A"
          isDark={isDark}
          defaultCameraPos={[3.9, 3.2, 4.9]}
          defaultTarget={[0, 0.1, 0]}
          legend={[
            { label: 'Suture Thread (4/0–6/0)', color: '#1B3A8C' },
            { label: 'Surgical Knot', color: '#C9A24B' },
          ]}
          accessibleSummary="3D two-tooth dental arch model illustrating exact suture thread paths for Interrupted, Independent Sling, Continuous Sling, Horizontal Mattress, and Periosteal anchoring sutures, with adjustable margin bite distance and lateral knot placement."
          onSetup={({ scene }) => {
            const { materials, disposeTextures } = createPeriodontalMaterials();
            const t1 = buildSingleRootedTooth(materials, 0.85);
            t1.position.set(-0.78, 0.15, 0);
            const t2 = buildSingleRootedTooth(materials, 0.85);
            t2.position.set(0.78, 0.15, 0);
            scene.add(t1, t2);

            const ridge = new THREE.Mesh(
              new THREE.BoxGeometry(3.2, 1.35, 1.3),
              materials.gingiva
            );
            ridge.position.set(0, -0.82, 0);
            scene.add(ridge);

            // Periosteal zone indicator (for partial thickness APF)
            const periosteumBand = new THREE.Mesh(
              new THREE.BoxGeometry(3.15, 0.35, 1.34),
              new THREE.MeshStandardMaterial({ color: 0xc9a24b, transparent: true, opacity: 0.45 })
            );
            periosteumBand.position.set(0, -1.1, 0);
            scene.add(periosteumBand);

            const pathGroup = new THREE.Group();
            scene.add(pathGroup);

            const knotSphere = new THREE.Mesh(
              new THREE.SphereGeometry(0.085, 12, 12),
              new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.25 })
            );
            scene.add(knotSphere);

            s1Refs.current = { pathGroup, knotSphere, periosteumBand };
            return () => {
              disposeTextures();
            };
          }}
          onUpdate={() => {
            const r = s1Refs.current;
            if (!r.pathGroup || !r.knotSphere || !r.periosteumBand) return;

            // Dispose previous trajectory meshes cleanly
            while (r.pathGroup.children.length > 0) {
              const child = r.pathGroup.children[0];
              r.pathGroup.remove(child);
              if (child instanceof THREE.Mesh) {
                child.geometry.dispose();
                if (!Array.isArray(child.material)) child.material.dispose();
              }
            }

            const threadMat = new THREE.MeshStandardMaterial({
              color: 0x1b3a8c,
              roughness: 0.35,
            });
            const biteZ = 0.3 + (biteDistMm / 4) * 0.42;

            let pts: THREE.Vector3[] = [];
            if (sutureTech === 'interrupted') {
              pts = [
                new THREE.Vector3(0, -0.05, biteZ),
                new THREE.Vector3(0, 0.22, 0),
                new THREE.Vector3(0, -0.05, -biteZ),
                new THREE.Vector3(0, -0.25, 0),
                new THREE.Vector3(0, -0.05, biteZ),
              ];
            } else if (sutureTech === 'sling') {
              pts = [
                new THREE.Vector3(-0.3, -0.08, biteZ),
                new THREE.Vector3(-0.78, 0.05, -0.45),
                new THREE.Vector3(-1.25, 0.02, 0),
                new THREE.Vector3(-0.3, -0.08, biteZ),
              ];
            } else if (sutureTech === 'continuous') {
              pts = [
                new THREE.Vector3(-1.25, -0.08, biteZ),
                new THREE.Vector3(-0.78, 0.05, -0.45),
                new THREE.Vector3(0, -0.08, biteZ),
                new THREE.Vector3(0.78, 0.05, -0.45),
                new THREE.Vector3(1.25, -0.08, biteZ),
              ];
            } else if (sutureTech === 'mattress') {
              pts = [
                new THREE.Vector3(-0.22, -0.08, biteZ),
                new THREE.Vector3(-0.22, -0.08, -biteZ),
                new THREE.Vector3(0.22, -0.08, -biteZ),
                new THREE.Vector3(0.22, -0.08, biteZ),
                new THREE.Vector3(-0.22, -0.08, biteZ),
              ];
            } else {
              // Periosteal suture low near vestibule
              pts = [
                new THREE.Vector3(-0.4, -0.65, 0.68),
                new THREE.Vector3(0, -1.08, 0.72),
                new THREE.Vector3(0.4, -0.65, 0.68),
                new THREE.Vector3(0, -0.45, 0.68),
                new THREE.Vector3(-0.4, -0.65, 0.68),
              ];
            }

            const curve = new THREE.CatmullRomCurve3(pts);
            const tube = new THREE.Mesh(
              new THREE.TubeGeometry(curve, 36, 0.028, 8, false),
              threadMat
            );
            r.pathGroup.add(tube);

            r.periosteumBand.visible = sutureTech === 'periosteal';
            r.knotSphere.position.set(
              sutureTech === 'sling' ? -0.3 : 0,
              sutureTech === 'periosteal' ? -0.62 : -0.05,
              knotLateral ? biteZ : 0.05
            );
          }}
          controls={
            <div className="space-y-3">
              <SegmentedControl
                label="Suture Technique"
                value={sutureTech}
                onChange={setSutureTech}
                options={[
                  { id: 'interrupted', label: 'Interrupted Loop' },
                  { id: 'sling', label: 'Independent Sling' },
                  { id: 'continuous', label: 'Continuous Sling' },
                  { id: 'mattress', label: 'Horizontal Mattress' },
                  { id: 'periosteal', label: 'Periosteal (APF)' },
                ]}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                <RangeSlider
                  id="l5-bite-mm"
                  label="Needle Bite from Margin"
                  value={biteDistMm}
                  min={1}
                  max={4}
                  step={0.5}
                  unit="mm"
                  onChange={setBiteDistMm}
                />
                <button
                  type="button"
                  onClick={() => setKnotLateral((v) => !v)}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#1B3A8C] text-[#FAF8F3] border border-[#C9A24B] cursor-pointer"
                >
                  {knotLateral ? 'Knot: Off Incision Line (Safe)' : 'Knot: Directly Over Incision (Risky)'}
                </button>
              </div>
              <div className="text-xs rounded-xl px-3 py-2 bg-white dark:bg-[#0B1F4D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3]">
                {biteDistMm < 2
                  ? 'Warning: <2 mm marginal bite risks tearing the flap edge under tension.'
                  : biteDistMm <= 3
                    ? 'Optimal 2–3 mm bite distance; perpendicular entry preserves margin vascularity.'
                    : 'Wide bite (>3 mm) appropriate for broad keratinized tissue / mattress stabilization.'}
              </div>
            </div>
          }
        />

        {/* 3D SANDBOX 2: Periodontal Dressing Adaptation */}
        <ThreeStage
          title="3D Periodontal Dressing Adaptation & Removal"
          subtitle="Compare Coe-Pak, ZOE, and Barricaid packs; test over-extension vs. 7-day removal"
          badgeText="3D Sandbox 5B"
          isDark={isDark}
          defaultCameraPos={[3.9, 2.8, 5.0]}
          defaultTarget={[0, 0, 0]}
          legend={[
            { label: 'Periodontal Dressing', color: '#f3d6cf' },
            { label: 'Over-Extended Flange', color: '#e11d48' },
          ]}
          accessibleSummary="3D surgical ridge covered by removable periodontal dressing (Coe-Pak, ZOE, or photo-cured Barricaid) illustrating ideal collar adaptation versus over-extension into muscle attachments and 7-day post-op removal."
          onSetup={({ scene }) => {
            const { materials, disposeTextures } = createPeriodontalMaterials();
            const t1 = buildSingleRootedTooth(materials, 0.85);
            t1.position.set(-0.75, 0.15, 0);
            const t2 = buildSingleRootedTooth(materials, 0.85);
            t2.position.set(0.75, 0.15, 0);
            scene.add(t1, t2);

            const gingiva = new THREE.Mesh(
              new THREE.BoxGeometry(3.1, 1.3, 1.25),
              materials.gingiva
            );
            gingiva.position.set(0, -0.82, 0);
            scene.add(gingiva);

            // Sutures beneath pack
            const suturesBeneath = new THREE.Group();
            const sMat = new THREE.MeshStandardMaterial({ color: 0x1b3a8c });
            [-0.75, 0, 0.75].forEach((x) => {
              const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 8, 16), sMat);
              ring.position.set(x, -0.15, 0.56);
              suturesBeneath.add(ring);
            });
            scene.add(suturesBeneath);

            // Adapted periodontal pack collar
            const packMat = new THREE.MeshPhysicalMaterial({
              color: 0xf4cfc6,
              roughness: 0.42,
              clearcoat: 0.25,
            });
            const packMesh = new THREE.Mesh(
              new THREE.BoxGeometry(2.85, 0.56, 1.46),
              packMat
            );
            packMesh.position.set(0, -0.34, 0);
            scene.add(packMesh);

            // Over-extended apical flange impinging vestibule
            const overExtFlange = new THREE.Mesh(
              new THREE.BoxGeometry(2.85, 0.52, 0.22),
              new THREE.MeshStandardMaterial({ color: 0xe11d48, transparent: true, opacity: 0.78 })
            );
            overExtFlange.position.set(0, -0.88, 0.66);
            scene.add(overExtFlange);

            s2Refs.current = { packMesh, overExtFlange, suturesBeneath };
            return () => {
              disposeTextures();
            };
          }}
          onUpdate={() => {
            const r = s2Refs.current;
            if (!r.packMesh || !r.overExtFlange || !r.suturesBeneath) return;

            const removed = packDay >= 7;
            r.packMesh.visible = !removed;
            r.overExtFlange.visible = !removed && packOverextended;

            const mat = r.packMesh.material as THREE.MeshPhysicalMaterial;
            if (packType === 'coepak') mat.color.setHex(0xf4cfc6);
            else if (packType === 'zoe') mat.color.setHex(0xede6d5);
            else mat.color.setHex(0xf9a8b8);
          }}
          controls={
            <div className="space-y-3">
              <SegmentedControl
                label="Dressing Type"
                value={packType}
                onChange={setPackType}
                options={[
                  { id: 'coepak', label: 'Coe-Pak (Non-Eugenol)' },
                  { id: 'zoe', label: 'ZOE Pack' },
                  { id: 'barricaid', label: 'Barricaid (Light-Cured)' },
                ]}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                <RangeSlider
                  id="l5-pack-day"
                  label="Post-Op Day (Remove at Day 7)"
                  value={packDay}
                  min={0}
                  max={7}
                  step={1}
                  unit="days"
                  onChange={setPackDay}
                />
                <button
                  type="button"
                  onClick={() => setPackOverextended((v) => !v)}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#1B3A8C] text-[#FAF8F3] border border-[#C9A24B] cursor-pointer"
                >
                  {packOverextended ? 'Over-Extension: Impinging Vestibule' : 'Extension: Properly Contoured'}
                </button>
              </div>
              <div className="text-xs rounded-xl px-3 py-2 bg-white dark:bg-[#0B1F4D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3]">
                {packDay >= 7
                  ? 'Day 7: Dressing and sutures removed; gentle peroxide rinse & oral hygiene reinforcement.'
                  : packOverextended
                    ? 'Over-extended dressings impinging on movable mucosa/frena cause significant post-op pain and sore spots.'
                    : 'Dressings protect clots and shield healing flaps without exerting occlusal interference.'}
              </div>
            </div>
          }
        />
      </div>

      {/* 4 Interactive 2D Sandboxes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 2D SANDBOX 1 */}
        <Sandbox2DCard
          indexLabel="5.1"
          title="Suture Material & Gauge Clinical Matcher"
          subtitle="Inspect resorption windows, tissue reactivity, and 4/0–7/0 microsurgical gauges"
        >
          <SegmentedControl
            label="Select Suture Material"
            value={sutureMatKey}
            onChange={setSutureMatKey}
            options={[
              { id: 'silk', label: 'Silk' },
              { id: 'nylon', label: 'Nylon (Ethilon)' },
              { id: 'eptfe', label: 'ePTFE (Gore-Tex)' },
              { id: 'plain_gut', label: 'Plain Gut' },
              { id: 'chromic', label: 'Chromic Gut' },
              { id: 'vicryl', label: 'Vicryl / PGA' },
              { id: 'monocryl', label: 'Polyglycaprone' },
            ]}
          />
          <div className="rounded-xl p-4 bg-[#FAF8F3] dark:bg-[#09183D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs space-y-1.5 text-[#0B1F4D] dark:text-[#FAF8F3]">
            {sutureMatKey === 'silk' && <p><strong>Braided Silk (Non-absorbable):</strong> Easy handling/knot security, but braided wicking traps bacteria and promotes plaque inflammation; remove at 7–14 days.</p>}
            {sutureMatKey === 'nylon' && <p><strong>Nylon / Ethilon (Non-absorbable Monofilament):</strong> Minimal tissue reactivity & plaque wicking; requires careful square+surgeon’s knot.</p>}
            {sutureMatKey === 'eptfe' && <p><strong>ePTFE / Gore-Tex (Non-absorbable Monofilament):</strong> Smooth, biologically inert, ideal for GTR/regenerative surgeries and microsurgery.</p>}
            {sutureMatKey === 'plain_gut' && <p><strong>Plain Surgical Gut (Natural Absorbable):</strong> Enzymatic digestion (~30 days); faster loss in oral environment.</p>}
            {sutureMatKey === 'chromic' && <p><strong>Chromic Gut (Natural Absorbable):</strong> Chromium-salt treated to slow enzymatic breakdown (~45–60 days).</p>}
            {sutureMatKey === 'vicryl' && <p><strong>Polyglycolic Acid (16–20d) & Polyglactin 910 / Vicryl:</strong> Hydrolytic resorption (Dexon, Vicryl); low tissue drag when coated.</p>}
            {sutureMatKey === 'monocryl' && <p><strong>Polyglycaprone (Absorbable Monofilament):</strong> Smooth monofilament passage with complete hydrolysis over ~90–120 days. Routine periodontal gauges: 4/0–5/0 (6/0–7/0 microsurgery).</p>}
          </div>
        </Sandbox2DCard>

        {/* 2D SANDBOX 2 */}
        <Sandbox2DCard
          indexLabel="5.2"
          title="Periodontal Dressing Formulation & Chemistry Lab"
          subtitle="Compare ZOE, Non-Eugenol Coe-Pak components, Barricaid & Cyanoacrylates"
        >
          <SegmentedControl
            label="Dressing Formulation"
            value={chemistryKey}
            onChange={setChemistryKey}
            options={[
              { id: 'coepak', label: 'Coe-Pak (2-Paste)' },
              { id: 'zoe', label: 'ZOE (Powder+Liquid)' },
              { id: 'barricaid', label: 'Barricaid (Light-Cure)' },
              { id: 'cyano', label: 'Cyanoacrylate / Tet.' },
            ]}
          />
          <div className="rounded-xl p-4 bg-[#FAF8F3] dark:bg-[#09183D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
            {chemistryKey === 'coepak' && 'Coe-Pak (Non-Eugenol): Paste 1 (Zinc oxide, vegetable oil/gum, lorothidol) + Paste 2 (Coconut fatty acids, colophony, chlorothymol). Eliminates eugenol-induced mucosal allergy.'}
            {chemistryKey === 'zoe' && 'Zinc Oxide–Eugenol (ZOE): Traditional powder-liquid dressing; eugenol carries mucosal irritation and allergic contact dermatitis risk.'}
            {chemistryKey === 'barricaid' && 'Photo-cured Resin (Barricaid): Translucent polyether-urethane dimethacrylate cured rapidly on demand via dental curing light for superior esthetics.'}
            {chemistryKey === 'cyano' && 'Cyanoacrylates & Medicated Packs: Tissue adhesives seal thin donor beds; tetracycline-impregnated packs lower local plaque accumulation under dressing.'}
          </div>
        </Sandbox2DCard>

        {/* 2D SANDBOX 3 */}
        <Sandbox2DCard
          indexLabel="5.3"
          title="Suture Margin Tear-Out & Knot Safety Simulator"
          subtitle="Adjust distance from incision margin to balance tear resistance vs. dead-space closure"
        >
          <RangeSlider
            id="l5-edge-mm"
            label="Needle Entry Distance from Flap Edge"
            value={edgeMm}
            min={0.5}
            max={5}
            step={0.5}
            unit="mm"
            onChange={setEdgeMm}
          />
          <div className="rounded-xl p-3.5 bg-[#FAF8F3] dark:bg-[#09183D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
            {edgeMm < 2 && 'Too close (<2 mm): High risk of suture cheese-wiring / tearing through fragile gingival margin.'}
            {edgeMm >= 2 && edgeMm <= 3 && 'Ideal 2–3 mm distance: Enters perpendicular to tissue, secures collagen bundle without ischemia, knot tied off incision line.'}
            {edgeMm > 3 && 'Excessive bite (>3 mm): Can bunch or invert wound edges if tensioned too tightly.'}
          </div>
        </Sandbox2DCard>

        {/* 2D SANDBOX 4 */}
        <Sandbox2DCard
          indexLabel="5.4"
          title="Post-Operative Instructions & Care Protocol"
          subtitle="Step through exact patient instructions from Hour 0 through Week 1 pack removal"
        >
          <SegmentedControl
            label="Post-Op Checkpoint"
            value={postOpStep}
            onChange={setPostOpStep}
            options={[
              { id: 'h3', label: '0–3 Hours (Setting)' },
              { id: 'day1', label: 'Days 1–6 (Home Care)' },
              { id: 'day7', label: 'Day 7 (Pack Removal)' },
            ]}
          />
          <div className="rounded-xl p-4 bg-[#FAF8F3] dark:bg-[#09183D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs space-y-1 text-[#0B1F4D] dark:text-[#FAF8F3]">
            {postOpStep === 'h3' && (
              <>
                <div><strong>0–3 Hours:</strong> No hot food or hot drinks for 3 hours while periodontal dressing completes setting.</div>
                <div><strong>Ice & Analgesia:</strong> Apply intermittent cold pack on Day 1; Ibuprofen 400–600 mg q8h as prescribed; avoid smoking.</div>
              </>
            )}
            {postOpStep === 'day1' && (
              <>
                <div><strong>Chemical Plaque Control:</strong> 0.12% Chlorhexidine gluconate rinse twice daily (avoid brushing directly over pack).</div>
                <div><strong>Diet:</strong> Soft diet on non-operated side; avoid crunchy/spicy foods that dislodge dressing.</div>
              </>
            )}
            {postOpStep === 'day7' && (
              <>
                <div><strong>1-Week Visit:</strong> Remove dressing & sutures cleanly; rinse with diluted peroxide to gently debride exudate.</div>
                <div><strong>Hygiene Restart:</strong> Resume soft-bristle toothbrushing / gentle water irrigation after re-evaluation.</div>
              </>
            )}
          </div>
        </Sandbox2DCard>
      </div>
    </div>
  );
};
