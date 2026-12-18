import type { QuizQuestion } from '../../types/lecture';

export const CLINICAL_CONCEPT_QUESTIONS: Record<number, QuizQuestion[]> = {
  1: [
    {
      id: 'lec-1-acp-class',
      prompt: 'When assigning an ACP diagnostic class, which finding determines the final classification?',
      options: [
        { id: 'a', text: 'The most complex clinical finding' },
        { id: 'b', text: 'The patient’s age alone' },
        { id: 'c', text: 'The number of missing teeth' },
      ],
      correctOptionId: 'a',
      explanation: 'The most complex finding governs the overall ACP class and should guide treatment planning.',
      sourceRef: '',
    },
    {
      id: 'lec-1-mandibular-height',
      prompt: 'Which measurement is used to classify residual mandibular bone height?',
      options: [
        { id: 'a', text: 'The greatest vertical height on the panoramic image' },
        { id: 'b', text: 'The least vertical height of the mandible on the panoramic image' },
        { id: 'c', text: 'The width of the maxillary tuberosity' },
      ],
      correctOptionId: 'b',
      explanation: 'Classification uses the least vertical mandibular height, interpreted with appropriate radiographic magnification awareness.',
      sourceRef: '',
    },
    {
      id: 'lec-1-maxillary-morphology',
      prompt: 'Which group of findings is most relevant when assessing maxillary ridge morphology for a complete denture?',
      options: [
        { id: 'a', text: 'Vestibular depth, tuberosities, hamular notches, and palatal vault form' },
        { id: 'b', text: 'Only the anterior tooth shade' },
        { id: 'c', text: 'Only the mandibular lingual frenum' },
      ],
      correctOptionId: 'a',
      explanation: 'These anatomical landmarks influence available denture-bearing area, border extension, and retention.',
      sourceRef: '',
    },
    {
      id: 'lec-1-muscle-attachments',
      prompt: 'Why are high muscle attachments clinically important for complete denture planning?',
      options: [
        { id: 'a', text: 'They may limit border extension and displace the denture during function' },
        { id: 'b', text: 'They determine the patient’s tooth color' },
        { id: 'c', text: 'They eliminate the need to assess the residual ridge' },
      ],
      correctOptionId: 'a',
      explanation: 'Muscle attachments and functional movements influence vestibular depth, border contour, and denture stability.',
      sourceRef: '',
    },
  ],
  2: [
    {
      id: 'lec-2-resorption-pattern',
      prompt: 'Which pattern commonly describes residual ridge resorption in the maxilla and mandible?',
      options: [
        { id: 'a', text: 'Maxillary centripetal and mandibular centrifugal resorption' },
        { id: 'b', text: 'Both arches resorb only anteriorly' },
        { id: 'c', text: 'Maxillary centrifugal and mandibular centripetal resorption' },
      ],
      correctOptionId: 'a',
      explanation: 'The opposing resorption directions can alter interarch relationships and influence tooth arrangement.',
      sourceRef: '',
    },
    {
      id: 'lec-2-fma',
      prompt: 'Which range is commonly used as a reference for a normal FMA angle in this clinical topic?',
      options: [
        { id: 'a', text: '10°–15°' },
        { id: 'b', text: '25°–30°' },
        { id: 'c', text: '40°–45°' },
      ],
      correctOptionId: 'b',
      explanation: 'The 25°–30° reference range helps interpret vertical skeletal relationships alongside the full clinical assessment.',
      sourceRef: '',
    },
    {
      id: 'lec-2-class-ii-setup',
      prompt: 'What is a key consideration when arranging teeth for a Class II jaw relationship?',
      options: [
        { id: 'a', text: 'Use a setup that respects the arch relationship and preserves denture stability' },
        { id: 'b', text: 'Ignore the lower arch and arrange only the maxillary anterior teeth' },
        { id: 'c', text: 'Use the same tooth position for every patient' },
      ],
      correctOptionId: 'a',
      explanation: 'Tooth arrangement should account for jaw relationship, available support, occlusion, and patient-specific anatomy.',
      sourceRef: '',
    },
    {
      id: 'lec-2-neutral-zone',
      prompt: 'What does the neutral zone represent in complete denture tooth arrangement?',
      options: [
        { id: 'a', text: 'The zone where tongue and perioral muscle forces are in functional balance' },
        { id: 'b', text: 'The deepest part of the palatal vault' },
        { id: 'c', text: 'The area used only to measure mandibular bone height' },
      ],
      correctOptionId: 'a',
      explanation: 'Positioning teeth and polished surfaces in the functional balance zone can support denture stability.',
      sourceRef: '',
    },
  ],
  3: [
    {
      id: 'lec-3-kelly-syndrome',
      prompt: 'Which combination is characteristic of Kelly’s combination syndrome?',
      options: [
        { id: 'a', text: 'Anterior maxillary ridge resorption with changes associated with an opposing mandibular distal-extension situation' },
        { id: 'b', text: 'Uniform enlargement of both maxillary tuberosities without occlusal change' },
        { id: 'c', text: 'A condition limited to the hard palate with no denture-related factors' },
      ],
      correctOptionId: 'a',
      explanation: 'The syndrome describes a pattern of denture-related changes that requires careful assessment of support and occlusion.',
      sourceRef: '',
    },
    {
      id: 'lec-3-single-denture-occlusion',
      prompt: 'When a complete denture opposes natural teeth, which principle helps reduce destabilizing occlusal forces?',
      options: [
        { id: 'a', text: 'Use a carefully planned occlusal scheme and address interfering contacts' },
        { id: 'b', text: 'Increase cusp inclines without evaluating the opposing dentition' },
        { id: 'c', text: 'Avoid assessing the supporting tissues' },
      ],
      correctOptionId: 'a',
      explanation: 'Occlusal planning and correction of interferences help manage loading on a single complete denture.',
      sourceRef: '',
    },
    {
      id: 'lec-3-material-selection',
      prompt: 'Which factor should guide selection of opposing denture tooth and base materials?',
      options: [
        { id: 'a', text: 'The opposing dentition, occlusal forces, restorative materials, and clinical conditions' },
        { id: 'b', text: 'The patient’s hair color' },
        { id: 'c', text: 'A single material rule applied to all cases' },
      ],
      correctOptionId: 'a',
      explanation: 'Material selection should consider the opposing dentition and the clinical loading and restorative context.',
      sourceRef: '',
    },
    {
      id: 'lec-3-midpalatal-suture',
      prompt: 'Why may relief over the median palatal suture be considered during maxillary denture design?',
      options: [
        { id: 'a', text: 'Its thin, relatively non-resilient tissue can be sensitive to concentrated pressure' },
        { id: 'b', text: 'It is the primary area for all denture border extension' },
        { id: 'c', text: 'It replaces the need to assess the posterior palatal seal' },
      ],
      correctOptionId: 'a',
      explanation: 'Assessment of the suture and other anatomical landmarks helps distribute pressure appropriately.',
      sourceRef: '',
    },
  ],
};