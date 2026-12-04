import type { QuizQuestion } from '../../../types/lecture';

export type DiscolorationCategory = 'patient' | 'tooth' | 'drug' | 'dentist';

export interface DiscolorationEntry {
  id: string;
  category: DiscolorationCategory;
  name: string;
  swatchHex: string;
  secondaryHex?: string;
  mechanism: string;
  treatmentNote: string;
  bleachPrognosis: 'Good' | 'Variable / Difficult' | 'Poor (Restorative Indicated)';
}

export const DISCOLORATION_ENTRIES: DiscolorationEntry[] = [
  {
    id: 'pulp-necrosis',
    category: 'patient',
    name: 'Pulp Necrosis',
    swatchHex: '#9E8565',
    mechanism: 'Disintegration by-products penetrate dentinal tubules and discolor surrounding dentin; severity depends on necrosis duration.',
    treatmentNote: 'Intracoronal (walking) bleaching after adequate endodontic obturation.',
    bleachPrognosis: 'Good',
  },
  {
    id: 'hemorrhage',
    category: 'patient',
    name: 'Intrapulpal Hemorrhage',
    swatchHex: '#7B5446',
    mechanism: 'Trauma causes pulpal hemorrhage; erythrocytes lyse into iron sulphides that enter dentinal tubules.',
    treatmentNote: 'Intracoronal bleaching (difficult to bleach; may be reversible).',
    bleachPrognosis: 'Variable / Difficult',
  },
  {
    id: 'hypercalcification',
    category: 'patient',
    name: 'Dentin Hypercalcification',
    swatchHex: '#D8B86A',
    mechanism: 'Trauma triggers rapid dentin deposition decreasing pulp volume, increasing yellow tooth appearance.',
    treatmentNote: 'Start with extracoronal bleaching; if insufficient, RCT + intracoronal bleaching or crown.',
    bleachPrognosis: 'Variable / Difficult',
  },
  {
    id: 'pink-spot',
    category: 'patient',
    name: 'Cervical Root Resorption ("Pink Spot")',
    swatchHex: '#E8DFC8',
    secondaryHex: '#E15B78',
    mechanism: 'Granulation tissue of cervical resorptive defect becomes visible through thin enamel ("pink spot").',
    treatmentNote: 'Remove granulation tissue, etch with trichloroacetic acid, adhesive restoration (or surgical exposure / extraction if severe).',
    bleachPrognosis: 'Poor (Restorative Indicated)',
  },
  {
    id: 'calcific-meta',
    category: 'patient',
    name: 'Calcific Metamorphosis / Dystrophic',
    swatchHex: '#C8A352',
    mechanism: 'Trauma destroys odontoblasts; adult stem cells deposit rapid reparative dentin obliterating pulp -> yellow-brown translucency change.',
    treatmentNote: 'Bleaching is NOT expected to render positive results (translucency issue); veneers or full crowns in severe cases.',
    bleachPrognosis: 'Poor (Restorative Indicated)',
  },
  {
    id: 'hypoplasia',
    category: 'tooth',
    name: 'Enamel Hypocalcification / Hypoplasia',
    swatchHex: '#EDE6D4',
    secondaryHex: '#B87A4B',
    mechanism: 'Hypocalcification: intact surface with white-to-brown facial areas. Hypoplasia: porous defective surface (hereditary AI, infection, trauma).',
    treatmentNote: 'Note: bleaching teeth with white/brown spots increases existing contrast. Hypoplasia needs conservative restoration after bleaching.',
    bleachPrognosis: 'Variable / Difficult',
  },
  {
    id: 'erythroblastosis',
    category: 'tooth',
    name: 'Erythroblastosis Fetalis & Sickle Cell',
    swatchHex: '#7A8C7D',
    secondaryHex: '#5B6C82',
    mechanism: 'Rh incompatibility releases hemosiderin pigment into dentin (green, brown, or blue stain); sickle cell anemia is similar but more severe.',
    treatmentNote: 'Deep intrinsic pigment; often requires advanced esthetic management.',
    bleachPrognosis: 'Variable / Difficult',
  },
  {
    id: 'di-ai',
    category: 'tooth',
    name: 'Amelogenesis & Dentinogenesis Imperfecta',
    swatchHex: '#8C7A68',
    mechanism: 'Hereditary enamel/dentin defects: AI causes yellow-brown; DI causes brown, yellow, or gray discoloration.',
    treatmentNote: 'DI should be treated by restorative procedures such as composite buildup or crowns.',
    bleachPrognosis: 'Poor (Restorative Indicated)',
  },
  {
    id: 'tetracycline',
    category: 'drug',
    name: 'Tetracycline Staining',
    swatchHex: '#847E72',
    secondaryHex: '#C7B88A',
    mechanism: 'Binds to calcium and incorporates into hydroxyapatite crystals of enamel/dentin during tooth formation; light yellow to dark gray-brown by dose/duration/age.',
    treatmentNote: 'Extracoronal bleaching or intracoronal bleaching after intentional root canal therapy.',
    bleachPrognosis: 'Variable / Difficult',
  },
  {
    id: 'fluorosis',
    category: 'drug',
    name: 'Endemic Fluorosis',
    swatchHex: '#F3F4F6',
    secondaryHex: '#9C6B3B',
    mechanism: 'Large fluoride intake during tooth formation defects enamel matrix -> chalky white spots to brown discoloration.',
    treatmentNote: 'Extracoronal bleaching paired with restorative therapy of the porous surface.',
    bleachPrognosis: 'Variable / Difficult',
  },
  {
    id: 'chx',
    category: 'drug',
    name: 'Chlorhexidine Surface Stain',
    swatchHex: '#A67C42',
    mechanism: 'Extrinsic yellowish-to-brown surface stain after prolonged chlorhexidine mouthwash use.',
    treatmentNote: 'Surface prophylaxis / extrinsic stain removal.',
    bleachPrognosis: 'Good',
  },
  {
    id: 'pulp-remnants',
    category: 'dentist',
    name: 'Pulp Remnants / Medicaments / Sealer',
    swatchHex: '#7C624A',
    mechanism: 'Pulp tissue left in pulp horns decomposes; phenolic/iodoform medicaments or sealer/gutta-percha left in pulp chamber stain dentin.',
    treatmentNote: 'Preventable by thorough chamber cleaning below CEJ; treat with intracoronal walking bleach.',
    bleachPrognosis: 'Good',
  },
  {
    id: 'restorative-stain',
    category: 'dentist',
    name: 'Amalgam / Metal Pins / Composite Leakage',
    swatchHex: '#636B74',
    mechanism: 'Silver alloy tarnish (difficult to treat), metal pins/posts showing through composite, or microleakage around composite margins.',
    treatmentNote: 'Replace leaking composite restoration or remove stained amalgam/metal hardware.',
    bleachPrognosis: 'Poor (Restorative Indicated)',
  },
];

export const LECTURE_13_QUIZ: QuizQuestion[] = [
  {
    id: 'l13-q1',
    prompt: 'In the intracoronal walking bleach technique, what barrier is placed on the coronal root canal orifice before applying sodium perborate?',
    options: [
      { id: 'a', text: 'A 2 mm thickness of glass ionomer cement (GIC) to protect dentinal tubules' },
      { id: 'b', text: '35% hydrogen peroxide heated with a hot stick' },
      { id: 'c', text: 'A dry cotton pellet soaked in phenol' },
      { id: 'd', text: 'No barrier is needed if gutta-percha is flush with the incisal edge' },
    ],
    correctOptionId: 'a',
    explanation:
      'A 2 mm glass ionomer cement barrier is placed on the coronal orifice to protect dentinal tubules from penetration of the bleaching agent and reduce external cervical resorption risk.',
  },
  {
    id: 'l13-q2',
    prompt: 'Why is bleaching NOT expected to produce positive esthetic results in teeth with calcific metamorphosis or dystrophic calcification?',
    options: [
      { id: 'a', text: 'Hydroxyapatite crystals explode when exposed to carbamide peroxide' },
      { id: 'b', text: 'The underlying color change is primarily related to translucency (rapid reparative dentin obliteration), not actual organic chromophores' },
      { id: 'c', text: 'Sodium perborate only reacts with inorganic calcium' },
      { id: 'd', text: 'Calcific metamorphosis only occurs in posterior molars' },
    ],
    correctOptionId: 'b',
    explanation:
      'Bleaching agents act by redox degradation of organic chromophores; inorganic molecules do not react. Calcific metamorphosis changes tooth translucency via reparative dentin obliteration, so veneers or crowns are often indicated.',
  },
  {
    id: 'l13-q3',
    prompt: 'How long should adhesive placement of fixed orthodontic brackets be delayed after tooth bleaching, and why?',
    options: [
      { id: 'a', text: '24 hours, to allow saliva pH to normalize' },
      { id: 'b', text: '2 to 3 weeks, because oxygen released from peroxide interferes with composite resin bond strength' },
      { id: 'c', text: '6 months, until all enamel prisms regrow' },
      { id: 'd', text: 'No delay is needed if 10% carbamide peroxide is used' },
    ],
    correctOptionId: 'b',
    explanation:
      'No bleaching procedures should take place 2 to 3 weeks prior to adhesive bracket placement because residual oxygen released from peroxide compounds interferes with composite resin bonding strength.',
  },
  {
    id: 'l13-q4',
    prompt: 'Which serious adverse effect is specifically associated with using hydrogen peroxide concentrations greater than 30% during intracoronal bleaching?',
    options: [
      { id: 'a', text: 'External cervical resorption' },
      { id: 'b', text: 'Tetracycline banding' },
      { id: 'c', text: 'Enamel fluorosis' },
      { id: 'd', text: 'Palatogingival groove formation' },
    ],
    correctOptionId: 'a',
    explanation:
      'When using H2O2 at concentrations greater than 30% (especially with heat and without an adequate cervical barrier), external cervical resorption may occur.',
  },
];
