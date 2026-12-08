import type { LectureMeta, QuizQuestion } from '../types/lecture';

export const LECTURE_3_META: LectureMeta = {
  id: 'lecture-3',
  number: 3,
  shortLabel: 'Lecture 3',
  title: 'Evaluation & Selection of Abutment Teeth',
  subtitle:
    'Diagnostic evaluation aids, tooth shape/length/health/axial factors, root configuration, crown-to-root ratio, and Ante’s Law.',
  lecturer: 'Dr. Lamis A. Al-Taee',
  objectives: [
    'Apply the five evaluation aids (clinical exam, vitality test, radiographs, diagnostic casts, periodontal probe) and verify abutment requirements.',
    'Assess tooth-related abutment factors: crown form (peg, bulbous, tapered, conical), crown length, caries/mutilation, pulpal health, and axial relationship.',
    'Evaluate root configuration (cross-section, developmental depressions, apical curvature, separated vs. conjoined roots) and crown-to-root ratios (2:3 optimum, 1:1 minimum acceptable).',
    'Calculate abutment-to-pontic periodontal ligament surface area ratios using Ante’s Law and Jepsen (1963) root surface area values.',
  ],
  sandboxSummary: '2 Interactive 3D Labs · 4 Interactive 2D Labs · Concept Check',
};

export interface ToothSurfaceAreaSpec {
  id: string;
  name: string;
  shortName: string;
  areaMm2: number;
  ratioToSmallest: number;
  rank: number;
}

export const MAXILLARY_JEPSEN_DATA: ToothSurfaceAreaSpec[] = [
  { id: 'mx-1', name: 'Central Incisor', shortName: '1', areaMm2: 204, ratioToSmallest: 1.1, rank: 6 },
  { id: 'mx-2', name: 'Lateral Incisor', shortName: '2', areaMm2: 179, ratioToSmallest: 1.0, rank: 7 },
  { id: 'mx-3', name: 'Canine', shortName: '3', areaMm2: 273, ratioToSmallest: 1.5, rank: 3 },
  { id: 'mx-4', name: 'First Premolar', shortName: '4', areaMm2: 234, ratioToSmallest: 1.3, rank: 4 },
  { id: 'mx-5', name: 'Second Premolar', shortName: '5', areaMm2: 220, ratioToSmallest: 1.2, rank: 5 },
  { id: 'mx-6', name: 'First Molar', shortName: '6', areaMm2: 433, ratioToSmallest: 2.4, rank: 1 },
  { id: 'mx-7', name: 'Second Molar', shortName: '7', areaMm2: 431, ratioToSmallest: 2.4, rank: 2 },
];

export const MANDIBULAR_JEPSEN_DATA: ToothSurfaceAreaSpec[] = [
  { id: 'md-1', name: 'Central Incisor', shortName: '1', areaMm2: 154, ratioToSmallest: 1.0, rank: 7 },
  { id: 'md-2', name: 'Lateral Incisor', shortName: '2', areaMm2: 168, ratioToSmallest: 1.1, rank: 6 },
  { id: 'md-3', name: 'Canine', shortName: '3', areaMm2: 268, ratioToSmallest: 1.7, rank: 3 },
  { id: 'md-4', name: 'First Premolar', shortName: '4', areaMm2: 180, ratioToSmallest: 1.2, rank: 5 },
  { id: 'md-5', name: 'Second Premolar', shortName: '5', areaMm2: 207, ratioToSmallest: 1.3, rank: 4 },
  { id: 'md-6', name: 'First Molar', shortName: '6', areaMm2: 431, ratioToSmallest: 2.8, rank: 1 },
  { id: 'md-7', name: 'Second Molar', shortName: '7', areaMm2: 426, ratioToSmallest: 2.8, rank: 2 },
];

export const LECTURE_3_QUIZ: QuizQuestion[] = [
  {
    id: 'l3-q1',
    prompt: 'What is the OPTIMUM crown-to-root ratio for a tooth to be used as an FPD abutment, and what is the MINIMUM acceptable ratio?',
    options: [
      { id: 'a', label: 'Optimum 1:1 · Minimum acceptable 2:1' },
      { id: 'b', label: 'Optimum 2:3 · Minimum acceptable 1:1 (when opposing occlusion exerts reduced force)' },
      { id: 'c', label: 'Optimum 3:2 · Minimum acceptable 2:3' },
      { id: 'd', label: 'Optimum 1:3 · Minimum acceptable 1:2' },
    ],
    correctOptionId: 'b',
    explanation:
      'A 2:3 crown/root ratio is optimum for an abutment tooth. A 1:1 ratio is the minimum acceptable ratio and may be adequate if the opposing arch is mobile, periodontally involved, or composed of artificial teeth.',
    sourcePage: 'Lecture 3, p. 6',
  },
  {
    id: 'l3-q2',
    prompt: 'Which root morphology provides the SUPERIOR resistance to occlusal forces?',
    options: [
      { id: 'a', label: 'Smooth-sided conical single root with circular cross-section' },
      { id: 'b', label: 'Conjoined multi-rooted tooth with short taper' },
      { id: 'c', label: 'Wider labiolingually than mesiodistally (elliptic cross-section) or separated multi-rooted teeth with developmental depressions' },
      { id: 'd', label: 'A short single root with a nearly perfect straight taper' },
    ],
    correctOptionId: 'c',
    explanation:
      'Roots wider labiolingually (elliptic cross-section), parallel-sided with developmental depressions, apical curvature, and separated multi-rooted teeth displace occlusal loads much better than circular, conical, or conjoined roots.',
    sourcePage: 'Lecture 3, pp. 5–6',
  },
  {
    id: 'l3-q3',
    prompt: 'What does Ante’s Law state regarding periodontal ligament (pericemental) root surface area?',
    options: [
      { id: 'a', label: 'Pontic surface area must be at least double the abutment root surface area' },
      { id: 'b', label: 'The root surface area of abutment teeth embedded in bone must be equal to or greater than the root surface area of the teeth to be replaced' },
      { id: 'c', label: 'Only single-rooted teeth can serve as primary abutments' },
      { id: 'd', label: 'Three missing posterior teeth are ideal for a 5-unit conventional bridge' },
    ],
    correctOptionId: 'b',
    explanation:
      'Ante’s Law states that the pericemental root surface area of abutment teeth must equal or exceed that of the missing teeth replaced by pontics; replacing 3 posterior teeth (e.g., 1st molar + 2 premolars) is generally unacceptable.',
    sourcePage: 'Lecture 3, pp. 7–8',
  },
  {
    id: 'l3-q4',
    prompt: 'Why should pulp-capped teeth generally be AVOIDED as bridge abutments?',
    options: [
      { id: 'a', label: 'They are under ongoing risk of requiring root canal treatment (RCT) after cementation' },
      { id: 'b', label: 'They cannot be evaluated with radiographs' },
      { id: 'c', label: 'They always exhibit severe mobility' },
      { id: 'd', label: 'Endodontically treated teeth can never be used as abutments' },
    ],
    correctOptionId: 'a',
    explanation:
      'Vital teeth are preferred, and asymptomatic endodontically treated teeth with a complete obturation and good seal can serve as abutments (with post & core), whereas pulp-capped teeth are avoided because they risk needing RCT later.',
    sourcePage: 'Lecture 3, pp. 2, 4',
  },
  {
    id: 'l3-q5',
    prompt: 'According to Jepsen (1963) measurements in Lecture 3, which tooth has the LARGEST periodontal root surface area in both arches, and how do maxillary premolars rank?',
    options: [
      { id: 'a', label: 'Canine is largest; maxillary 2nd premolar > 1st premolar' },
      { id: 'b', label: 'First Molar is largest (433 mm² Mx / 431 mm² Md); maxillary 1st premolar (234 mm²) > 2nd premolar (220 mm²)' },
      { id: 'c', label: 'Second Molar is largest; central incisor is larger than canine' },
      { id: 'd', label: 'First Premolar is largest in both arches' },
    ],
    correctOptionId: 'b',
    explanation:
      'First molar ranks #1 in both arches (433 mm² maxillary, 431 mm² mandibular). In the maxillary arch, 1st premolar (234 mm²) exceeds 2nd premolar (220 mm²), whereas in the mandibular arch, 2nd premolar (207 mm²) exceeds 1st premolar (180 mm²).',
    sourcePage: 'Lecture 3, p. 9',
  },
];
