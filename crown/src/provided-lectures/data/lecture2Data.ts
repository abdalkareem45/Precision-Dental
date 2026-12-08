import type { LectureMeta, QuizQuestion } from '../types/lecture';

export const LECTURE_2_META: LectureMeta = {
  id: 'lecture-2',
  number: 2,
  shortLabel: 'Lecture 2',
  title: 'Fixed Partial Dentures: Indications, Contraindications & Bridge Designs',
  subtitle:
    'Comparing FPDs vs. RPDs, general/local indications & contraindications, tooth-reduction classifications, and the five basic bridge designs.',
  lecturer: 'Dr. Lamis A. Al-Taee',
  objectives: [
    'Contrast occlusal force transmission in FPDs (periodontium to alveolar bone) versus RPDs (muco-periosteum to underlying bone).',
    'Evaluate general and local indications and contraindications (age < 18, occupation, oral hygiene, distal abutment absence, long span, visible bone loss).',
    'Classify FPDs by tooth reduction: conventional, minimally prepared (resin-bonded), hybrid, implant-supported, and removable (Andrew’s bridge).',
    'Compare the five basic bridge designs based on connectors: fixed-fixed, fixed-mobile, simple cantilever, spring cantilever, and combination designs.',
  ],
  sandboxSummary: '2 Interactive 3D Labs · 4 Interactive 2D Labs · Concept Check',
};

export const LECTURE_2_QUIZ: QuizQuestion[] = [
  {
    id: 'l2-q1',
    prompt: 'How are occlusal forces transmitted in a Fixed Partial Denture (FPD) compared to a Removable Partial Denture (RPD)?',
    options: [
      { id: 'a', label: 'FPD transmits force to muco-periosteum; RPD transmits force to periodontium' },
      { id: 'b', label: 'FPD transmits force to the periodontium and then naturally to alveolar bone; RPD transmits force to muco-periosteum' },
      { id: 'c', label: 'Both FPDs and RPDs transmit forces exclusively through soft palatal mucosa' },
      { id: 'd', label: 'FPDs absorb all occlusal forces without reaching supporting bone' },
    ],
    correctOptionId: 'b',
    explanation:
      'In an FPD, occlusal forces are transmitted naturally to the periodontium and then to alveolar bone, whereas an RPD transmits force to the muco-periosteum and underlying bone not designed for that function.',
    sourcePage: 'Lecture 2, p. 2',
  },
  {
    id: 'l2-q2',
    prompt: 'Why must the ENTIRE occlusal surface of both abutments be covered by retainers in a Fixed-Fixed bridge?',
    options: [
      { id: 'a', label: 'To allow the patient to remove the bridge daily for cleaning' },
      { id: 'b', label: 'Otherwise occlusal forces on an uncovered area depress the tooth downward, causing cement lute failure and connector breakage' },
      { id: 'c', label: 'Because fixed-fixed bridges require non-parallel abutment preparations' },
      { id: 'd', label: 'To convert a major retainer into a tissue-borne palatal bar' },
    ],
    correctOptionId: 'b',
    explanation:
      'If part of the occlusal surface is left uncovered in a fixed-fixed bridge, occlusal forces directed onto the unprepared area depress the tooth into its socket, breaking the cement lute and connectors.',
    sourcePage: 'Lecture 2, p. 7',
  },
  {
    id: 'l2-q3',
    prompt: 'In which clinical situation is a Spring Cantilever bridge specifically CONTRAINDICATED?',
    options: [
      { id: 'a', label: 'Replacing a missing upper central incisor with a midline diastema' },
      { id: 'b', label: 'When sound adjacent incisors should remain unprepared' },
      { id: 'c', label: 'In a V-shaped palate and in the mandibular (lower) arch' },
      { id: 'd', label: 'When upper premolars (4 or 4 & 5) require crowns' },
    ],
    correctOptionId: 'c',
    explanation:
      'Spring cantilever bridges are contraindicated in V-shaped palates and in the lower arch (due to sub-mucosal tissue instability and potential plaque & calculus deposition).',
    sourcePage: 'Lecture 2, p. 9–10',
  },
  {
    id: 'l2-q4',
    prompt: 'Which bridge design allows minor lateral and vertical tooth movement, permits separate cementation of parts, and does not require parallel abutment preparations?',
    options: [
      { id: 'a', label: 'Fixed-fixed bridge' },
      { id: 'b', label: 'Fixed-mobile (fixed-movable) design' },
      { id: 'c', label: 'Simple cantilever bridge' },
      { id: 'd', label: 'All-ceramic jacket crown' },
    ],
    correctOptionId: 'b',
    explanation:
      'A fixed-mobile design pairs a distal rigid connector with a mesial movable (minor) connector, allowing minor tooth movement, non-parallel abutments (e.g., pier abutments), and separate cementation.',
    sourcePage: 'Lecture 2, p. 8',
  },
  {
    id: 'l2-q5',
    prompt: 'Which removable-component bridge system is specifically indicated for long-span edentulous ridges with a severe vertical defect?',
    options: [
      { id: 'a', label: 'Andrew’s bridge system (fixed bar + removable component)' },
      { id: 'b', label: 'Resin-bonded acid-etched Maryland bridge' },
      { id: 'c', label: 'Simple cantilever off a mandibular second molar' },
      { id: 'd', label: '7/8 partial veneer crown' },
    ],
    correctOptionId: 'a',
    explanation:
      'Andrew’s bridge system is a tooth-supported removable bridge combining a fixed bar and a removable flange component to restore edentulous ridges with severe vertical defects.',
    sourcePage: 'Lecture 2, p. 6–7',
  },
];
