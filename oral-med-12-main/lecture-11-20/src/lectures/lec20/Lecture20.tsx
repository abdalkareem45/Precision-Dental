import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeViewport, type ThreeSceneContext, type ThreeSceneController } from '../../components/ThreeViewport';
import { SandboxShell } from '../../components/SandboxShell';
import { LECTURES_META } from '../../data/lecturesMeta';
import { LectureScaffold } from '../../components/LectureScaffold';

interface LectureProps {
  isDark: boolean;
  onQuizCompleted: (lectureId: string) => void;
}

type PigmentLesionLayer =
  | 'physiologic'
  | 'macule'
  | 'melanoacanthoma'
  | 'nevus'
  | 'melanoma'
  | 'amalgam';

const LAYER_INFO: Record<
  PigmentLesionLayer,
  { title: string; histology: string; clinical: string }
> = {
  physiologic: {
    title: 'Freckle (Ephelis) / Physiologic',
    histology: 'Increased melanin synthesis in basal keratinocytes WITHOUT increased melanocyte number.',
    clinical: 'Freckles darken with sun (MC1R); physiologic pigmentation begins in childhood (adulthood onset = red flag).',
  },
  macule: {
    title: 'Oral / Labial Melanotic Macule',
    histology: 'Basal hyperpigmentation + lamina propria melanin incontinence (melanophages); normal melanocyte count.',
    clinical: '>85% solitary, does NOT darken with sun; biopsy persistent lesions >2 weeks to exclude early melanoma.',
  },
  melanoacanthoma: {
    title: 'Oral Melanoacanthoma',
    histology: 'Full-thickness proliferation of benign dendritic melanocytes + epithelial acanthosis and spongiosis.',
    clinical: 'Rapid onset in Black females (3rd–4th decade), ~50% buccal mucosa; reactive and may regress after biopsy.',
  },
  nevus: {
    title: 'Melanocytic Nevus (Intramucosal / Blue / Compound)',
    histology: 'Clustered nests (theques) of nevus cells in mucosa or lamina propria; ~15% non-pigmented.',
    clinical: 'Hard palate is the most common intraoral site; excise all intraoral nevi for histologic certainty.',
  },
  melanoma: {
    title: 'Oral Malignant Melanoma',
    histology: 'Atypical pleomorphic melanocytes invading radially (in situ) then vertically into deep lamina propria/bone.',
    clinical: 'Hard palate #1 & maxillary gingiva #2; ~1/3 amelanotic; 5-yr survival 15–40%, 10-yr ~0%. Wide ablative surgery.',
  },
  amalgam: {
    title: 'Exogenous Amalgam / Graphite Tattoo',
    histology: 'Metallic silver/mercury granules or graphite fragments staining collagen fibers & blood vessel walls.',
    clinical: 'Blue-black macule adjacent to restorations; check periapical radiograph for radiopaque metal flecks.',
  },
};

type PigSiteKey = 'palate' | 'buccal' | 'gingiva' | 'lip' | 'malar';

export default function Lecture20({ isDark, onQuizCompleted }: LectureProps) {
  const meta = LECTURES_META[6];

  // 3D Sandbox 1: Melanogenesis Layer
  const [layerMode, setLayerMode] = useState<PigmentLesionLayer>('melanoacanthoma');
  const layerRef = useRef(layerMode);
  const req1Ref = useRef<() => void>(() => {});
  useEffect(() => {
    layerRef.current = layerMode;
    req1Ref.current();
  }, [layerMode]);

  // 3D Sandbox 2: Oral Pigmentation Atlas
  const [pigSite, setPigSite] = useState<PigSiteKey>('palate');
  const siteRef = useRef(pigSite);
  const req2Ref = useRef<() => void>(() => {});
  useEffect(() => {
    siteRef.current = pigSite;
    req2Ref.current();
  }, [pigSite]);

  // 2D Sandbox 1: Diascopy Lab
  const [diascopyTarget, setDiascopyTarget] = useState<'hemangioma' | 'hematoma' | 'macule' | 'amalgam'>('hemangioma');
  const [slidePressed, setSlidePressed] = useState<boolean>(false);

  // 2D Sandbox 2: ABCDE & Vertical Growth Screener
  const [abcde, setAbcde] = useState({ A: true, B: true, C: true, D: false, E: true });
  const [amelanotic, setAmelanotic] = useState<boolean>(false);

  // 2D Sandbox 3: Diffuse Pigmentation Profiler
  const [diffuseType, setDiffuseType] = useState<'physiologic' | 'smoker' | 'betel' | 'drug' | 'melasma'>('smoker');

  // 2D Sandbox 4: Endogenous vs Exogenous Classifier
  const [pigSource, setPigSource] = useState<'hemoglobin' | 'eumelanin' | 'pheomelanin' | 'exogenous'>('eumelanin');

  const setupMelanoLayer3D = (ctx: ThreeSceneContext) => {
    req1Ref.current = ctx.requestRender;
    ctx.camera.position.set(3.2, 2.1, 4.6);
    ctx.controls.target.set(0, 0.1, 0);

    const root = new THREE.Group();
    ctx.scene.add(root);

    // Lamina Propria
    const lp = new THREE.Mesh(
      new THREE.BoxGeometry(4.0, 1.0, 2.4),
      new THREE.MeshStandardMaterial({ color: 0xc26378, roughness: 0.7 })
    );
    lp.position.y = -0.8;
    root.add(lp);

    // Basement Membrane
    const bm = new THREE.Mesh(
      new THREE.BoxGeometry(4.0, 0.08, 2.4),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 })
    );
    bm.position.y = -0.26;
    root.add(bm);

    // Epithelium translucent volume
    const epi = new THREE.Mesh(
      new THREE.BoxGeometry(4.0, 1.25, 2.4),
      new THREE.MeshStandardMaterial({
        color: 0xf4b6bd,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        roughness: 0.35,
      })
    );
    epi.position.y = 0.4;
    root.add(epi);

    // Basal melanin granules
    const basalGranules = new THREE.Group();
    const melMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.5 });
    for (let x = -1.5; x <= 1.5; x += 0.5) {
      const g = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), melMat);
      g.position.set(x, -0.1, 0.6);
      basalGranules.add(g);
    }
    root.add(basalGranules);

    // Full-thickness dendritic melanocytes (Melanoacanthoma)
    const dendriticGroup = new THREE.Group();
    const dendMat = new THREE.MeshStandardMaterial({ color: 0x4a2511, roughness: 0.4 });
    for (let i = -1.1; i <= 1.1; i += 0.72) {
      const cell = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), dendMat);
      cell.position.set(i, 0.45, 0.25);
      dendriticGroup.add(cell);
    }
    root.add(dendriticGroup);

    // Nevus / Melanoma deep invasive clusters
    const deepGroup = new THREE.Group();
    const deepMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.4 });
    for (let i = 0; i < 6; i++) {
      const nest = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), deepMat);
      nest.position.set(-0.9 + (i % 3) * 0.85, -0.55 - Math.floor(i / 3) * 0.28, 0.2);
      deepGroup.add(nest);
    }
    root.add(deepGroup);

    // Amalgam exogenous specks
    const amalgamGroup = new THREE.Group();
    const amMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85, roughness: 0.2 });
    for (let i = 0; i < 8; i++) {
      const sp = new THREE.Mesh(new THREE.DodecahedronGeometry(0.085, 0), amMat);
      sp.position.set(-1.1 + i * 0.32, -0.68 + (i % 2) * 0.14, 0.45);
      amalgamGroup.add(sp);
    }
    root.add(amalgamGroup);

    return {
      update: () => {
        const m = layerRef.current;
        basalGranules.visible = m === 'physiologic' || m === 'macule' || m === 'melanoacanthoma' || m === 'melanoma';
        dendriticGroup.visible = m === 'melanoacanthoma' || m === 'melanoma';
        deepGroup.visible = m === 'nevus' || m === 'melanoma';
        amalgamGroup.visible = m === 'amalgam';
        deepMat.color.setHex(m === 'melanoma' ? 0xdc2626 : 0x1e293b);
        dendMat.color.setHex(m === 'melanoma' ? 0x991b1b : 0x4a2511);
        epi.scale.y = m === 'melanoacanthoma' ? 1.25 : 1.0;
      },
    };
  };

  const setupPigmentAtlas3D = (ctx: ThreeSceneContext): ThreeSceneController => {
    req2Ref.current = ctx.requestRender;
    ctx.camera.position.set(0, 2.2, 4.9);
    ctx.controls.target.set(0, 0.1, 0);

    const root = new THREE.Group();
    ctx.scene.add(root);

    const mucosaMat = new THREE.MeshStandardMaterial({ color: 0xe39aa3, roughness: 0.58, side: THREE.DoubleSide });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.5, 0.35, 30), mucosaMat);
    base.position.y = -0.5;
    const palate = new THREE.Mesh(
      new THREE.SphereGeometry(1.52, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.42),
      mucosaMat
    );
    palate.scale.set(0.95, 0.55, 1.05);
    palate.position.set(0, 0.72, -0.15);
    root.add(base, palate);

    const toothMat = new THREE.MeshStandardMaterial({ color: 0xfaf8f3, roughness: 0.22 });
    for (let i = -3; i <= 3; i++) {
      const ang = (i / 4) * 1.15;
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.24), toothMat);
      t.position.set(Math.sin(ang) * 1.4, -0.15, Math.cos(ang) * 1.32);
      t.rotation.y = ang;
      const u = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.22), toothMat);
      u.position.set(Math.sin(ang) * 1.38, 0.68, Math.cos(ang) * 1.28);
      u.rotation.y = ang;
      root.add(t, u);
    }

    const selHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.26, 0.032, 10, 26),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xc9a24b, emissiveIntensity: 1.0 })
    );
    root.add(selHalo);

    const specs: { key: PigSiteKey; pos: [number, number, number]; color: number }[] = [
      { key: 'palate', pos: [0.22, 1.24, -0.18], color: 0x111827 },
      { key: 'buccal', pos: [1.38, 0.22, 0.25], color: 0x78350f },
      { key: 'gingiva', pos: [-0.45, -0.12, 1.48], color: 0x92400e },
      { key: 'lip', pos: [0.35, -0.32, 1.66], color: 0x451a03 },
      { key: 'malar', pos: [-1.45, 0.75, 0.65], color: 0xb45309 },
    ];
    const nodes: { key: PigSiteKey; mesh: THREE.Mesh }[] = [];
    specs.forEach((s) => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.17, 16, 16),
        new THREE.MeshStandardMaterial({ color: s.color, emissive: 0xc9a24b, emissiveIntensity: 0.35 })
      );
      m.position.set(...s.pos);
      m.userData.pigSite = s.key;
      root.add(m);
      nodes.push({ key: s.key, mesh: m });
    });

    ctx.setPickables(nodes.map((n) => n.mesh));

    return {
      onSelect: (obj) => {
        const k = obj.userData.pigSite as PigSiteKey | undefined;
        if (k) setPigSite(k);
      },
      update: (_dt, elapsed) => {
        const active = siteRef.current;
        nodes.forEach((n) => {
          const isSel = n.key === active;
          n.mesh.scale.setScalar(isSel ? 1.3 + Math.sin(elapsed * 4) * 0.12 : 0.95);
          (n.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = isSel ? 1.15 : 0.25;
          if (isSel) {
            selHalo.position.copy(n.mesh.position);
            selHalo.rotation.x = Math.PI / 2 + Math.sin(elapsed * 2) * 0.25;
            selHalo.rotation.y = elapsed * 1.1;
          }
        });
      },
    };
  };

  const layerInfo = LAYER_INFO[layerMode];
  const abcdeCount = Object.values(abcde).filter(Boolean).length;

  return (
    <LectureScaffold
      meta={meta}
      onQuizCompleted={onQuizCompleted}
      sandboxes3d={
        <>
          <SandboxShell
            kind="3D"
            indexNumber={1}
            title={meta.sandbox3dTitles[0]}
            subtitle="Inspect basal melanin vs full-thickness dendritic cells vs deep invasion"
            pearl="Mucosal nevi (~15% non-pigmented) and oral melanoma can share overlapping clinical colors—biopsy pigmented lesions that are new in adulthood, asymmetric, or evolving."
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-8">
                <ThreeViewport
                  title="3D Pigmented Mucosal Layer Explorer"
                  isDark={isDark}
                  hasAnimation={false}
                  fallbackSummary="3D stratified mucosa showing basal melanin granules, dendritic melanoacanthoma cells, nevus/melanoma nests, and amalgam granules."
                  dockControls={
                    <div className="flex flex-wrap gap-1.5">
                      {(Object.keys(LAYER_INFO) as PigmentLesionLayer[]).map((k) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => setLayerMode(k)}
                          className={`min-h-[36px] px-2.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                            layerMode === k
                              ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                              : 'bg-white dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                          }`}
                        >
                          {LAYER_INFO[k].title.split(' (')[0]}
                        </button>
                      ))}
                    </div>
                  }
                  onSetup={setupMelanoLayer3D}
                />
              </div>
              <div className="lg:col-span-4 rounded-xl border border-[#E6E8EC] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-2.5 text-xs leading-relaxed">
                <div className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">{layerInfo.title}</div>
                <p><strong>Histology:</strong> {layerInfo.histology}</p>
                <p className="text-[#4B5873] dark:text-[#CBD5E1]"><strong>Clinical Pearl:</strong> {layerInfo.clinical}</p>
              </div>
            </div>
          </SandboxShell>

          <SandboxShell
            kind="3D"
            indexNumber={2}
            title={meta.sandbox3dTitles[1]}
            subtitle="Click oral & perioral hotspots for lesion site predilection"
            pearl="Hard palate is #1 for Oral Malignant Melanoma, Melanocytic Nevus, and Antimalarial (chloroquine) melanosis; Buccal mucosa (~50%) favors Oral Melanoacanthoma."
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-8">
                <ThreeViewport
                  title="3D Oral Pigmentation Atlas"
                  isDark={isDark}
                  hasAnimation={true}
                  legendText="Tap lesion sites"
                  fallbackSummary="3D oral cavity showing pigmentation site predilections across hard palate, buccal mucosa, anterior labial gingiva, vermilion lip, and malar cheek."
                  dockControls={
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          ['palate', 'Hard Palate (#1 Melanoma / Drug)'],
                          ['buccal', 'Buccal Mucosa (Melanoacanthoma)'],
                          ['gingiva', 'Anterior Gingiva (Smoker’s)'],
                          ['lip', 'Lower Lip (Macule / Freckle)'],
                          ['malar', 'Perioral / Malar (Melasma)'],
                        ] as const
                      ).map(([k, lbl]) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => setPigSite(k)}
                          className={`min-h-[36px] px-2.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                            pigSite === k
                              ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                              : 'bg-white dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                          }`}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>
                  }
                  onSetup={setupPigmentAtlas3D}
                />
              </div>
              <div className="lg:col-span-4 rounded-xl border border-[#E6E8EC] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#071330] p-4 space-y-2.5 text-xs leading-relaxed">
                <div className="text-sm font-bold text-[#0B1F4D] dark:text-[#FAF8F3]">Site Differential</div>
                {pigSite === 'palate' && <p><strong>Hard Palate &amp; Maxillary Gingiva:</strong> #1 site for Oral Malignant Melanoma (1/3 amelanotic) &amp; intraoral Melanocytic Nevus; also classic blue-black target of Chloroquine/Quinacrine drug melanosis and Alcoholic soft-palate melanosis.</p>}
                {pigSite === 'buccal' && <p><strong>Buccal Mucosa (~50%):</strong> Classic site for rapidly appearing reactive Oral Melanoacanthoma (often resolves after biopsy), plus Postinflammatory lichen planus hyperpigmentation and Amalgam tattoo.</p>}
                {pigSite === 'gingiva' && <p><strong>Anterior Labial Gingiva:</strong> Primary location for Smoker’s Melanosis (heat/tobacco smoke, NOT preneoplastic; smokeless tobacco is negative) and Physiologic racial pigmentation.</p>}
                {pigSite === 'lip' && <p><strong>Lower Lip Vermilion:</strong> Common site for Ephelis/Freckle (sun darkens) and Labial Melanotic Macule (&gt;85% solitary, post-traumatic, sun does NOT darken).</p>}
                {pigSite === 'malar' && <p><strong>Face / Perioral Skin:</strong> Melasma (Chloasma) triggered by estrogen + progesterone + UV light; managed with triple combination cream (hydroquinone 4%, tretinoin 0.05%, fluocinolone 0.01%) + SPF 30.</p>}
              </div>
            </div>
          </SandboxShell>
        </>
      }
      sandboxes2d={
        <>
          <SandboxShell
            kind="2D"
            indexNumber={1}
            title={meta.sandbox2dTitles[0]}
            subtitle="Press glass slide to test vascular blanching vs fixed pigment"
            pearl="Diascopy compresses blood out of intact vessels (blanching hyperemia/hemangioma), whereas extravasated blood (hematoma/petechiae), melanin, and amalgam do not blanch."
          >
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['hemangioma', 'Intravascular Hemangioma'],
                    ['hematoma', 'Extravasated Hematoma'],
                    ['macule', 'Melanotic Macule'],
                    ['amalgam', 'Amalgam Tattoo'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setDiascopyTarget(k)}
                    className={`min-h-[38px] px-2.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                      diascopyTarget === k
                        ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                        : 'bg-[#FAF8F3] dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-4">
                <div className="relative w-32 h-24 rounded-xl bg-[#e6959c] border border-[#E6E8EC] dark:border-[#1E3A7A] flex items-center justify-center shrink-0">
                  <div
                    className="w-14 h-10 rounded-full transition-colors duration-300"
                    style={{
                      backgroundColor:
                        diascopyTarget === 'hemangioma'
                          ? slidePressed
                            ? '#f8d7da'
                            : '#991b1b'
                          : diascopyTarget === 'hematoma'
                          ? '#7f1d1d'
                          : diascopyTarget === 'macule'
                          ? '#451a03'
                          : '#1e293b',
                    }}
                  />
                  {slidePressed && (
                    <div className="absolute inset-2 rounded-lg border-2 border-sky-300 bg-sky-200/30 pointer-events-none" />
                  )}
                </div>

                <div className="space-y-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setSlidePressed((v) => !v)}
                    className="min-h-[42px] px-4 rounded-xl bg-[#1B3A8C] text-[#FAF8F3] font-bold cursor-pointer touch-manipulation"
                  >
                    {slidePressed ? 'Release Glass Slide' : 'Press Glass Slide (Diascopy)'}
                  </button>
                  <p className="text-[#4B5873] dark:text-[#CBD5E1]">
                    {slidePressed
                      ? diascopyTarget === 'hemangioma'
                        ? '✓ BLANCHES POSITIVE: Intravascular blood empties under pressure.'
                        : '✕ NON-BLANCHING: Extravasated RBCs, melanin, or metallic silver granules remain dark under slide pressure.'
                      : 'Press glass slide over lesion or pair with Dermoscopy (epiluminescence microscopy) for pigment network inspection.'}
                  </p>
                </div>
              </div>
            </div>
          </SandboxShell>

          <SandboxShell
            kind="2D"
            indexNumber={2}
            title={meta.sandbox2dTitles[1]}
            subtitle="ABCDE melanoma checklist, radial/vertical growth & survival"
            pearl="Oral Malignant Melanoma has poor prognosis (5-year survival 15–40%, 10-year ~0%) because mucosal lesions frequently present late or amelanotic (1/3 of cases)."
          >
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {(
                  [
                    ['A', 'Asymmetry'],
                    ['B', 'Border Irregularity'],
                    ['C', 'Color Variation (brown/black/red/white)'],
                    ['D', 'Diameter >6 mm'],
                    ['E', 'Evolving / Elevation / Bleeding'],
                  ] as const
                ).map(([k, lbl]) => (
                  <label key={k} className="min-h-[38px] px-3 py-1.5 rounded-lg border border-[#E6E8EC] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#071330] flex items-center gap-2 font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={abcde[k]}
                      onChange={(e) => setAbcde((p) => ({ ...p, [k]: e.target.checked }))}
                      className="w-4 h-4 accent-[#1B3A8C]"
                    />
                    <span>{lbl}</span>
                  </label>
                ))}
                <label className="min-h-[38px] px-3 py-1.5 rounded-lg border border-[#E6E8EC] dark:border-[#1E3A7A] bg-[#FAF8F3] dark:bg-[#071330] flex items-center gap-2 font-medium cursor-pointer">
                  <input type="checkbox" checked={amelanotic} onChange={(e) => setAmelanotic(e.target.checked)} className="w-4 h-4 accent-[#1B3A8C]" />
                  <span>Amelanotic (~1/3 cases)</span>
                </label>
              </div>
              <div className="rounded-xl p-3 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs leading-relaxed">
                <strong>ABCDE Score: {abcdeCount}/5</strong> —{' '}
                {abcdeCount >= 2 || amelanotic
                  ? '▲ Urgent Biopsy Indicated! Differentiate Radial (in situ) vs Vertical invasive growth (Breslow depth & Clark levels). Wide surgical ablation is primary management.'
                  : 'Low clinical ABCDE count, yet monitor any adult-onset pigmented oral patch closely.'}
              </div>
            </div>
          </SandboxShell>

          <SandboxShell
            kind="2D"
            indexNumber={3}
            title={meta.sandbox2dTitles[2]}
            subtitle="Childhood physiologic vs smoker’s melanosis vs betel-nut OSF"
            pearl="New diffuse oral pigmentation appearing in adulthood (rather than childhood physiologic) warrants evaluation for Addison disease, drugs, smoking, or malignancy."
          >
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['physiologic', 'Physiologic'],
                    ['smoker', 'Smoker’s Melanosis'],
                    ['betel', 'Betel Nut / OSF'],
                    ['drug', 'Drug-Induced'],
                    ['melasma', 'Melasma (Chloasma)'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setDiffuseType(k)}
                    className={`min-h-[38px] px-2.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                      diffuseType === k
                        ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                        : 'bg-[#FAF8F3] dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="rounded-xl p-3.5 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs leading-relaxed">
                {diffuseType === 'physiologic' && 'Symmetric multifocal gingival/buccal melanin present since childhood without systemic illness. Adult onset requires excluding systemic/Addisonian causes.'}
                {diffuseType === 'smoker' && 'Anterior labial gingiva pigmentation from smoke heat/compounds; NOT preneoplastic and gradually fades after cessation. Smokeless tobacco does not produce it.'}
                {diffuseType === 'betel' && 'Betel nut / areca chewing produces Oral Submucous Fibrosis (OSF), a true premalignant stiff mucosal condition with high malignant transformation risk.'}
                {diffuseType === 'drug' && '10–20% of acquired melanosis: antimalarials (chloroquine/quinacrine on hard palate), phenothiazines, OCPs, minocycline, or cytotoxic chemotherapy.'}
                {diffuseType === 'melasma' && 'Hormonal (estrogen + progesterone) + UV melanosis on sun-exposed face; managed with SPF 30 and hydroquinone 4% / tretinoin 0.05% / fluocinolone 0.01%.'}
              </div>
            </div>
          </SandboxShell>

          <SandboxShell
            kind="2D"
            indexNumber={4}
            title={meta.sandbox2dTitles[3]}
            subtitle="Classify hemoglobin/hemosiderin vs eumelanin/pheomelanin vs exogenous"
            pearl="Eumelanin produces brown–black hues, pheomelanin produces red–yellow hues, and degraded extravascular hemoglobin produces hemosiderin bruising tones."
          >
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['eumelanin', 'Eumelanin (Brown-Black)'],
                    ['pheomelanin', 'Pheomelanin (Red-Yellow)'],
                    ['hemoglobin', 'Hemoglobin / Hemosiderin'],
                    ['exogenous', 'Exogenous Metal / Dye'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setPigSource(k)}
                    className={`min-h-[38px] px-2.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                      pigSource === k
                        ? 'bg-[#1B3A8C] text-[#FAF8F3] border-[#C9A24B]'
                        : 'bg-[#FAF8F3] dark:bg-[#071330] border-[#E6E8EC] dark:border-[#1E3A7A]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="rounded-xl p-3.5 bg-[#FAF8F3] dark:bg-[#071330] border border-[#E6E8EC] dark:border-[#1E3A7A] text-xs leading-relaxed">
                {pigSource === 'eumelanin' && 'Endogenous brown-black pigment packaged in melanosomes transferred from melanocytes to surrounding basal keratinocytes (physiologic, macule, nevus, melanoma).'}
                {pigSource === 'pheomelanin' && 'Endogenous red-yellow melanin subtype prominent in fair skin/red hair variants (MC1R freckle polymorphisms).'}
                {pigSource === 'hemoglobin' && 'Endogenous blood-derived pigment: bright red/purple intravascular (hemangioma, blanches) vs dark non-blanching extravascular hematoma/petechiae/hemosiderin.'}
                {pigSource === 'exogenous' && 'Foreign material implanted into submucosa: dental amalgam (radiopaque flecks on X-ray), pencil graphite, charcoal, or heavy-metal line deposits.'}
              </div>
            </div>
          </SandboxShell>
        </>
      }
    />
  );
}
