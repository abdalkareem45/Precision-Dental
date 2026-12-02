import { useCallback, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { SandboxShell } from '../../components/SandboxShell';
import { ThreeViewport, type ThreeSceneContext } from '../../components/ThreeViewport';
import { createDentalMaterialSet, disposeObject3D } from '../../three/dentalMaterials';
import type { ThreeCameraPreset } from '../../types/lecture';

type FurcationProc = 'plasty' | 'tunnel' | 'resection' | 'division' | 'hemisection';
type GraftClass = 'none' | 'auto' | 'allo' | 'xeno' | 'alloplast';

/* ============================================================================
 * 3D SANDBOX 1: FURCATION SURGICAL PROCEDURES 3D MOLAR SUITE
 * ==========================================================================*/
function FurcationSurgery3D() {
  const [procedure, setProcedure] = useState<FurcationProc>('resection');
  const [flapElevated, setFlapElevated] = useState(true);

  const stateRef = useRef({ procedure, flapElevated });
  stateRef.current = { procedure, flapElevated };

  const cameraPresets: ThreeCameraPreset[] = useMemo(
    () => [
      { id: 'buccal', label: 'Buccal Furcation', position: [0.3, 1.8, 4.8], target: [0, 0.2, 0] },
      { id: 'tunnel', label: 'Through-and-Through', position: [3.8, 1.3, 3.4], target: [0, 0.1, 0] },
      { id: 'occlusal', label: 'Crown Division View', position: [0.4, 4.4, 2.2], target: [0, 0.6, 0] },
    ],
    [],
  );

  const setupScene = useCallback((ctx: ThreeSceneContext) => {
    const mats = createDentalMaterialSet(ctx.renderer, ctx.isSoftwareGl);
    const root = new THREE.Group();
    ctx.scene.add(root);

    // Alveolar bone base with interradicular defect
    const bone = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.0, 2.2), mats.bone);
    bone.position.set(0, -1.05, 0);
    bone.receiveShadow = true;
    root.add(bone);

    // Mesial Half (Crown half + Mesial Root)
    const mesialGroup = new THREE.Group();
    const mCrown = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.1, 1.35), mats.enamel);
    mCrown.position.set(-0.5, 1.15, 0);
    const mRoot = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.16, 1.6, 20), mats.cementum);
    mRoot.position.set(-0.62, -0.15, 0);
    mRoot.rotation.z = -0.12;
    mesialGroup.add(mCrown, mRoot);
    root.add(mesialGroup);

    // Distal Half (Crown half + Distal Root)
    const distalGroup = new THREE.Group();
    const dCrown = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.1, 1.35), mats.enamel);
    dCrown.position.set(0.5, 1.15, 0);
    const dRoot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.18, 1.6, 20), mats.cementum);
    dRoot.position.set(0.62, -0.15, 0);
    dRoot.rotation.z = 0.12;
    distalGroup.add(dCrown, dRoot);
    root.add(distalGroup);

    // Root trunk connector
    const trunk = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.45, 1.32), mats.cementum);
    trunk.position.set(0, 0.48, 0);
    root.add(trunk);

    // Amalgam retrograde seal plug (for root resection / hemisection)
    const amalgamSeal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.12, 16),
      mats.stainlessSteel,
    );
    amalgamSeal.position.set(-0.35, 0.42, 0);
    root.add(amalgamSeal);

    // Spiral interdental brush passing buccal-to-lingual through Tunnel Preparation
    const brushGroup = new THREE.Group();
    const wire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 2.8, 10),
      mats.stainlessSteel,
    );
    wire.rotation.x = Math.PI / 2;
    const bristles = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 1.4, 14),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.75 }),
    );
    bristles.rotation.x = Math.PI / 2;
    brushGroup.add(wire, bristles);
    brushGroup.position.set(0, -0.12, 0);
    root.add(brushGroup);

    // Buccal mucoperiosteal flap
    const flapMat = mats.gingiva.clone();
    flapMat.transparent = true;
    flapMat.opacity = 0.75;
    const flap = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.85, 0.25), flapMat);
    flap.position.set(0, 0.15, 0.92);
    root.add(flap);

    return {
      update: (dt: number, elapsed: number) => {
        const { procedure: proc, flapElevated: flapUp } = stateRef.current;

        // Flap reflection
        const targetFlapZ = flapUp ? 1.45 : 0.85;
        const targetFlapRot = flapUp ? 0.52 : 0;
        flap.position.z = THREE.MathUtils.damp(flap.position.z, targetFlapZ, 7, dt);
        flap.rotation.x = THREE.MathUtils.damp(flap.rotation.x, targetFlapRot, 7, dt);

        // Reset defaults
        mRoot.visible = true;
        mCrown.visible = true;
        dRoot.visible = true;
        dCrown.visible = true;
        trunk.visible = proc === 'plasty' || proc === 'tunnel' || proc === 'resection';
        amalgamSeal.visible = proc === 'resection' || proc === 'hemisection';
        brushGroup.visible = proc === 'tunnel';

        if (proc === 'division') {
          // Tooth completely divided into 2 single-rooted premolarized halves
          mesialGroup.position.x = THREE.MathUtils.damp(mesialGroup.position.x, -0.28, 7, dt);
          distalGroup.position.x = THREE.MathUtils.damp(distalGroup.position.x, 0.28, 7, dt);
        } else {
          mesialGroup.position.x = THREE.MathUtils.damp(mesialGroup.position.x, 0, 7, dt);
          distalGroup.position.x = THREE.MathUtils.damp(distalGroup.position.x, 0, 7, dt);
        }

        if (proc === 'resection') {
          // Mesial root amputated; crown retained with amalgam seal
          mRoot.visible = false;
          amalgamSeal.position.set(-0.48, 0.26, 0);
        } else if (proc === 'hemisection') {
          // Entire mesial half (root + half crown) removed; distal half retained
          mRoot.visible = false;
          mCrown.visible = false;
          amalgamSeal.position.set(0.05, 0.45, 0);
        }

        if (proc === 'tunnel') {
          // Spiral brush oscillating buccal-to-lingual
          brushGroup.position.z = Math.sin(elapsed * 2.5) * 0.45;
        }
      },
      dispose: () => {
        disposeObject3D(root);
        mats.dispose();
        ctx.scene.remove(root);
      },
    };
  }, []);

  const procText: Record<FurcationProc, string> = {
    plasty: 'Furcation Plasty · Flap + debridement + odontoplasty + osteoplasty (Degree I/initial II)',
    tunnel: 'Tunnel Preparation · Open bifurcation for spiral brush passage (short trunk, wide angle)',
    resection: 'Root Resection · Amputate compromised root; seal canal entrance with amalgam',
    division: 'Tooth Division · Cut from furcation roof through crown → two single-rooted crowns',
    hemisection: 'Hemisection · Remove compromised root + half crown; restore remaining half as bridge abutment',
  };

  return (
    <ThreeViewport
      title="Furcation Surgical Procedures 3D Molar Suite"
      ariaDescription="Interactive 3D mandibular molar demonstrating mucoperiosteal flap elevation, Furcation Plasty, Tunnel Preparation with spiral interdental brush passage, Root Resection with amalgam canal seal, Tooth Division into two single-rooted crowns, and Hemisection."
      cameraPresets={cameraPresets}
      statusReadout={procText[procedure]}
      legendItems={[
        { label: 'Crown', colorHex: '#FBF9F2' },
        { label: 'Roots', colorHex: '#DCC58C' },
        { label: 'Amalgam Seal', colorHex: '#DBE2EC' },
        { label: 'Spiral Brush', colorHex: '#38BDF8' },
      ]}
      setupScene={setupScene}
      controlsContent={
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="md:col-span-2">
            <span className="block text-[#CBD5E1] font-medium mb-1.5">Surgical Technique</span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['plasty', 'Furcation Plasty'],
                  ['tunnel', 'Tunnel Prep'],
                  ['resection', 'Root Resection'],
                  ['division', 'Tooth Division'],
                  ['hemisection', 'Hemisection'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setProcedure(id)}
                  className={`px-2.5 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 ${
                    procedure === id
                      ? 'bg-[#C9A24B] text-[#0B1F4D] font-semibold'
                      : 'bg-white/10 text-[#E6E8EC] hover:bg-white/20'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-start md:justify-end gap-2">
            <span className="text-[#CBD5E1] font-medium">Mucoperiosteal Flap:</span>
            <button
              type="button"
              onClick={() => setFlapElevated((v) => !v)}
              className={`px-3 py-1.5 rounded-md font-semibold ${
                flapElevated ? 'bg-[#1B3A8C] text-white ring-1 ring-[#C9A24B]' : 'bg-white/10 text-[#E6E8EC]'
              }`}
            >
              {flapElevated ? 'Reflected (Open)' : 'Repositioned'}
            </button>
          </div>
        </div>
      }
    />
  );
}

/* ============================================================================
 * 3D SANDBOX 2: GUIDED TISSUE REGENERATION (GTR) & BONE GRAFTING 3D LAB
 * ==========================================================================*/
function GtrRegeneration3D() {
  const [membraneOn, setMembraneOn] = useState(true);
  const [membraneType, setMembraneType] = useState<'resorbable' | 'nonresorbable'>('resorbable');
  const [graft, setGraft] = useState<GraftClass>('allo');

  const stateRef = useRef({ membraneOn, membraneType, graft });
  stateRef.current = { membraneOn, membraneType, graft };

  const cameraPresets: ThreeCameraPreset[] = useMemo(
    () => [
      { id: 'defect', label: 'Class II Furcation Defect', position: [2.4, 1.8, 4.4], target: [0, 0.1, 0] },
      { id: 'cells', label: 'Cell Exclusion View', position: [0.2, 1.2, 3.6], target: [0, 0.0, 0] },
    ],
    [],
  );

  const setupScene = useCallback((ctx: ThreeSceneContext) => {
    const mats = createDentalMaterialSet(ctx.renderer, ctx.isSoftwareGl);
    const root = new THREE.Group();
    ctx.scene.add(root);

    // Molar tooth with Class II furcation defect
    const mRoot = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.18, 1.6, 20), mats.cementum);
    mRoot.position.set(-0.62, -0.25, 0);
    const dRoot = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.18, 1.6, 20), mats.cementum);
    dRoot.position.set(0.62, -0.25, 0);
    const crown = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.0, 1.2), mats.enamel);
    crown.position.set(0, 0.95, 0);
    const bone = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.85, 2.0), mats.bone);
    bone.position.set(0, -1.1, 0);
    root.add(mRoot, dRoot, crown, bone);

    // Bone graft granules inside furcation defect
    const graftGroup = new THREE.Group();
    const graftGeo = new THREE.DodecahedronGeometry(0.11, 0);
    const graftMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.85 });
    for (let i = 0; i < 18; i += 1) {
      const g = new THREE.Mesh(graftGeo, graftMat);
      g.position.set(((i % 3) - 1) * 0.2, -0.55 + Math.floor(i / 6) * 0.18, ((i % 2) - 0.5) * 0.35);
      graftGroup.add(g);
    }
    root.add(graftGroup);

    // GTR Barrier Membrane adapted snugly between defect/PDL (z=0.25) and epithelium (z=0.98)
    const gtrMembrane = new THREE.Mesh(
      new THREE.CylinderGeometry(0.72, 0.86, 1.05, 24, 1, true, -0.85, 1.7),
      mats.membrane,
    );
    gtrMembrane.position.set(0, -0.1, 0.05);
    root.add(gtrMembrane);

    // Regenerated PDL fibroblasts (green-teal) vs Excluded epithelial cells (amber)
    const cellGeo = new THREE.SphereGeometry(0.075, 12, 12);
    const pdlCellMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x065f46, emissiveIntensity: 0.35 });
    const pdlGroup = new THREE.Group();
    for (let i = 0; i < 8; i += 1) {
      const cell = new THREE.Mesh(cellGeo, pdlCellMat);
      cell.position.set(-0.25 + (i % 4) * 0.18, -0.4 + Math.floor(i / 4) * 0.25, 0.25);
      pdlGroup.add(cell);
    }
    root.add(pdlGroup);

    const epiCellMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 });
    const epiGroup = new THREE.Group();
    for (let i = 0; i < 8; i += 1) {
      const cell = new THREE.Mesh(cellGeo, epiCellMat);
      cell.position.set(-0.35 + (i % 4) * 0.24, 0.15 + Math.floor(i / 4) * 0.2, 0.98);
      epiGroup.add(cell);
    }
    root.add(epiGroup);

    return {
      update: (_dt: number, elapsed: number) => {
        const { membraneOn: mem, membraneType: mType, graft: gType } = stateRef.current;

        gtrMembrane.visible = mem;
        mats.membrane.color.setHex(mType === 'resorbable' ? 0xf4f1e6 : 0x93c5fd);

        graftGroup.visible = gType !== 'none';
        if (gType === 'auto') graftMat.color.setHex(0xfef08a);
        else if (gType === 'allo') graftMat.color.setHex(0xe2e8f0);
        else if (gType === 'xeno') graftMat.color.setHex(0xfed7aa);
        else if (gType === 'alloplast') graftMat.color.setHex(0xc4b5fd);

        // When membrane is ON, PDL fibroblasts repopulate defect while epithelium is blocked outside
        pdlGroup.visible = mem;
        epiGroup.position.z = mem ? 0.0 : -0.45 + Math.sin(elapsed * 2) * 0.05;
      },
      dispose: () => {
        disposeObject3D(root);
        mats.dispose();
        ctx.scene.remove(root);
      },
    };
  }, []);

  return (
    <ThreeViewport
      title="Guided Tissue Regeneration (GTR) & Bone Grafting 3D"
      ariaDescription="Interactive 3D Class II mandibular molar furcation defect illustrating selective cell repopulation: barrier membrane excludes fast-migrating oral epithelium and gingival connective tissue while guiding PDL fibroblasts, bone, and cementum to regenerate new attachment. Combining GTR with bone graft yields greater mean probing attachment gain than GTR alone."
      cameraPresets={cameraPresets}
      statusReadout={
        membraneOn
          ? `GTR (${membraneType}) ${graft !== 'none' ? `+ ${graft.toUpperCase()} Graft` : 'Alone'} · PDL & Bone Regeneration Guided`
          : 'No Barrier · Epithelial Downgrowth Blocks New Connective Attachment'
      }
      legendItems={[
        { label: 'GTR Barrier', colorHex: '#F4F1E6' },
        { label: 'PDL Fibroblasts', colorHex: '#10B981' },
        { label: 'Oral Epithelium', colorHex: '#F59E0B' },
        { label: 'Bone Graft', colorHex: '#FDE68A' },
      ]}
      setupScene={setupScene}
      controlsContent={
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div>
            <span className="block text-[#CBD5E1] font-medium mb-1.5">Barrier Membrane</span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setMembraneOn((v) => !v)}
                className={`px-2.5 py-1.5 rounded-md font-semibold ${
                  membraneOn ? 'bg-[#C9A24B] text-[#0B1F4D]' : 'bg-white/10 text-[#E6E8EC]'
                }`}
              >
                {membraneOn ? 'Membrane: ON' : 'Membrane: OFF'}
              </button>
              <button
                type="button"
                onClick={() => setMembraneType((t) => (t === 'resorbable' ? 'nonresorbable' : 'resorbable'))}
                className="px-2.5 py-1.5 rounded-md bg-white/10 text-[#E6E8EC] hover:bg-white/20"
              >
                {membraneType === 'resorbable' ? 'Bioresorbable' : 'Non-Resorbable'}
              </button>
            </div>
          </div>

          <div className="md:col-span-2">
            <span className="block text-[#CBD5E1] font-medium mb-1.5">Bone Substitute Combination</span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['none', 'GTR Alone'],
                  ['auto', 'Autogenous'],
                  ['allo', 'Allograft (FDBA/DFDBA)'],
                  ['xeno', 'Xenograft'],
                  ['alloplast', 'Alloplastic (HA/TCP)'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setGraft(id)}
                  className={`px-2.5 py-1.5 rounded-md font-medium ${
                    graft === id ? 'bg-[#1B3A8C] text-white ring-1 ring-[#C9A24B]' : 'bg-white/10 text-[#E6E8EC]'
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
 * 2D SANDBOX 1: DEGREE I, II, III TREATMENT MATRIX & PROGNOSIS
 * ==========================================================================*/
function DegreeMatrix2D() {
  const [degree, setDegree] = useState<'I' | 'II' | 'III'>('II');

  const options = {
    I: [
      'Scaling & root planing (RSD — performed at ANY degree of furcation involvement)',
      'Furcation plasty (indicated for advanced Degree I & initial Degree II)',
    ],
    II: [
      'Furcation plasty (5 steps: flap, debridement, odontoplasty, osteoplasty, suture)',
      'Tunnel preparation (Degree II & III)',
      'Root resection & tooth hemisection (Degree II & III)',
      'Guided tissue regeneration (most successful in Class II mandibular molars)',
      'Tooth extraction (if non-maintainable)',
    ],
    III: [
      'Tunnel preparation (mostly Degree III lower molars)',
      'Root resection & tooth hemisection (Best long-term prognosis)',
      'Guided tissue regeneration (less favorable than Class II mandibular)',
      'Tooth extraction (e.g., Degree III maxillary 1st premolar in most cases)',
    ],
  }[degree];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 space-y-3">
        <div className="flex gap-2">
          {(['I', 'II', 'III'] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDegree(d)}
              className={`px-4 py-2 rounded-lg text-xs font-bold ${
                degree === d ? 'bg-[#1B3A8C] text-white' : 'bg-[#FAF8F3] border border-[#D8DDE6] text-[#0B1F4D]'
              }`}
            >
              Degree {d} Furcation
            </button>
          ))}
        </div>

        <ul className="space-y-2 text-xs sm:text-sm">
          {options.map((item) => (
            <li key={item} className="rounded-lg border border-[#E6E8EC] bg-white px-4 py-2.5 text-[#0B1F4D]">
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="lg:col-span-5 space-y-3 text-xs">
        <div className="rounded-xl border border-[#E6E8EC] bg-[#FAF8F3] p-4">
          <div className="font-bold text-[#0B1F4D] mb-1">Prognosis Comparison</div>
          <p className="text-[#374151] leading-relaxed">
            <strong>Best Prognosis:</strong> Root resection &amp; hemisection.
            <br />
            <strong>Least Prognosis:</strong> Tunnel preparation — because patients cannot completely clear plaque from the central furca, risking root caries and pulp involvement.
          </p>
        </div>
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
          <div className="font-bold mb-1">Furcation Plasty Side Effects</div>
          <p>1. Hypersensitivity of the area · 2. Root surface caries · 3. More destruction of periodontal tissue.</p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2D SANDBOX 2: ROOT RETENTION SELECTION EVALUATOR (8 FACTORS & TOOTH RULES)
 * ==========================================================================*/
function RootSelection2D() {
  const [toothType, setToothType] = useState<'mand-molar' | 'max-molar' | 'max-premolar'>('mand-molar');

  const rules = {
    'mand-molar': {
      title: 'Mandibular 1st Molar Rule',
      guidance:
        'Select the root with greater remaining bony support and stability. If remaining periodontium around both roots is similar, retain the DISTAL root from an endodontic viewpoint because it generally has one wide, easily accessible canal.',
    },
    'max-molar': {
      title: 'Maxillary Molar Rule',
      guidance:
        'Preserve either the two buccal roots (MB + DB) OR the palatal root together with one buccal root. NEVER maintain the palatal root alone because of its unfavorable relation to neighboring and opposing teeth (cannot serve as an abutment).',
    },
    'max-premolar': {
      title: 'Maxillary 1st Premolar Rule',
      guidance:
        'Root resection is possible only in rare cases because the furca is located so apically that retaining one root serves no meaningful purpose. Degree III involvement usually leads to tooth extraction.',
    },
  }[toothType];

  const factors = [
    '1. Amount of supporting bone around each root (keep better bony support)',
    '2. Individual root stability',
    '3. Root & canal anatomy (sacrifice curved, narrow, obliterated canals)',
    '4. Periapical condition of the roots',
    '5. Position relative to adjacent & opposing teeth (abutment suitability)',
    '6. Patient oral hygiene',
    '7. General health of patient',
    '8. Health of neighboring teeth',
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['mand-molar', 'Mandibular 1st Molar'],
              ['max-molar', 'Maxillary Molar'],
              ['max-premolar', 'Maxillary 1st Premolar'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setToothType(id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                toothType === id ? 'bg-[#C9A24B] text-[#0B1F4D]' : 'bg-[#FAF8F3] border border-[#D8DDE6] text-[#0B1F4D]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="rounded-xl border border-[#D8DDE6] bg-white p-4">
          <h4 className="text-sm font-bold text-[#0B1F4D]">{rules.title}</h4>
          <p className="text-xs sm:text-sm text-[#374151] mt-2 leading-relaxed">{rules.guidance}</p>
        </div>
      </div>

      <div className="lg:col-span-7 rounded-xl border border-[#E6E8EC] bg-[#FAF8F3] p-4">
        <h4 className="text-xs font-bold text-[#0B1F4D] mb-2">
          8 Clinical Factors Governing Root Retention
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#374151]">
          {factors.map((f) => (
            <div key={f} className="bg-white border border-[#E6E8EC] rounded-lg px-3 py-2">
              {f}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2D SANDBOX 3: ENDODONTIC & SECTIONING PROTOCOL SEQUENCER
 * ==========================================================================*/
function ProtocolSequencer2D() {
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: 'Step 1 · Pre-Surgical Endodontic Therapy',
      detail: 'Complete root canal treatment on the root(s) to be retained BEFORE resection or hemisection. Curved/calcified roots are sacrificed.',
    },
    {
      title: 'Step 2 · Amalgam Canal Seal at Amputation Point',
      detail: 'Prepare a small cavity at the entrance of the canal of the root to be removed and pack with amalgam to create a permanent seal.',
    },
    {
      title: 'Step 3 · Raise Buccal & Lingual/Palatal Flaps',
      detail: 'Elevate flaps before sectioning to prevent leaving hazardous tooth substance overhangs behind.',
    },
    {
      title: 'Step 4 · Guided Sectioning & Elevation',
      detail: 'Pass a blunt probe buccal-to-palatal/lingual to plan the path; section from the affected furcation upward using a sterile water-cooled tapered diamond bur.',
    },
    {
      title: 'Step 5 · Contour, Suture & Prosthetic Restoration',
      detail: 'Scale/plane retained root, smooth remaining crown contour, reposition flaps to eliminate pockets, and restore with crown/bridge after healing.',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {steps.map((s, idx) => (
          <button
            key={s.title}
            type="button"
            onClick={() => setStep(idx)}
            className={`px-3 py-2 rounded-lg text-xs font-semibold text-left border transition-colors ${
              step === idx
                ? 'bg-[#1B3A8C] border-[#1B3A8C] text-white'
                : 'bg-[#FAF8F3] border-[#D8DDE6] text-[#0B1F4D]'
            }`}
          >
            <span className="font-mono block text-[11px] opacity-80">Step 0{idx + 1}</span>
            <span className="line-clamp-1">{(s.title.split('·')[1] ?? s.title).trim()}</span>
          </button>
        ))}
      </div>
      <div className="rounded-xl border border-[#E6E8EC] bg-white p-4">
        <div className="text-sm font-bold text-[#0B1F4D]">{steps[step].title}</div>
        <p className="text-xs sm:text-sm text-[#4A5568] mt-1.5 leading-relaxed">{steps[step].detail}</p>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2D SANDBOX 4: BONE GRAFT CLASSIFICATION & FAILURE CAUSES AUDIT
 * ==========================================================================*/
function GraftsAndFailures2D() {
  const grafts = [
    { type: 'A. Autogenous', desc: 'Transferred from one position to another within the SAME individual.' },
    { type: 'B. Allografts', desc: 'Genetically dissimilar members of the SAME species (FDBA, DFDBA).' },
    { type: 'C. Xenografts', desc: 'Taken from a donor of ANOTHER species.' },
    { type: 'D. Alloplastic', desc: 'Synthetic/inorganic substitutes: Hydroxyapatite, Tricalcium phosphate.' },
  ];

  const failures = [
    '1. Inadequate plaque control',
    '2. Poor root resection technique (overhangs)',
    '3. Improper restorations',
    '4. Endodontic failures',
    '5. Cracked roots',
    '6. Root caries',
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        {grafts.map((g) => (
          <div key={g.type} className="rounded-xl border border-[#E6E8EC] bg-white p-3.5">
            <div className="font-bold text-[#1B3A8C]">{g.type}</div>
            <p className="text-[#4A5568] mt-1 leading-relaxed">{g.desc}</p>
          </div>
        ))}
      </div>
      <div className="lg:col-span-5 rounded-xl border border-[#E6E8EC] bg-[#FAF8F3] p-4">
        <h4 className="text-xs font-bold text-[#0B1F4D] mb-2">6 Causes of Furcation Therapy Failure</h4>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[#374151]">
          {failures.map((f) => (
            <li key={f} className="bg-white border border-[#E6E8EC] rounded px-2.5 py-1.5">
              {f}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function Lecture06() {
  return (
    <div className="space-y-8">
      <SandboxShell
        id="l6-3d-1"
        kind="3D Sandbox"
        indexLabel="1 / 2"
        title="Surgical Furcation Therapy 3D Molar Suite"
        subtitle="Compare Furcation Plasty, Tunnel Preparation with spiral brush passage, Root Resection with amalgam seal, Tooth Division, and Hemisection."
        learningPoint="Lower molars favor tunnel prep due to short root trunk, wide separation angle, and long divergence."
      >
        <FurcationSurgery3D />
      </SandboxShell>

      <SandboxShell
        id="l6-3d-2"
        kind="3D Sandbox"
        indexLabel="2 / 2"
        title="Guided Tissue Regeneration (GTR) & Bone Graft 3D Lab"
        subtitle="Observe how a resorbable or non-resorbable barrier membrane excludes oral epithelium while guiding PDL fibroblasts, cementum, and alveolar bone."
        learningPoint="Combining GTR with bone grafts yields greater probing attachment gain than GTR alone."
      >
        <GtrRegeneration3D />
      </SandboxShell>

      <SandboxShell
        id="l6-2d-1"
        kind="2D Sandbox"
        indexLabel="1 / 4"
        title="Furcation Degree I, II, III Matrix & Prognosis"
        subtitle="Select furcation degree to view indicated therapies, furcation plasty side effects, and long-term prognosis ranking."
        learningPoint="Best prognosis: Root resection & hemisection; Least prognosis: Tunnel preparation."
      >
        <DegreeMatrix2D />
      </SandboxShell>

      <SandboxShell
        id="l6-2d-2"
        kind="2D Sandbox"
        indexLabel="2 / 4"
        title="Root Retention Selection Evaluator (8 Criteria)"
        subtitle="Apply anatomical rules for mandibular 1st molars (retain distal root if support equal), maxillary molars (never palatal alone), and maxillary 1st premolars."
        learningPoint="Degree III involvement in maxillary 1st premolars usually leads to tooth extraction due to apical furca."
      >
        <RootSelection2D />
      </SandboxShell>

      <SandboxShell
        id="l6-2d-3"
        kind="2D Sandbox"
        indexLabel="3 / 4"
        title="Root Resection & Hemisection Clinical Sequencer"
        subtitle="Step through pre-surgical RCT, amalgam sealing, flap elevation to prevent overhangs, and water-cooled tapered diamond bur sectioning."
        learningPoint="Always raise buccal & lingual/palatal flaps before sectioning to prevent leaving root overhangs."
      >
        <ProtocolSequencer2D />
      </SandboxShell>

      <SandboxShell
        id="l6-2d-4"
        kind="2D Sandbox"
        indexLabel="4 / 4"
        title="Bone Substitute Classification & Failure Audit"
        subtitle="Review autogenous, allograft (FDBA/DFDBA), xenograft, and alloplastic (HA/TCP) grafts alongside the 6 causes of furcation failure."
        learningPoint="Inadequate plaque control, poor resection technique, and root caries drive furcation failures."
      >
        <GraftsAndFailures2D />
      </SandboxShell>
    </div>
  );
}
