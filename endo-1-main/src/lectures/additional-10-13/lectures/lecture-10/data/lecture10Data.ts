import type { QuizQuestion } from '../../../types/lecture';

export type IrrigantScenarioId = 'vital' | 'nonvital' | 'naocl' | 'edta' | 'caoh2';

export interface IrrigantScenario {
  id: IrrigantScenarioId;
  label: string;
  moistureChange: string;
  targetSubstrate: string;
  mechanism: string;
  elasticityScore: number;
  flexuralScore: number;
  microhardnessScore: number;
  compressiveNote: string;
}

export const IRRIGANT_SCENARIOS: IrrigantScenario[] = [
  {
    id: 'vital',
    label: 'Vital Dentin (Baseline)',
    moistureChange: '0% free water loss',
    targetSubstrate: 'Intact mineral + collagen cross-links',
    mechanism: 'Normal hydrated organic matrix and peritubular mineral phase.',
    elasticityScore: 100,
    flexuralScore: 100,
    microhardnessScore: 100,
    compressiveNote: 'Baseline compressive & tensile strength.',
  },
  {
    id: 'nonvital',
    label: 'Nonvital Pulp (No Chemicals)',
    moistureChange: '−9% free water (bonded water intact)',
    targetSubstrate: 'Free water only; collagen cross-linkage unchanged',
    mechanism: 'Slight change in Young modulus and proportional limit; NO decrease in compressive or tensile strength.',
    elasticityScore: 95,
    flexuralScore: 96,
    microhardnessScore: 96,
    compressiveNote: 'Physical characteristics undergo only minor changes from vitality loss alone.',
  },
  {
    id: 'naocl',
    label: 'Sodium Hypochlorite (NaOCl)',
    moistureChange: 'Organic substrate altered',
    targetSubstrate: 'Organic collagen & long peptide chains',
    mechanism: 'Proteolytic hydrolysis of long peptide chains (collagen), altering dentin bonding and reducing elasticity and flexural strength.',
    elasticityScore: 68,
    flexuralScore: 64,
    microhardnessScore: 76,
    compressiveNote: 'Degree of alteration depends on concentration and exposure duration.',
  },
  {
    id: 'edta',
    label: 'EDTA Chelator',
    moistureChange: 'Mineral content altered',
    targetSubstrate: 'Calcium ions & noncollagenous proteins',
    mechanism: 'Depletes calcium by complex formation and affects noncollagenous proteins, causing dentin erosion and surface softening.',
    elasticityScore: 74,
    flexuralScore: 72,
    microhardnessScore: 58,
    compressiveNote: 'Significant reduction in microhardness and altered bonding substrate.',
  },
  {
    id: 'caoh2',
    label: 'Calcium Hydroxide Ca(OH)2',
    moistureChange: 'Long-term intracanal exposure',
    targetSubstrate: 'Dentin mineral/organic interface',
    mechanism: 'Prolonged disinfection alters root dentin physical properties, reducing flexural strength and microhardness.',
    elasticityScore: 78,
    flexuralScore: 70,
    microhardnessScore: 72,
    compressiveNote: 'Conserving remaining tooth structure remains the critical clinical priority.',
  },
];

export const PEESO_WORKFLOW_STEPS = [
  {
    id: 'step-xray',
    order: 1,
    title: 'Take Pre-Preparation Radiograph',
    detail: 'Evaluate root condition, root length, curvature, and canal width before removing gutta-percha.',
  },
  {
    id: 'step-access',
    order: 2,
    title: 'Preserve Coronal Structure with Straight Access',
    detail: 'Conserve maximum coronal dentin while creating unimpeded straight-line entry for the Peeso drill.',
  },
  {
    id: 'step-peeso',
    order: 3,
    title: 'Remove Gutta-Percha with Peeso Drill',
    detail: 'Remove gutta-percha with minimum dentin removal, keeping at least 5 mm of apical gutta-percha (or 3/4 root length).',
  },
  {
    id: 'step-fit',
    order: 4,
    title: 'Select Suitable Post Size',
    detail: 'Match post width to the treated canal width without unnecessary extra widening.',
  },
  {
    id: 'step-cement',
    order: 5,
    title: 'Cement Post with Luting Agent',
    detail: 'Lute the post inside the canal using composite luting cement or glass ionomer cement.',
  },
  {
    id: 'step-core',
    order: 6,
    title: 'Build Up Coronal Core',
    detail: 'Reconstruct missing coronal tooth structure with composite or amalgam prior to crown preparation.',
  },
];

export const LECTURE_10_QUIZ: QuizQuestion[] = [
  {
    id: 'l10-q1',
    prompt: 'What primarily accounts for the major alteration in physical behavior of an endodontically treated tooth?',
    options: [
      { id: 'a', text: 'Complete loss of collagen cross-linkage after pulp necrosis' },
      { id: 'b', text: 'Loss of tooth structure from caries, access, and restorative procedures' },
      { id: 'c', text: 'A 9% loss of water bonded directly to hydroxyapatite crystals' },
      { id: 'd', text: 'Immediate drop in compressive strength caused solely by loss of vitality' },
    ],
    correctOptionId: 'b',
    explanation:
      'The 9% moisture loss involves free water (not bonded water) and does not reduce compressive/tensile strength or collagen cross-linking. Major mechanical compromise comes from loss of tooth structure.',
  },
  {
    id: 'l10-q2',
    prompt: 'Which statement accurately describes the clinical role of an intraradicular post?',
    options: [
      { id: 'a', text: 'A rigid metal post reinforces and strengthens the root dentin against fracture' },
      { id: 'b', text: 'Threaded posts produce the lowest stress concentration at the root apex' },
      { id: 'c', text: 'A post retains the core and protects crown margins, but does not strengthen the tooth against fracture' },
      { id: 'd', text: 'The canal should be widened extensively beyond its prepared size to fit the widest possible post' },
    ],
    correctOptionId: 'c',
    explanation:
      'Posts provide retention for the core and help protect crown margins from deformation, but they do not strengthen the root—especially metal posts. Threaded posts increase stress concentration and root fracture risk.',
  },
  {
    id: 'l10-q3',
    prompt: 'What is the minimum sound coronal dentin axial wall height required for an effective ferrule?',
    options: [
      { id: 'a', text: '0.5 to 1.0 mm' },
      { id: 'b', text: '2 to 3 mm completely encircling solid tooth structure' },
      { id: 'c', text: '5 mm extending below the alveolar crest' },
      { id: 'd', text: 'Ferrule height has no effect when a glass fiber post is cemented' },
    ],
    correctOptionId: 'b',
    explanation:
      'Crown walls must encase at least 2 to 3 mm of parallel sound tooth structure above the gingival margin, completely encircling the tooth on solid dentin without invading adjacent tissues.',
  },
  {
    id: 'l10-q4',
    prompt: 'Under cyclic loading, how does a high-modulus rigid post differ from a dentin-like resilient fiber post?',
    options: [
      { id: 'a', text: 'Rigid posts concentrate stress adjacent to the bottom/apex of the post, increasing catastrophic root fracture risk' },
      { id: 'b', text: 'Rigid posts dissipate occlusal forces evenly across coronal and root dentin' },
      { id: 'c', text: 'Overly elastic posts never fail under overload' },
      { id: 'd', text: 'Tapered posts are more retentive than parallel or threaded posts' },
    ],
    correctOptionId: 'a',
    explanation:
      'When post stiffness exceeds dentin, stress concentrates at the post apex, predisposing to vertical/catastrophic root fracture. Fiber posts have an elastic modulus closer to dentin and dissipate stress more favorably.',
  },
];
