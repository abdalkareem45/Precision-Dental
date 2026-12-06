import { useState } from 'react';
import { SandboxFrame, SegmentedBar } from './components/SandboxPrimitives';

interface Props {
  onInteract: (sandboxId: string) => void;
}

export function Lec06Sandboxes({ onInteract }: Props) {
  const [tongueSite, setTongueSite] = useState<'lateral-ohl' | 'dorsal-geo' | 'dorsal-hairy' | 'cancer'>('lateral-ohl');
  const [fomLayer, setFomLayer] = useState<'caruncle' | 'suprahyoid' | 'ranula'>('caruncle');
  const [neuroDisorder, setNeuroDisorder] = useState<'parkinson' | 'huntington' | 'myasthenia' | 'bell'>('myasthenia');
  const [systemicCue, setSystemicCue] = useState<'steroid-candida' | 'hematinic' | 'macroglossia'>('steroid-candida');

  const neuroTable = {
    parkinson: {
      mechanism: 'Substantia nigra dopamine deficiency',
      signs: 'Resting pill-rolling tremor, bradykinesia, drooling/sialorrhea OR drug-induced xerostomia; difficult oral hygiene.',
    },
    huntington: {
      mechanism: 'Autosomal dominant Chromosome 4 CAG repeat (onset age 30–40)',
      signs: 'Choreiform involuntary orofacial & tongue movements compromising dental treatment stability & prostheses.',
    },
    myasthenia: {
      mechanism: 'Autoimmune anti-AChR at neuromuscular junction (thymoma association)',
      signs: 'Fatigable ptosis, diplopia, dysphagia, "droopy head", jaw fatigue during chewing; avoid respiratory-depressant sedatives.',
    },
    bell: {
      mechanism: 'Acute unilateral CN VII (facial nerve) lower motor neuron palsy',
      signs: 'Facial droop, inability to close eye/wrinkle forehead, cheek food pooling, variable anterior 2/3 taste alteration.',
    },
  }[neuroDisorder];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* 1. Dorsal, Lateral & Ventral Tongue Lesion Atlas */}
      <SandboxFrame
        indexLabel="1 of 4"
        title="Dorsal, Lateral & Ventral Tongue Lesion Atlas"
        objectiveHint="Switch sites to compare EBV Oral Hairy Leukoplakia histopath vs geographic/black hairy tongue vs oral cancer risk"
        onReset={() => setTongueSite('lateral-ohl')}
      >
        <SegmentedBar
          options={[
            { id: 'lateral-ohl', label: 'Lateral (OHL)' },
            { id: 'dorsal-geo', label: 'Dorsal (Geographic)' },
            { id: 'dorsal-hairy', label: 'Black Hairy' },
            { id: 'cancer', label: 'Cancer High-Risk' },
          ]}
          value={tongueSite}
          onChange={(id) => {
            setTongueSite(id as typeof tongueSite);
            onInteract('lec6-2d-1');
          }}
        />
        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B] text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
          {tongueSite === 'lateral-ohl' && 'Lateral Border OHL: EBV-driven in HIV; hyperkeratosis, Cowdry A inclusions, balloon cells with chromatin margination/nuclear beading, koilocytosis, Candida, zero inflammatory infiltrate.'}
          {tongueSite === 'dorsal-geo' && 'Benign Migratory Glossitis (Geographic Tongue): Circinate red depapillated patches bordered by shifting white rims.'}
          {tongueSite === 'dorsal-hairy' && 'Black Hairy Tongue: Elongated filiform papillae trapping chromogenic bacteria/food/tobacco; treat cause & gentle tongue scraping.'}
          {tongueSite === 'cancer' && 'Oral Cancer Predilection: Lateral border & ventral tongue / floor of mouth represent the highest-risk intraoral SCC sites.'}
        </div>
      </SandboxFrame>

      {/* 2. Floor of Mouth Bimanual Suprahyoid Palpation */}
      <SandboxFrame
        indexLabel="2 of 4"
        title="Floor of Mouth Bimanual Suprahyoid Palpation"
        objectiveHint="Explore bimanual index-intraoral / extraoral palpation of ducts, folds, and suprahyoid musculature"
        onReset={() => setFomLayer('caruncle')}
      >
        <SegmentedBar
          options={[
            { id: 'caruncle', label: 'Caruncle & Folds' },
            { id: 'suprahyoid', label: 'Suprahyoid Muscles' },
            { id: 'ranula', label: 'Ranula / Sialolith' },
          ]}
          value={fomLayer}
          onChange={(id) => {
            setFomLayer(id as typeof fomLayer);
            onInteract('lec6-2d-2');
          }}
        />
        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B] text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
          {fomLayer === 'caruncle' && 'Sublingual caruncle houses Wharton’s duct orifices bilateral to the lingual frenum; sublingual folds contain multiple small sublingual gland ducts.'}
          {fomLayer === 'suprahyoid' && 'Non-dominant index intraorally + dominant hand submentally palpate mylohyoid, geniohyoid, and digastric muscles plus deep nodes.'}
          {fomLayer === 'ranula' && 'Mucocele/ranula (bluish sublingual swelling) vs firm mobile sialolith in Wharton’s duct vs Ventral Glands of Blandin-Nuhn mucocele.'}
        </div>
      </SandboxFrame>

      {/* 3. Neuromuscular Disorders Table 1 */}
      <SandboxFrame
        indexLabel="3 of 4"
        title="Systemic Neuromuscular Disorders Matrix (Table 1)"
        objectiveHint="Select a neurological condition to inspect oral manifestations and dental management constraints"
        onReset={() => setNeuroDisorder('myasthenia')}
      >
        <SegmentedBar
          options={[
            { id: 'myasthenia', label: 'Myasthenia Gravis' },
            { id: 'huntington', label: 'Huntington Chorea' },
            { id: 'parkinson', label: 'Parkinson Disease' },
            { id: 'bell', label: 'Bell’s Palsy (CN VII)' },
          ]}
          value={neuroDisorder}
          onChange={(id) => {
            setNeuroDisorder(id as typeof neuroDisorder);
            onInteract('lec6-2d-3');
          }}
        />
        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B] text-xs space-y-1.5">
          <div className="font-bold text-[#1B3A8C] dark:text-[#C9A24B]">{neuroTable.mechanism}</div>
          <p className="text-[#0B1F4D] dark:text-[#FAF8F3]">{neuroTable.signs}</p>
        </div>
      </SandboxFrame>

      {/* 4. Systemic Macroglossia & Glossitis Matcher */}
      <SandboxFrame
        indexLabel="4 of 4"
        title="Systemic Glossitis & Macroglossia Etiology Matcher"
        objectiveHint="Match tongue changes to systemic endocrine, nutritional, and pharmacologic causes"
        onReset={() => setSystemicCue('steroid-candida')}
      >
        <SegmentedBar
          options={[
            { id: 'steroid-candida', label: 'Inhaled Steroid Glossitis' },
            { id: 'hematinic', label: 'Fe / B12 / Folate' },
            { id: 'macroglossia', label: 'True Macroglossia' },
          ]}
          value={systemicCue}
          onChange={(id) => {
            setSystemicCue(id as typeof systemicCue);
            onInteract('lec6-2d-4');
          }}
        />
        <div className="rounded-xl bg-[#FAF8F3] dark:bg-[#13254D] p-3.5 border border-[#E6E8EC] dark:border-[#243B6B] text-xs text-[#0B1F4D] dark:text-[#FAF8F3]">
          {systemicCue === 'steroid-candida' && 'Inhaled corticosteroids trigger chronic atrophic candidiasis on dorsal tongue (and palate); rinse mouth after inhaler puffs.'}
          {systemicCue === 'hematinic' && 'Iron, vitamin B12, or folate deficiency yields smooth, depapillated, beefy-red painful glossitis (also consider menopausal glossitis).'}
          {systemicCue === 'macroglossia' && 'Acromegaly, hypothyroidism, amyloidosis, Beckwith-Wiedemann, hemangioma/lymphangioma, angioedema, and antiretrovirals displace sublingual glands.'}
        </div>
      </SandboxFrame>
    </div>
  );
}
