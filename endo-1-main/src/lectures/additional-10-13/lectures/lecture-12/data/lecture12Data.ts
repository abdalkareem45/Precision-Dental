import type { QuizQuestion } from '../../../types/lecture';

export interface RouteOfEntry {
  id: string;
  title: string;
  mechanism: string;
  svgX: number;
  svgY: number;
  targetX: number;
  targetY: number;
}

export const ROUTES_OF_ENTRY: RouteOfEntry[] = [
  {
    id: 'caries',
    title: '1. Carious Cavity',
    mechanism: 'Nonmotile bacteria invade dentin by repeated cell division or are forced into tubules by mastication hydrostatic pressure.',
    svgX: 165,
    svgY: 42,
    targetX: 165,
    targetY: 98,
  },
  {
    id: 'tubules',
    title: '2. Dentinal Tubules',
    mechanism: 'Contamination during cavity preparation, exposed root surface, or surfaces with erosion, abrasion, and attrition.',
    svgX: 98,
    svgY: 95,
    targetX: 145,
    targetY: 110,
  },
  {
    id: 'perio',
    title: '3. Periodontal Pocket',
    mechanism: 'Periodontal bacteria invade the root canal system via the apical foramen, lateral canals, and exposed dentinal tubules in advanced periodontitis.',
    svgX: 222,
    svgY: 168,
    targetX: 175,
    targetY: 175,
  },
  {
    id: 'anachoresis',
    title: '4. Blood Stream (Anachoresis)',
    mechanism: 'Following pulp trauma or inflammation, bacteria circulating in blood may be attracted to the inflamed pulp causing pulpitis.',
    svgX: 165,
    svgY: 252,
    targetX: 165,
    targetY: 218,
  },
  {
    id: 'restoration',
    title: '5. Faulty Tooth Restoration',
    mechanism: 'Marginal leakage around defective restorations allows salivary components and oral microbiota to penetrate coronally.',
    svgX: 215,
    svgY: 56,
    targetX: 178,
    targetY: 98,
  },
  {
    id: 'adjacent',
    title: '6. Adjacent Periapical Extension',
    mechanism: 'Direct extension of a periapical infection from an adjacent infected tooth.',
    svgX: 52,
    svgY: 222,
    targetX: 152,
    targetY: 222,
  },
];

export const HOST_DEFENSE_FACTORS = [
  { id: 'h1', name: '1. Platelet Factors', role: 'Early vascular hemostasis and inflammatory mediator release.' },
  { id: 'h2', name: '2. Serum Antibodies (IgG, IgM)', role: 'Opsonization and humoral neutralization of invading antigens.' },
  { id: 'h3', name: '3. Leukocytic Lysozymes', role: 'Hydrolyze peptidoglycan in the cell wall of Gram-positive bacteria.' },
  { id: 'h4', name: '4. Macrophage Factors', role: 'Phagocytosis and pro-inflammatory cytokine signaling.' },
  { id: 'h5', name: '5. Lymphocytic Factors', role: 'Lymphotoxin and macrophage activating factor (MAF).' },
  { id: 'h6', name: '6. Salivary Factors', role: 'Salivary lysozyme and secretory IgA inhibiting coronal colonization.' },
];

export interface MedicamentInfo {
  id: string;
  name: string;
  duration: string;
  toxicity: string;
  mechanism: string;
}

export const INTRACANAL_MEDICAMENTS: MedicamentInfo[] = [
  {
    id: 'phenol',
    name: 'Phenol',
    duration: 'Short-term',
    toxicity: 'Moderate–High cytotoxicity',
    mechanism: 'Effective classic root canal antiseptic against vegetative microbes.',
  },
  {
    id: 'camph-phenol',
    name: 'Camphorated Phenol',
    duration: 'Short-term',
    toxicity: 'Less toxic than pure phenol',
    mechanism: 'Phenol liquefied in camphor, moderating tissue irritation among phenolic compounds.',
  },
  {
    id: 'cmcp',
    name: 'Camphorated Monochlorophenol (CMCP)',
    duration: 'Does NOT last > 3 days',
    toxicity: 'More toxic than phenol, less irritating than tricresol formalin',
    mechanism: 'More active antiseptic than phenol, but loses antibacterial activity within 3 days.',
  },
  {
    id: 'tricresol',
    name: 'Tricresol Formalin',
    duration: 'Lasts up to 7 days',
    toxicity: 'High tissue irritation',
    mechanism: 'Mixture of three isomers delivering powerful antibacterial action for up to 7 days.',
  },
  {
    id: 'caoh2',
    name: 'Calcium Hydroxide Ca(OH)2',
    duration: 'Disinfects for > 1 week',
    toxicity: 'Biocompatible',
    mechanism: 'In an aqueous environment, releases highly oxidant hydroxyl ions (OH⁻) free radicals that react with microbial biomolecules.',
  },
];

export interface GenusItem {
  id: string;
  name: string;
  group: 'gram-neg' | 'gram-pos' | 'other';
  note: string;
}

export const MICROBE_GENERA: GenusItem[] = [
  { id: 'g1', name: 'Fusobacterium', group: 'gram-neg', note: 'Prevalent Gram-negative anaerobe in primary infections.' },
  { id: 'g2', name: 'Porphyromonas', group: 'gram-neg', note: 'Black-pigmented Gram-negative strict anaerobe.' },
  { id: 'g3', name: 'Prevotella', group: 'gram-neg', note: 'Gram-negative rod utilizing tissue proteins/glycoproteins.' },
  { id: 'g4', name: 'Treponema', group: 'gram-neg', note: 'Gram-negative spirochete associated with primary root canal infections.' },
  { id: 'g5', name: 'Parvimonas', group: 'gram-pos', note: 'Gram-positive anaerobic coccus prevalent in primary infections.' },
  { id: 'g6', name: 'Actinomyces', group: 'gram-pos', note: 'Gram-positive filamentous bacterium.' },
  { id: 'g7', name: 'Streptococcus', group: 'gram-pos', note: 'Gram-positive cocci; alpha-hemolytic streptococci enter bloodstream during bacteremia.' },
  { id: 'g8', name: 'Candida species', group: 'other', note: 'Eukaryotic fungi more frequently detected in canals with post-treatment disease.' },
  { id: 'g9', name: 'HIV / Herpesviruses', group: 'other', note: 'Viruses require living cell machinery—detected ONLY in vital pulps, never necrotic canals.' },
];

export const LECTURE_12_QUIZ: QuizQuestion[] = [
  {
    id: 'l12-q1',
    prompt: 'Why are viruses detected in root canals ONLY in teeth with vital pulps and NOT in necrotic canals?',
    options: [
      { id: 'a', text: 'Viruses are destroyed immediately by facultative streptococci' },
      { id: 'b', text: 'Viruses have no metabolism of their own and must infect living host cells to replicate' },
      { id: 'c', text: 'Viruses cannot pass through enamel or dentinal tubules' },
      { id: 'd', text: 'Viruses only survive in the presence of calcium hydroxide' },
    ],
    correctOptionId: 'b',
    explanation:
      'Viruses are inanimate particles with DNA/RNA and a protein coat; they require living host cell machinery to replicate and therefore cannot prosper in a necrotic root canal.',
  },
  {
    id: 'l12-q2',
    prompt: 'How much higher is the antibiotic concentration required to kill bacteria inside a biofilm compared with the same species in a planktonic state?',
    options: [
      { id: 'a', text: '2 to 5 times higher' },
      { id: 'b', text: '10 to 20 times higher' },
      { id: 'c', text: '100 to 1000 times higher' },
      { id: 'd', text: 'Equal concentration is effective' },
    ],
    correctOptionId: 'c',
    explanation:
      'Biofilm bacteria require roughly 100 to 1000 times higher antibiotic concentrations due to restricted penetration by the EPS matrix (~85% volume), starved stationary-phase cells, and persister subpopulations.',
  },
  {
    id: 'l12-q3',
    prompt: 'What is a clinical "flare-up" (cellulitis) during endodontic access opening primarily triggered by?',
    options: [
      { id: 'a', text: 'Environmental change in oxygen level enhancing facultative bacteria (or apical extrusion during instrumentation/obturation)' },
      { id: 'b', text: 'Rapid replication of archaea inside necrotic dentin' },
      { id: 'c', text: 'Complete elimination of Gram-negative rods' },
      { id: 'd', text: 'Salivary IgA entering the pulp chamber' },
    ],
    correctOptionId: 'a',
    explanation:
      'Access opening changes oxygen tension inside the canal, enhancing facultative bacteria; apical extrusion of debris or obturation material during instrumentation/obturation also triggers acute flare-up cellulitis.',
  },
  {
    id: 'l12-q4',
    prompt: 'Which antibiotic is recommended for a serious/spreading endodontic infection in a patient with a penicillin allergy?',
    options: [
      { id: 'a', text: 'Amoxicillin + clavulanic acid' },
      { id: 'b', text: 'Erythromycin' },
      { id: 'c', text: 'Topical phenol' },
      { id: 'd', text: 'Antibiotics are used routinely even when drainage relieves swelling' },
    ],
    correctOptionId: 'b',
    explanation:
      'Penicillins are first-line (and amoxicillin + clavulanate or metronidazole in serious/resistant cases), while erythromycin is used in cases of penicillin allergy. Antibiotics are reserved for spreading alveolar bone infection with swelling not relieved by drainage.',
  },
];
