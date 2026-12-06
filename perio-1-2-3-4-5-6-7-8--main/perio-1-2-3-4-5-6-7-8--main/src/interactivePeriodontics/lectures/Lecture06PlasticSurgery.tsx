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

type CoverageTech = 'fgg' | 'ctg' | 'lateral' | 'semilunar' | 'tunnel';

export const Lecture06PlasticSurgery: React.FC<LectureProps> = ({ isDark }) => {
  // 3D Sandbox 1: Root Coverage Surgery
  const [covTech, setCovTech] = useState<CoverageTech>('ctg');
  const [advancement, setAdvancement] = useState<number>(85);

  // 3D Sandbox 2: Tarnow 5mm Rule & Black Triangle
  const [contactToBoneMm, setContactToBoneMm] = useState<number>(5.0);
  const [nordlandClass, setNordlandClass] = useState<'normal' | 'c1' | 'c2' | 'c3'>('normal');

  // 2D Sandbox 1: Miller Class I-IV
  const [pastMgj, setPastMgj] = useState<boolean>(true);
  const [interdentalLoss, setInterdentalLoss] = useState<'none' | 'partial' | 'severe'>('none');

  // 2D Sandbox 2: FGG Palatal Thickness & Contraction
  const [fggMm, setFggMm] = useState<number>(1.2);
  const [bedType, setBedType] = useState<'bone' | 'periosteum'>('bone');

  // 2D Sandbox 3: Attached Gingiva & Frenectomy
  const [gmToMgj, setGmToMgj] = useState<number>(5.0);
  const [sulcusMm, setSulcusMm] = useState<number>(2.0);
  const [frenumOp, setFrenumOp] = useState<'frenectomy' | 'frenotomy'>('frenectomy');

  // 2D Sandbox 4: Pedicle Failure & Nordland Landmarks
  const [failReason, setFailReason] = useState<'tension' | 'narrow' | 'bone' | 'stabilization'>('tension');

  const s1Refs = useRef<{
    graftLayer?: THREE.Mesh;
    coronalFlap?: THREE.Mesh;
    lateralPedicle?: THREE.Mesh;
    semilunarFlap?: THREE.Mesh;
  }>({});

  const s2Refs = useRef<{
    papillaCone?: THREE.Mesh;
    boneCrestBar?: THREE.Mesh;
    contactPointMarker?: THREE.Mesh;
  }>({});

  // Miller auto-classifier
  const millerClass =
    interdentalLoss === 'none'
      ? pastMgj
        ? { id: 'Class II', prognosis: '100% root coverage achievable', desc: 'Extends to/beyond MGJ with intact interdental tissue.' }
        : { id: 'Class I', prognosis: '100% root coverage achievable', desc: 'Marginal recession does NOT extend to MGJ; no interdental loss.' }
      : interdentalLoss === 'partial'
        ? { id: 'Class III', prognosis: 'Partial coverage (50–70%)', desc: 'Extends to/beyond MGJ with mild/moderate interdental bone/soft tissue loss or tooth malposition.' }
        : { id: 'Class IV', prognosis: 'Unpredictable (<10%)', desc: 'Severe interdental tissue loss at or apical to facial recession level.' };

  // Tarnow fill % curve
  const tarnowFillPct =
    contactToBoneMm <= 5
      ? 98
      : contactToBoneMm <= 6
        ? 56
        : contactToBoneMm <= 7
          ? 27
          : 12;

  const attachedGingivaMm = Math.max(0, gmToMgj - sulcusMm);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* 3D SANDBOX 1: Mucogingival Root Coverage Techniques */}
        <ThreeStage
          title="3D Mucogingival Root Coverage Techniques"
          subtitle="Compare FGG, Subepithelial CTG (Langer), Lateral Pedicle, Semilunar & Tunnel grafts"
          badgeText="3D Sandbox 6A"
          isDark={isDark}
          defaultCameraPos={[4.1, 2.7, 5.1]}
          defaultTarget={[0, 0, 0]}
          legend={[
            { label: 'Root Recession Surface', color: '#e3d3aa' },
            { label: 'Graft / Donor Tissue', color: '#f4a5b2' },
            { label: 'Overlying Flap', color: '#e58b94' },
          ]}
          accessibleSummary="3D tooth showing buccal gingival recession treated interactively with Free Gingival Autograft, Subepithelial Connective Tissue Graft (bilaminar dual blood supply), Laterally Displaced Pedicle Flap, Tarnow Semilunar Flap, or Coronally Advanced Tunnel."
          onSetup={({ scene }) => {
            const { materials, disposeTextures } = createPeriodontalMaterials();
            const tooth = buildSingleRootedTooth(materials, 1.05);
            scene.add(tooth);

            // Base gingiva with central recession V-notch
            const leftGing = new THREE.Mesh(
              new THREE.BoxGeometry(1.1, 1.4, 1.1),
              materials.gingiva
            );
            leftGing.position.set(-0.98, -0.82, 0);
            const rightGing = new THREE.Mesh(
              new THREE.BoxGeometry(1.1, 1.4, 1.1),
              materials.gingiva
            );
            rightGing.position.set(0.98, -0.82, 0);
            const apicalGing = new THREE.Mesh(
              new THREE.BoxGeometry(1.2, 0.85, 1.1),
              materials.gingiva
            );
            apicalGing.position.set(0, -1.1, 0);
            scene.add(leftGing, rightGing, apicalGing);

            // Palatal graft / CTG layer
            const graftLayer = new THREE.Mesh(
              new THREE.BoxGeometry(0.95, 0.65, 0.14),
              new THREE.MeshPhysicalMaterial({ color: 0xf4a5b2, roughness: 0.48 })
            );
            graftLayer.position.set(0, -0.25, 0.56);
            scene.add(graftLayer);

            // Coronally advanced overlay flap
            const coronalFlap = new THREE.Mesh(
              new THREE.BoxGeometry(1.1, 0.72, 0.16),
              materials.gingiva
            );
            coronalFlap.position.set(0, -0.4, 0.68);
            scene.add(coronalFlap);

            // Laterally displaced pedicle flap from right donor
            const lateralPedicle = new THREE.Mesh(
              new THREE.BoxGeometry(1.0, 0.75, 0.18),
              materials.gingiva
            );
            lateralPedicle.position.set(0.85, -0.25, 0.62);
            scene.add(lateralPedicle);

            // Semilunar flap crescent
            const semilunarFlap = new THREE.Mesh(
              new THREE.CylinderGeometry(0.55, 0.55, 0.16, 18, 1, false, 0, Math.PI),
              materials.gingiva
            );
            semilunarFlap.rotation.x = Math.PI / 2;
            semilunarFlap.position.set(0, -0.35, 0.62);
            scene.add(semilunarFlap);

            s1Refs.current = {
              graftLayer,
              coronalFlap,
              lateralPedicle,
              semilunarFlap,
            };

            return () => {
              disposeTextures();
            };
          }}
          onUpdate={() => {
            const r = s1Refs.current;
            if (!r.graftLayer || !r.coronalFlap || !r.lateralPedicle || !r.semilunarFlap) return;

            const t = advancement / 100;
            r.graftLayer.visible = covTech === 'fgg' || covTech === 'ctg' || covTech === 'tunnel';
            r.coronalFlap.visible = covTech === 'ctg' || covTech === 'tunnel';
            r.lateralPedicle.visible = covTech === 'lateral';
            r.semilunarFlap.visible = covTech === 'semilunar';

            // Animate advancement
            r.graftLayer.position.y = -0.65 + 0.55 * t;
            r.coronalFlap.position.y = -0.78 + 0.65 * t;
            r.lateralPedicle.position.x = 0.92 - 0.92 * t;
            r.semilunarFlap.position.y = -0.58 + 0.48 * t;
          }}
          controls={
            <div className="space-y-3">
              <SegmentedControl
                label="Root Coverage Technique"
                value={covTech}
                onChange={setCovTech}
                options={[
                  { id: 'fgg', label: 'FGG (Bjorn)' },
                  { id: 'ctg', label: 'Subepithelial CTG (Langer)' },
                  { id: 'lateral', label: 'Lateral Pedicle' },
                  { id: 'semilunar', label: 'Semilunar (Tarnow)' },
                  { id: 'tunnel', label: 'Pouch & Tunnel' },
                ]}
              />
              <RangeSlider
                id="l6-cov-adv"
                label="Surgical Graft / Flap Advancement"
                value={advancement}
                min={0}
                max={100}
                step={5}
                unit="%"
                onChange={setAdvancement}
              />
              <div className="text-xs rounded-xl px-3 py-2 bg-white dark:bg-[#0B1F4D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3]">
                {covTech === 'fgg' && 'Free Gingival Autograft: Ideal for widening attached gingiva & root coverage; palatal healing by secondary intention.'}
                {covTech === 'ctg' && 'Subepithelial CTG (Langer): Bilaminar dual blood supply (periosteal bed + overlying flap) gives highest root coverage & color match.'}
                {covTech === 'lateral' && 'Laterally Displaced Pedicle: Single surgical site with good vascularity, but risks donor-site recession/dehiscence.'}
                {covTech === 'semilunar' && 'Tarnow Semilunar Flap: Indicated for <3 mm recession with thick biotype; stops 2–3 mm short of papilla tip; zero vestibular shortening.'}
                {covTech === 'tunnel' && 'Pouch & Tunnel (Coronally Advanced): Preserves intact interdental papillae with zero vertical incisions + creeping reattachment.'}
              </div>
            </div>
          }
        />

        {/* 3D SANDBOX 2: Tarnow 5mm Rule & Black Triangle */}
        <ThreeStage
          title="3D Tarnow 5 mm Rule & Interdental Black Triangle"
          subtitle="Adjust Contact Point-to-Bone Crest distance (3–8 mm) to visualize papilla fill vs. collapse"
          badgeText="3D Sandbox 6B"
          isDark={isDark}
          defaultCameraPos={[0, 1.5, 4.8]}
          defaultTarget={[0, 0.3, 0]}
          legend={[
            { label: 'Interdental Papilla', color: '#e58b94' },
            { label: 'Contact Point', color: '#C9A24B' },
            { label: 'Alveolar Crest', color: '#ebdcb8' },
          ]}
          accessibleSummary="3D maxillary central incisors embrasure demonstrating Tarnow et al. 1992 5 mm rule: complete papilla fill when distance from contact point to bone crest is <=5 mm, transitioning to a dark black triangle at >=6 mm."
          onSetup={({ scene }) => {
            const { materials, disposeTextures } = createPeriodontalMaterials();
            const c1 = buildSingleRootedTooth(materials, 0.92);
            c1.position.set(-0.62, 0.25, 0);
            const c2 = buildSingleRootedTooth(materials, 0.92);
            c2.position.set(0.62, 0.25, 0);
            scene.add(c1, c2);

            const boneCrestBar = new THREE.Mesh(
              new THREE.BoxGeometry(2.6, 0.75, 0.95),
              materials.cancellousBone
            );
            boneCrestBar.position.set(0, -0.75, 0);
            scene.add(boneCrestBar);

            const gingivaBase = new THREE.Mesh(
              new THREE.BoxGeometry(2.7, 0.42, 1.05),
              materials.gingiva
            );
            gingivaBase.position.set(0, -0.35, 0);
            scene.add(gingivaBase);

            // Interdental Papilla Pyramid
            const papillaCone = new THREE.Mesh(
              new THREE.ConeGeometry(0.28, 0.95, 4),
              materials.gingiva
            );
            papillaCone.rotation.y = Math.PI / 4;
            papillaCone.position.set(0, 0.2, 0.12);
            scene.add(papillaCone);

            const contactPointMarker = new THREE.Mesh(
              new THREE.SphereGeometry(0.085, 14, 14),
              new THREE.MeshStandardMaterial({ color: 0xc9a24b, roughness: 0.25 })
            );
            contactPointMarker.position.set(0, 0.85, 0.32);
            scene.add(contactPointMarker);

            s2Refs.current = { papillaCone, boneCrestBar, contactPointMarker };
            return () => {
              disposeTextures();
            };
          }}
          onUpdate={() => {
            const r = s2Refs.current;
            if (!r.papillaCone || !r.boneCrestBar || !r.contactPointMarker) return;

            // Lower bone crest as contactToBoneMm increases beyond 5mm
            const drop = Math.max(0, (contactToBoneMm - 3) * 0.14);
            r.boneCrestBar.position.y = -0.58 - drop;

            // Papilla reaches full height up to 5mm, then recedes leaving Black Triangle
            const nordPenalty =
              nordlandClass === 'normal'
                ? 1
                : nordlandClass === 'c1'
                  ? 0.78
                  : nordlandClass === 'c2'
                    ? 0.52
                    : 0.3;
            const fillRatio = (contactToBoneMm <= 5 ? 1 : Math.max(0.25, 1 - (contactToBoneMm - 5) * 0.24)) * nordPenalty;
            r.papillaCone.scale.set(1, fillRatio, 1);
            r.papillaCone.position.y = -0.18 + fillRatio * 0.56;
          }}
          controls={
            <div className="space-y-3">
              <RangeSlider
                id="l6-tarnow-mm"
                label="Contact Point to Alveolar Bone Crest"
                value={contactToBoneMm}
                min={3}
                max={8}
                step={0.5}
                unit="mm"
                onChange={setContactToBoneMm}
              />
              <SegmentedControl
                label="Nordland & Tarnow (1998) Class"
                value={nordlandClass}
                onChange={setNordlandClass}
                options={[
                  { id: 'normal', label: 'Normal' },
                  { id: 'c1', label: 'Class I' },
                  { id: 'c2', label: 'Class II' },
                  { id: 'c3', label: 'Class III' },
                ]}
              />
              <div className="text-xs rounded-xl px-3 py-2 bg-white dark:bg-[#0B1F4D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-[#0B1F4D] dark:text-[#FAF8F3]">
                <strong>Tarnow 5 mm Rule:</strong> Estimated complete papilla fill likelihood:{' '}
                <strong className="font-mono-num text-[#1B3A8C] dark:text-[#C9A24B]">{tarnowFillPct}%</strong>.{' '}
                {contactToBoneMm <= 5 ? 'Contact <=5 mm to crest favors 100% fill.' : 'Distance >=6 mm produces visible black triangle; consider lengthening contact restoratively/orthodontically or Han-Takei / Azzi CTG + HA volumizing.'}
              </div>
            </div>
          }
        />
      </div>

      {/* 4 Interactive 2D Sandboxes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 2D SANDBOX 1: Miller Classifier */}
        <Sandbox2DCard
          indexLabel="6.1"
          title="Miller’s Classification (Class I–IV) Diagnostic Tool"
          subtitle="Toggle MGJ extension and interdental tissue status to determine predictable coverage"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setPastMgj((v) => !v)}
              className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold border border-[#C9A24B] bg-[#FAF8F3] dark:bg-[#09183D] text-[#0B1F4D] dark:text-[#FAF8F3] cursor-pointer"
            >
              Extends to/beyond MGJ: <strong>{pastMgj ? 'YES' : 'NO'}</strong>
            </button>
            <SegmentedControl
              label="Interdental Tissue Loss"
              value={interdentalLoss}
              onChange={setInterdentalLoss}
              options={[
                { id: 'none', label: 'None' },
                { id: 'partial', label: 'Mild–Mod / Malposed' },
                { id: 'severe', label: 'Severe Loss' },
              ]}
            />
          </div>
          <div className="rounded-xl p-4 bg-[#FAF8F3] dark:bg-[#09183D] border border-[#C9A24B]/50 text-xs space-y-1">
            <div className="text-sm font-bold text-[#1B3A8C] dark:text-[#C9A24B]">
              {millerClass.id} — {millerClass.prognosis}
            </div>
            <p className="text-[#0B1F4D] dark:text-[#FAF8F3]">{millerClass.desc}</p>
          </div>
        </Sandbox2DCard>

        {/* 2D SANDBOX 2: FGG Palatal Thickness & Shrinkage */}
        <Sandbox2DCard
          indexLabel="6.2"
          title="Palatal FGG Harvest Thickness & 24-Week Shrinkage Lab"
          subtitle="Balance 1.0–1.5 mm ideal thickness vs. 25% (denuded bone) or 50% (periosteum) contraction"
        >
          <RangeSlider
            id="l6-fgg-mm"
            label="Harvested FGG Thickness"
            value={fggMm}
            min={0.5}
            max={2.6}
            step={0.1}
            unit="mm"
            onChange={setFggMm}
          />
          <SegmentedControl
            label="Recipient Bed Preparation"
            value={bedType}
            onChange={setBedType}
            options={[
              { id: 'bone', label: 'Denuded Bone (~25% shrink)' },
              { id: 'periosteum', label: 'Periosteum (~50% shrink)' },
            ]}
          />
          <div className="rounded-xl p-3.5 bg-[#FAF8F3] dark:bg-[#09183D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs space-y-1 text-[#0B1F4D] dark:text-[#FAF8F3]">
            <div>
              <strong>Thickness Assessment:</strong>{' '}
              {fggMm < 1.0
                ? 'Too Thin (<1.0 mm) → high risk of ischemic necrosis & perforation.'
                : fggMm <= 1.5
                  ? 'Ideal (1.0–1.5 mm) → rapid plasmatic circulation (0–3d) & revascularization (7–8d).'
                  : 'Too Thick (>1.5 mm) → traps submucous fat/glands, shrinks excessively, and endangers the greater palatine artery.'}
            </div>
            <div>
              <strong>24-Week Contraction:</strong>{' '}
              <span className="font-mono-num text-[#1B3A8C] dark:text-[#C9A24B]">
                {bedType === 'bone' ? '25%' : '50%'}
              </span>{' '}
              total shrinkage (most occurs within the first 6 weeks).
            </div>
          </div>
        </Sandbox2DCard>

        {/* 2D SANDBOX 3: Attached Gingiva & Frenectomy */}
        <Sandbox2DCard
          indexLabel="6.3"
          title="Attached Gingiva Calculator & Frenum Surgery"
          subtitle="Subtract sulcus/pocket depth from total keratinized gingiva & compare Frenectomy vs. Frenotomy"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <RangeSlider
              id="l6-gm-mgj"
              label="Total KT (GM to MGJ)"
              value={gmToMgj}
              min={1}
              max={8}
              step={0.5}
              unit="mm"
              onChange={setGmToMgj}
            />
            <RangeSlider
              id="l6-sulcus-mm"
              label="Sulcus / Pocket Depth"
              value={sulcusMm}
              min={1}
              max={6}
              step={0.5}
              unit="mm"
              onChange={setSulcusMm}
            />
          </div>
          <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#FAF8F3] dark:bg-[#09183D] border border-[#C9A24B]/50 text-xs">
            <span>True Width of Attached Gingiva = (GM–MGJ) − PD</span>
            <strong className="font-mono-num text-base text-[#1B3A8C] dark:text-[#C9A24B]">
              {attachedGingivaMm.toFixed(1)} mm
            </strong>
          </div>
          <SegmentedControl
            label="Frenum Procedure"
            value={frenumOp}
            onChange={setFrenumOp}
            options={[
              { id: 'frenectomy', label: 'Frenectomy (Complete Removal)' },
              { id: 'frenotomy', label: 'Frenotomy (Relocation)' },
            ]}
          />
          <p className="text-xs text-[#0B1F4D]/85 dark:text-[#E6E8EC]/85">
            {frenumOp === 'frenectomy'
              ? 'Frenectomy: Triangular hemostat clamping excises the entire frenum including attachment to underlying bone (diastema / high gingival tension).'
              : 'Frenotomy: Incises and relocates the frenal attachment apically without total excision—adequate when deepening vestibule.'}
          </p>
        </Sandbox2DCard>

        {/* 2D SANDBOX 4: Pedicle Failure & Nordland Landmarks */}
        <Sandbox2DCard
          indexLabel="6.4"
          title="Pedicle Flap Failure Diagnostics & Landmarks"
          subtitle="Review the 4 classic causes of pedicle root-coverage failure"
        >
          <SegmentedControl
            label="Pedicle Failure Cause"
            value={failReason}
            onChange={setFailReason}
            options={[
              { id: 'tension', label: '1. Flap Tension' },
              { id: 'narrow', label: '2. Narrow Pedicle' },
              { id: 'bone', label: '3. Bone Dehiscence' },
              { id: 'stabilization', label: '4. Poor Stabilization' },
            ]}
          />
          <div className="rounded-xl p-4 bg-[#FAF8F3] dark:bg-[#09183D] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs space-y-2 text-[#0B1F4D] dark:text-[#FAF8F3]">
            {failReason === 'tension' && <p><strong>Excessive Flap Tension:</strong> Inadequate periosteal release pulls the pedicle back toward the donor site, exposing the root and tearing sutures.</p>}
            {failReason === 'narrow' && <p><strong>Narrow Pedicle Flap:</strong> Compromises lateral/apical vascular supply, producing flap margin necrosis.</p>}
            {failReason === 'bone' && <p><strong>Donor Bone Exposed / Dehiscence:</strong> Full-thickness elevation over thin donor buccal bone triggers severe donor-site recession.</p>}
            {failReason === 'stabilization' && <p><strong>Poor Stabilization:</strong> Micromotion disrupts the fragile early fibrin-clot union between graft and root.</p>}
            <div className="pt-2 border-t border-[#E6E8EC] dark:border-[#1E3A7A] text-[11px] text-[#1B3A8C] dark:text-[#C9A24B]">
              <strong>Nordland & Tarnow (1998) 3 Reference Points:</strong> (1) Interdental Contact Point, (2) Proximal CEJ apical extent, (3) Facial CEJ coronal extent.
            </div>
          </div>
        </Sandbox2DCard>
      </div>
    </div>
  );
};
