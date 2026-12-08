import type { LectureMeta, QuizQuestion } from '../types/lecture';

export const LECTURE_1_META: LectureMeta = {
  id: 'lecture-1',
  number: 1,
  shortLabel: 'Lecture 1',
  title: 'Foundations of Fixed Prosthodontics & Tooth Loss Sequelae',
  subtitle:
    'Branches of prosthodontics, extracoronal vs. intracoronal restorations, bridge components & terminology, and posterior bite collapse.',
  lecturer: 'Dr. Lamis A. Al-Taee',
  objectives: [
    'Distinguish the four branches of prosthodontics and differentiate extracoronal from intracoronal fixed restorations.',
    'Classify crowns by coverage area (complete, partial 3/4 & 7/8, complete replacement post crown) and material.',
    'Identify all fixed partial denture components (retainer, pontic, major/minor connectors) and core terminology (abutment, span, saddle, pier, unit, path of insertion).',
    'Explain the biomechanical sequelae of unreplaced tooth loss, posterior bite collapse (60 mm to 57 mm facial height), and criteria when no prosthetic treatment is indicated.',
  ],
  sandboxSummary: '2 Interactive 3D Labs · 4 Interactive 2D Labs · Concept Check',
};

export const LECTURE_1_QUIZ: QuizQuestion[] = [
  {
    id: 'l1-q1',
    prompt: 'Which set of restorations consists exclusively of INTRACORONAL fixed prostheses that seat inside the tooth?',
    options: [
      { id: 'a', label: 'Full metal crown, PFM crown, and 3/4 crown' },
      { id: 'b', label: 'Inlay, onlay, and pinlage' },
      { id: 'c', label: 'All-ceramic jacket crown and direct veneer' },
      { id: 'd', label: 'Post crown and 7/8 partial crown' },
    ],
    correctOptionId: 'b',
    explanation:
      'Intracoronal restorations seat inside the tooth structure and include inlays, onlays, and pinlages, whereas crowns and veneers are extracoronal.',
    sourcePage: 'Lecture 1, p. 1–2',
  },
  {
    id: 'l1-q2',
    prompt: 'When a retainer is attached to a flexible (movable) connector rather than a fixed (rigid) connector, what is it called?',
    options: [
      { id: 'a', label: 'Major retainer' },
      { id: 'b', label: 'Pier abutment' },
      { id: 'c', label: 'Minor retainer' },
      { id: 'd', label: 'Saddle connector' },
    ],
    correctOptionId: 'c',
    explanation:
      'A retainer attached to a fixed (rigid) connector is a major retainer, whereas a retainer attached to a flexible (movable) connector is a minor retainer.',
    sourcePage: 'Lecture 1, p. 3',
  },
  {
    id: 'l1-q3',
    prompt: 'What is a "Pier" in fixed partial denture terminology?',
    options: [
      { id: 'a', label: 'The area of the edentulous ridge over which the pontic lies' },
      { id: 'b', label: 'An abutment standing between two abutments and supporting two pontics' },
      { id: 'c', label: 'The imaginary line along which a bridge seats without lateral interference' },
      { id: 'd', label: 'A complete replacement crown retained inside the root canal' },
    ],
    correctOptionId: 'b',
    explanation:
      'A pier is an intermediate abutment standing between two other abutments and supporting two pontics, each pontic attached to a further abutment.',
    sourcePage: 'Lecture 1, p. 4',
  },
  {
    id: 'l1-q4',
    prompt: 'Which mechanism allows a Post Crown (complete replacement) to retain itself after replacing the natural crown entirely?',
    options: [
      { id: 'a', label: 'Acid-etched enamel wings bonded to adjacent teeth' },
      { id: 'b', label: 'A metal post extended inside the root canal space of the tooth' },
      { id: 'c', label: 'Preservation of the entire buccal cusp enamel' },
      { id: 'd', label: 'A tissue-borne palatal bar resting on soft mucosa' },
    ],
    correctOptionId: 'b',
    explanation:
      'Complete replacement crowns replace the natural crown entirely while retaining themselves by means of a metal post extended inside the root canal space.',
    sourcePage: 'Lecture 1, p. 2',
  },
  {
    id: 'l1-q5',
    prompt: 'According to the Posterior Bite Collapse sequence, what happens to the lower third facial height and front teeth when lost back teeth are not replaced?',
    options: [
      { id: 'a', label: 'Facial height increases from 57 mm to 60 mm and incisors retract lingually' },
      { id: 'b', label: 'Posterior teeth preserve height indefinitely with zero anterior pressure' },
      { id: 'c', label: 'Loss of facial height occurs (60 mm → 57 mm) and excessive pressure causes front teeth to shift/splay forward' },
      { id: 'd', label: 'Only gingival recession occurs without any change in mandibular movement' },
    ],
    correctOptionId: 'c',
    explanation:
      'Posterior teeth support the vertical height of the face. Losing them places excessive pressure on front teeth, causing them to spread/splay forward while lower facial height collapses.',
    sourcePage: 'Lecture 1, p. 6–7',
  },
];
