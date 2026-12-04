import type { QuizQuestion } from '../../../types/lecture';

export type EndoPerioClassId =
  | 'primary-endo'
  | 'primary-endo-sec-perio'
  | 'primary-perio'
  | 'primary-perio-sec-endo'
  | 'true-combined';

export interface EndoPerioClassInfo {
  id: EndoPerioClassId;
  shortLabel: string;
  title: string;
  pulpStatus: string;
  pocketProfile: string;
  radiograph: string;
  treatment: string;
  prognosis: string;
}

export const ENDO_PERIO_CLASSES: Record<EndoPerioClassId, EndoPerioClassInfo> = {
  'primary-endo': {
    id: 'primary-endo',
    shortLabel: '1° Endo',
    title: '1. Primary Endodontic Lesion',
    pulpStatus: 'Necrotic pulp (or abnormal response in multirooted tooth)',
    pocketProfile: 'Narrow sinus tract along PDL or furcation; traceable with GP cone/probe to apex.',
    radiograph: 'Apical, lateral, or bifurcation radiolucency simulating Grade III furcation.',
    treatment: 'Nonsurgical root canal treatment (RCT) alone—no periodontal treatment needed.',
    prognosis: 'Complete resolution anticipated after RCT.',
  },
  'primary-endo-sec-perio': {
    id: 'primary-endo-sec-perio',
    shortLabel: '1° Endo → 2° Perio',
    title: '2. Primary Endodontic with Secondary Periodontal Involvement',
    pulpStatus: 'Necrotic root canal + plaque biofilm/calculus in draining pocket',
    pocketProfile: 'Initially narrow tract becomes colonized by plaque/calculus with apical attachment migration.',
    radiograph: 'Generalized periodontal bone loss with angular defects at the initial endo site.',
    treatment: 'Both endodontic AND periodontal therapy required.',
    prognosis: 'RCT heals only the endo portion; overall outcome depends on periodontal severity & therapy.',
  },
  'primary-perio': {
    id: 'primary-perio',
    shortLabel: '1° Perio',
    title: '3. Primary Periodontal Lesion',
    pulpStatus: 'Vital pulp (responds positively to pulp testing)',
    pocketProfile: 'Broad-based pocket formation with plaque biofilm, calculus, and tooth mobility.',
    radiograph: 'Widespread/generalized bone loss wider coronally along lateral roots & furcation.',
    treatment: 'Periodontal therapy exclusively (plus occlusal adjustment if trauma present).',
    prognosis: 'Depends exclusively on extent of periodontitis, periodontal therapy, and patient maintenance.',
  },
  'primary-perio-sec-endo': {
    id: 'primary-perio-sec-endo',
    shortLabel: '1° Perio → 2° Endo',
    title: '4. Primary Periodontal with Secondary Endodontic Involvement',
    pulpStatus: 'Pulp becomes necrotic/inflamed once deep pocket exposes lateral canals or dentinal tubules',
    pocketProfile: 'Deep pocketing + extensive periodontal history; accentuated pulpal pain on involvement.',
    radiograph: 'Indistinguishable radiographically from primary endo with secondary perio (differs by temporal sequence).',
    treatment: 'Both endodontic therapy AND continuing periodontal treatment.',
    prognosis: 'Depends on continuing periodontal treatment subsequent to endodontic therapy.',
  },
  'true-combined': {
    id: 'true-combined',
    shortLabel: 'True Combined',
    title: '5. True Combined Lesion',
    pulpStatus: 'Necrotic pulp or failing RCT + concurrent plaque, calculus, and periodontitis',
    pocketProfile: 'Independent pulpal and periodontal lesions coalesce into one clinically indistinguishable defect.',
    radiograph: 'Coalesced apical and coronal-to-apical bone destruction.',
    treatment: 'Combined endodontic and periodontal management.',
    prognosis: 'In multirooted teeth, depends largely on the extent of periodontal destruction.',
  },
};

export interface DiffDiagRow {
  id: string;
  section: 'Clinical' | 'Radiographic' | 'Histopathology' | 'Treatment';
  feature: string;
  pulpal: string;
  periodontal: string;
}

export const DIFFERENTIAL_MATRIX_ROWS: DiffDiagRow[] = [
  { id: 'etiology', section: 'Clinical', feature: 'Etiology', pulpal: 'Pulp infection', periodontal: 'Periodontal infection' },
  { id: 'vitality', section: 'Clinical', feature: 'Vitality', pulpal: 'Nonvital', periodontal: 'Vital' },
  { id: 'restorative', section: 'Clinical', feature: 'Restorative', pulpal: 'Deep or extensive', periodontal: 'Not related' },
  { id: 'plaque', section: 'Clinical', feature: 'Plaque / calculus', pulpal: 'Not related', periodontal: 'Primary cause' },
  { id: 'inflammation', section: 'Clinical', feature: 'Inflammation', pulpal: 'Usually Acute', periodontal: 'Chronic' },
  { id: 'pockets', section: 'Clinical', feature: 'Pockets', pulpal: 'Single, narrow', periodontal: 'Multiple, wide coronally' },
  { id: 'pattern', section: 'Radiographic', feature: 'Pattern', pulpal: 'Localized', periodontal: 'Generalized' },
  { id: 'boneloss', section: 'Radiographic', feature: 'Bone loss', pulpal: 'Wider apically', periodontal: 'Wider coronally' },
  { id: 'periapical', section: 'Radiographic', feature: 'Periapical', pulpal: 'Radiolucent', periodontal: 'Not often related' },
  { id: 'vertical', section: 'Radiographic', feature: 'Vertical bone loss', pulpal: 'No', periodontal: 'Yes' },
  { id: 'je', section: 'Histopathology', feature: 'Junctional epithelium', pulpal: 'No apical migration', periodontal: 'Apical migration' },
  { id: 'gingiva', section: 'Histopathology', feature: 'Gingival tissue', pulpal: 'Normal', periodontal: 'Some recession' },
  { id: 'tx', section: 'Treatment', feature: 'Treatment', pulpal: 'Root canal treatment', periodontal: 'Periodontal treatment' },
];

export const LECTURE_11_QUIZ: QuizQuestion[] = [
  {
    id: 'l11-q1',
    prompt: 'Which anatomical structure serves as the MOST direct route of communication between the pulp and the periodontium?',
    options: [
      { id: 'a', text: 'Dentinal tubules' },
      { id: 'b', text: 'The apical foramen' },
      { id: 'c', text: 'Palatogingival grooves' },
      { id: 'd', text: 'Vasculolymphatic drainage alone' },
    ],
    correctOptionId: 'b',
    explanation:
      'While lateral canals, dentinal tubules, palatogingival grooves, neural, and vasculolymphatic pathways exist, the apical foramen is the most direct route of communication from the pulp to the periodontium.',
  },
  {
    id: 'l11-q2',
    prompt: 'A mandibular first molar has a nonvital pulp and a narrow sinus tract in the furcation traceable with a gutta-percha cone to the apex, with normal probing everywhere else and minimal plaque. What is the required treatment?',
    options: [
      { id: 'a', text: 'Periodontal flap surgery and bone grafting without endodontics' },
      { id: 'b', text: 'Nonsurgical root canal treatment alone' },
      { id: 'c', text: 'Immediate extraction due to Grade III furcation defect' },
      { id: 'd', text: 'Hemisection prior to root canal therapy' },
    ],
    correctOptionId: 'b',
    explanation:
      'This is a Primary Endodontic Lesion draining through the PDL into the furcation. Because the source is strictly endodontic, complete resolution is anticipated after nonsurgical RCT without periodontal treatment.',
  },
  {
    id: 'l11-q3',
    prompt: 'Which root perforation location carries the WORST periodontal prognosis due to rapid apical migration of the gingival epithelium?',
    options: [
      { id: 'a', text: 'Apical third of the root' },
      { id: 'b', text: 'Middle third of the root' },
      { id: 'c', text: 'Coronal third of the root or furcation region close to the gingival sulcus' },
      { id: 'd', text: 'Location has no impact on healing' },
    ],
    correctOptionId: 'c',
    explanation:
      'Perforations in the middle or apical third have the greatest chance of healing. The closer the perforation is to the gingival sulcus (coronal third or furcation), the greater the risk of epithelial downgrowth and periodontal pocket formation.',
  },
  {
    id: 'l11-q4',
    prompt: 'What must be completed BEFORE performing hemisection or root resection on a multirooted tooth?',
    options: [
      { id: 'a', text: 'A complete root canal treatment' },
      { id: 'b', text: 'Placement of a full ceramic crown across all roots first' },
      { id: 'c', text: 'Leaving the canals open for drainage for 6 months' },
      { id: 'd', text: 'Extraction of the opposing tooth' },
    ],
    correctOptionId: 'a',
    explanation:
      'Before starting hemisection (e.g., mandibular molar half-tooth/root removal) or root resection (maxillary molar root removal preserving the crown), complete root canal treatment must be performed.',
  },
];
