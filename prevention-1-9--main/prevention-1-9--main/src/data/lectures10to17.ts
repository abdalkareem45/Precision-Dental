import { LectureData } from '../types/lecture';

export const LECTURES_10_TO_17: LectureData[] = [
  {
    id: 'lec-10',
    number: 10,
    shortLabel: 'Lec 10',
    title: 'Health Education & Motivation',
    arabicTitle: 'التثقيف الصحي والتحفيز',
    lecturer: 'Prof. Dr. Ban Sahib',
    sourceLabel: 'Lect 10 · 5th Class Prevention',
    pdfPath: './assets/aistudio/lect__10_4c0ca8c9.pdf',
    category: 'Behavioral Prevention',
    objectives: [
      'Differentiate the 3 core objectives of health education: Informing, Motivating, and Guiding into action.',
      'Apply the 10 learning principles (Interest, Participation, Comprehension, Known-to-Unknown, Reinforcement, Learning by Doing, Motivation, Good Human Relations, Soil-Seed-Sower, Social Leaders).',
      'Model the 4-element communication process and the 7-step health education planning cycle.',
      'Trace the 7-step behavior change progression from Unawareness through Commitment to sustained Action.'
    ],
    keyConcepts: [
      {
        id: 'lec10-k1',
        title: 'Three Core Objectives',
        metric: 'Inform · Motivate · Guide',
        summary: 'Deliver accurate scientific knowledge, motivate habit change (smoking, hygiene, diet), and guide wise use of health services.'
      },
      {
        id: 'lec10-k2',
        title: 'Learning by Doing',
        metric: 'If I do, I know',
        summary: 'Hearing and seeing alone fade; active practice (group discussion, workshops, demonstrations) locks in preventive skills.'
      },
      {
        id: 'lec10-k3',
        title: 'Soil, Seed & Sower',
        metric: 'Triad Alignment',
        summary: 'Soil = community beliefs & felt needs; Seed = truthful scientific facts; Sower = simple, attractive transmitting media.'
      },
      {
        id: 'lec10-k4',
        title: 'Commitment Gate',
        metric: 'Belief → Action',
        summary: 'Positive attitude and belief do not automatically produce action; explicit personal commitment is needed for permanent behavior change.'
      }
    ],
    clinicalCaution:
      'Educational model derived from Prof. Dr. Ban Sahib (Lect 10). Effective community programs require culturally matched language and verified local health priorities.',
    sandboxes3D: [
      {
        id: 'lec10-3d-1',
        title: 'Soil, Seed & Sower Resonance Rig',
        subtitle: '3D Alignment of Community, Scientific Facts & Media Channels',
        learningGoal: 'Rotate and tune the 3 concentric health-education rings to observe how message impact peaks when Soil, Seed, and Sower align.',
        family: 'counseling-diet-ecology',
        variant: 'soil-seed-sower',
        initialPromptHint: 'Drag to orbit · Adjust Alignment & Channel Fidelity in the dock',
        slider: {
          id: 'alignment',
          label: 'Triad Alignment',
          unit: '%',
          min: 0,
          max: 100,
          step: 5,
          defaultValue: 75
        },
        secondarySlider: {
          id: 'reinforcement',
          label: 'Booster Reinforcement',
          unit: 'sessions',
          min: 1,
          max: 6,
          step: 1,
          defaultValue: 3
        },
        modes: [
          { id: 'balanced', label: 'Local Language + Felt Needs' },
          { id: 'jargon', label: 'Complex Jargon Mismatch' },
          { id: 'leaders', label: 'With Social Leaders' }
        ],
        partInspectorNotes: {
          outerRing: 'Soil (Community): Social factors, prior beliefs, felt needs, and existing knowledge.',
          middleRing: 'Seed (Health Facts): Truthful, scientifically sound preventive dental information.',
          innerRing: 'Sower (Media Channel): Attractive, simple, entertaining, and accessible delivery.',
          core: 'Target Behavior Outcome: Sustained oral health action and service utilization.'
        }
      },
      {
        id: 'lec10-3d-2',
        title: '7-Step Behavior Change Staircase',
        subtitle: 'Interactive 3D Progression from Unawareness to Permanent Action',
        learningGoal: 'Ascend each cognitive-behavioral stage and test where interventions stall when Self-Interest or Commitment is missing.',
        family: 'counseling-diet-ecology',
        variant: 'behavior-staircase',
        initialPromptHint: 'Click any step or scrub Progress Stage to trace the learning ladder',
        slider: {
          id: 'stage',
          label: 'Learning Stage',
          unit: '/ 7',
          min: 1,
          max: 7,
          step: 1,
          defaultValue: 5
        },
        modes: [
          { id: 'primary', label: 'Primary Motivation (Inborn)' },
          { id: 'secondary', label: 'Secondary (Praise / Reward)' },
          { id: 'workshop', label: 'Active Workshop (Do)' }
        ],
        partInspectorNotes: {
          step1: 'Stage 1–2 (Unawareness → Awareness): Scientific facts delivered clearly.',
          step3: 'Stage 3 (Self-Interest): Facts only become relevant when linked to felt personal needs.',
          step4: 'Stage 4–5 (Attitude → Belief): Acceptance shifts mindset to believe change is beneficial.',
          step7: 'Stage 6–7 (Commitment → Action): Commitment bridges belief into permanent behavior change.'
        }
      }
    ],
    sandboxes2D: [
      {
        id: 'lec10-2d-1',
        title: '10 Principles of Learning Lab',
        subtitle: 'Configure an oral health campaign across the 10 principles',
        widgetKey: '10-principles',
        learningGoal: 'Test how Comprehension, Known-to-Unknown, Reinforcement, and Learning by Doing amplify retention.'
      },
      {
        id: 'lec10-2d-2',
        title: '4-Element Communication Flow',
        subtitle: 'Communicator → Message → Channel → Target Audience',
        widgetKey: '10-comm-flow',
        learningGoal: 'Tune communicator clarity and channel attractiveness for school children, workers, or expectant mothers.'
      },
      {
        id: 'lec10-2d-3',
        title: '7-Step Planning Sequencer',
        subtitle: 'Interactive health education program planner',
        widgetKey: '10-planning',
        learningGoal: 'Order the 7 planning steps from Needs & Priorities through Evaluation.'
      },
      {
        id: 'lec10-2d-4',
        title: 'Behavior Change Bottleneck Lab',
        subtitle: 'Interactive 7-step staircase from Unawareness to Action',
        widgetKey: '10-behavior',
        learningGoal: 'Discover why telling alone stalls without Self-Interest and Commitment.'
      }
    ],
    quiz: [
      {
        id: 'lec10-q1',
        question: 'In the "Soil, Seed, and Sower" principle of health education, what does "Seed" represent?',
        options: [
          { id: 'a', text: 'The transmitting communication media' },
          { id: 'b', text: 'Truthful, scientifically based health facts' },
          { id: 'c', text: 'The target community and their social beliefs' },
          { id: 'd', text: 'Local social and religious leaders' }
        ],
        correctOptionId: 'b',
        explanation: 'Soil refers to the people (social factors, beliefs, needs), Seed refers to truthful scientific health facts, and Sower refers to the transmitting media.'
      },
      {
        id: 'lec10-q2',
        question: 'Which step directly precedes "Action" to make a behavior change permanent?',
        options: [
          { id: 'a', text: 'Awareness' },
          { id: 'b', text: 'Self-interest' },
          { id: 'c', text: 'Commitment' },
          { id: 'd', text: 'Unawareness' }
        ],
        correctOptionId: 'c',
        explanation: 'Even with positive Attitude and Belief, action may not follow unless Commitment is established to produce permanent behavior change.'
      },
      {
        id: 'lec10-q3',
        question: 'Which of the following is an example of Primary Motivation?',
        options: [
          { id: 'a', text: 'Praise from a dentist' },
          { id: 'b', text: 'Inborn desires such as hunger or survival' },
          { id: 'c', text: 'Financial reward or prizes' },
          { id: 'd', text: 'Fear of punishment' }
        ],
        correctOptionId: 'b',
        explanation: 'Primary motivation arises from inborn desires (hunger, survival), whereas secondary motivation is driven by external forces like praise, reward, or punishment.'
      }
    ]
  },
  {
    id: 'lec-11',
    number: 11,
    shortLabel: 'Lec 11',
    title: 'Identification of High-Risk Groups for Dental Caries',
    arabicTitle: 'تحديد الفئات عالية الخطورة لتسوس الأسنان',
    lecturer: 'Assis. Prof. Alhan Ahmed',
    sourceLabel: '5th Grad Lec. 10 · High-Risk Caries',
    pdfPath: './assets/aistudio/lec_11_6f294360.pdf',
    category: 'Caries Risk Assessment',
    objectives: [
      'Distinguish true Risk Factors (causal chain) from Risk/Disease Indicators (markers of past or current disease).',
      'Apply the 3 goals of Caries Risk Assessment: screen low-risk patients for long recall, identify high-risk pre-cavitation, and monitor active disease.',
      'Classify Children and Adults into Low, Moderate, and High caries risk using clinical criteria.',
      'Explain Early Childhood Caries (12–30 months) eruption vulnerability and orthodontic caries management.'
    ],
    keyConcepts: [
      {
        id: 'lec11-k1',
        title: '4 Disease Indicators',
        metric: 'Past & Present',
        summary: 'Frank cavitations into dentin, approximal enamel radiolucencies, smooth-surface white spots, and restorations placed in the last 3 years.'
      },
      {
        id: 'lec11-k2',
        title: 'Protective Counterbalance',
        metric: 'Risk vs Defense',
        summary: 'Higher risk severity requires stronger protective factors: 2× daily F⁻ toothpaste, 0.05% NaF rinse, varnish/CHX/xylitol/Ca-PO₄ paste, adequate saliva.'
      },
      {
        id: 'lec11-k3',
        title: 'ECC (12–30 Months)',
        metric: 'Maxillary Incisors',
        summary: 'Maxillary primary incisors and 1st molars are most vulnerable; mandibular incisors are shielded by tongue and submandibular/sublingual saliva.'
      },
      {
        id: 'lec11-k4',
        title: 'Orthodontic Precaution',
        metric: 'Active Caries Rule',
        summary: 'Fixed brackets trap plaque and cariogenic bacteria; orthodontic treatment is unwise in high-risk patients with active caries.'
      }
    ],
    clinicalCaution:
      'Treat patients, not just individual lesions. Non-modifiable factors (e.g., salivary gland destruction) keep a patient permanently at high risk. Simplified educational simulator; not a substitute for full clinical judgment.',
    sandboxes3D: [
      {
        id: 'lec11-3d-1',
        title: 'ECC & High-Risk Arch Vulnerability Model',
        subtitle: '3D Salivary Shielding vs Prolonged Cariogenic Challenge',
        learningGoal: 'Inspect why maxillary primary incisors develop Early Childhood Caries while mandibular incisors remain protected by tongue and salivary ducts.',
        family: 'tooth-caries-crystal',
        variant: 'ecc-vulnerability',
        initialPromptHint: 'Orbit around the primary arch · Adjust Sugar Exposure & Saliva Protection',
        slider: {
          id: 'challenge',
          label: 'Sugar & Plaque Load',
          unit: 'snacks/day',
          min: 0,
          max: 8,
          step: 1,
          defaultValue: 4
        },
        secondarySlider: {
          id: 'fluoride',
          label: 'Protective Fluoride Level',
          unit: '%',
          min: 0,
          max: 100,
          step: 10,
          defaultValue: 40
        },
        modes: [
          { id: 'ecc', label: 'ECC (12–30 mo)' },
          { id: 'ortho', label: 'Fixed Ortho Brackets' },
          { id: 'protected', label: 'Full Protective Regimen' }
        ],
        partInspectorNotes: {
          enamel: 'Maxillary Primary Incisors: Longest exposure to pooled milk/sugar without salivary clearance.',
          dentin: 'Mandibular Incisors: Protected by tongue posture and submandibular/sublingual saliva.',
          pulp: 'First Primary Molars: Deep occlusal fissures trap plaque shortly after eruption.',
          lesion: 'Orthodontic Brackets: Undue plaque accumulation + increased % of cariogenic MS/LB.'
        }
      },
      {
        id: 'lec11-3d-2',
        title: '3D Caries Balance Seesaw & Risk Strata',
        subtitle: 'Dynamic Equilibrium Between Pathological & Protective Vectors',
        learningGoal: 'Load biological/behavioral risk blocks against protective clinical interventions to convert caries-active status toward low risk.',
        family: 'counseling-diet-ecology',
        variant: 'caries-balance',
        initialPromptHint: 'Adjust Pathological vs Protective load to watch the 3D beam tip',
        slider: {
          id: 'riskWeight',
          label: 'Pathological Risk Factors',
          unit: 'factors',
          min: 0,
          max: 9,
          step: 1,
          defaultValue: 5
        },
        secondarySlider: {
          id: 'protectWeight',
          label: 'Protective Factors',
          unit: 'factors',
          min: 0,
          max: 9,
          step: 1,
          defaultValue: 4
        },
        modes: [
          { id: 'child', label: 'Child CRA Mode' },
          { id: 'adult', label: 'Adult CRA Mode' },
          { id: 'xerostomia', label: 'Non-Modifiable Dry Mouth' }
        ],
        partInspectorNotes: {
          riskSide: 'Pathological Load: High MS/LB, heavy plaque, >3×/day snacks, deep fissures, low saliva, appliances.',
          protectSide: 'Protective Load: Fluoridated water, 2×/day F⁻ paste, 0.05% NaF rinse, varnish, CHX, xylitol, CPP-ACP.',
          fulcrum: 'Host Susceptibility: Varies by tooth morphology, surface, and prior fluoride history.'
        }
      }
    ],
    sandboxes2D: [
      {
        id: 'lec11-2d-1',
        title: 'Risk Factor vs Disease Indicator Lab',
        subtitle: 'Classify causal factors vs historical markers',
        widgetKey: '11-risk-indicator',
        learningGoal: 'Separate etiological modifiable/non-modifiable risk factors from the 4 clinical disease indicators.'
      },
      {
        id: 'lec11-2d-2',
        title: 'Child & Adult CRA Classifier',
        subtitle: 'Interactive Low / Moderate / High Risk Matrix',
        widgetKey: '11-cra-matrix',
        learningGoal: 'Evaluate lesion counts, sibling/mother caries, salivary flow, and recall intervals.'
      },
      {
        id: 'lec11-2d-3',
        title: 'ECC & Matrilineal Transmission Map',
        subtitle: '12–30 month eruption pattern & S. mutans transfer',
        widgetKey: '11-ecc-map',
        learningGoal: 'Visualize upper incisor vulnerability vs lower salivary gland protection.'
      },
      {
        id: 'lec11-2d-4',
        title: '9 Protective Factors Prescriber',
        subtitle: 'Counterbalance active caries & orthodontic risk',
        widgetKey: '11-protective',
        learningGoal: 'Match high-risk profiles with 0.05% NaF, varnish, 1-wk/mo CHX, xylitol 4×/day, and Ca-PO₄ paste.'
      }
    ],
    quiz: [
      {
        id: 'lec11-q1',
        question: 'Which statement accurately distinguishes a Caries Risk Indicator from a Caries Risk Factor?',
        options: [
          { id: 'a', text: 'Risk indicators are always non-modifiable salivary gland defects' },
          { id: 'b', text: 'Risk indicators reflect past/current disease activity (e.g., recent restorations) rather than being direct etiological causes' },
          { id: 'c', text: 'Risk factors cannot be modified once identified' },
          { id: 'd', text: 'Only children have disease indicators' }
        ],
        correctOptionId: 'b',
        explanation: 'A risk indicator is a marker indicative of the disease process (like previous caries experience or restorations in the past 3 years) rather than an etiological cause.'
      },
      {
        id: 'lec11-q2',
        question: 'In Early Childhood Caries (12–30 months), why are mandibular primary incisors typically spared?',
        options: [
          { id: 'a', text: 'They erupt after age 5' },
          { id: 'b', text: 'They have thicker enamel than molars' },
          { id: 'c', text: 'They are protected by the tongue and saliva from submandibular and sublingual glands' },
          { id: 'd', text: 'Mutans streptococci cannot colonize mandibular teeth' }
        ],
        correctOptionId: 'c',
        explanation: 'Upper incisors are most vulnerable, whereas mandibular incisors are shielded by the tongue and salivary pooling from submandibular and sublingual glands.'
      },
      {
        id: 'lec11-q3',
        question: 'What is recommended regarding orthodontic treatment in a patient whose current caries status is high risk with active caries?',
        options: [
          { id: 'a', text: 'Start fixed brackets immediately to improve oral hygiene' },
          { id: 'b', text: 'Avoid initiating orthodontic treatment until active caries and risk status are controlled' },
          { id: 'c', text: 'Use sugar-containing soft drinks with fluoride rinse' },
          { id: 'd', text: 'Extend recall intervals to 2 years' }
        ],
        correctOptionId: 'b',
        explanation: 'Fixed appliances increase plaque accumulation and cariogenic bacteria; orthodontic treatment is unwise in patients designated high risk due to active caries.'
      }
    ]
  },
  {
    id: 'lec-12',
    number: 12,
    shortLabel: 'Lec 12',
    title: 'Preventive Measures for Elderly Population',
    arabicTitle: 'التدابير الوقائية لكبار السن',
    lecturer: 'Assis. Prof. Alhan Ahmed',
    sourceLabel: '5th Grad Lec. 9 · Geriodontics',
    pdfPath: './assets/aistudio/lec_12_dc66dcf9.pdf',
    category: 'Geriodontics',
    objectives: [
      'Classify elderly subgroups (65–74 young elderly, 75–84 mid-old, 85+ oldest-old) and physiological aging shifts.',
      'Identify age-related changes in enamel, secondary dentin, pulp chamber size, apical cementum, and oral mucosa.',
      'Manage root caries risk factors, shallow root smoothing/fluoride vs deeper restorations (amalgam, composite, auto/dual-cured GIC).',
      'Screen for oral cancer (7× higher incidence ≥65 yrs; >2 weeks persistent lesions) and assess ADLs/IADLs & systemic diseases.'
    ],
    keyConcepts: [
      {
        id: 'lec12-k1',
        title: 'Aging Tooth Hard Tissues',
        metric: 'Thin Enamel · Small Pulp',
        summary: 'Enamel thins with higher surface fluoride; secondary dentin makes dentin darker, brittle, less permeable, shrinking pulp size; apical cementum increases.'
      },
      {
        id: 'lec12-k2',
        title: 'Root Caries Protocol',
        metric: '0.02% NaF / 0.4% SnF₂',
        summary: 'More severe in males & molars. Shallow lesions: smooth root + hygiene + topical F⁻. Deep lesions: amalgam, composite, or auto-/dual-cured GIC.'
      },
      {
        id: 'lec12-k3',
        title: 'Oral Cancer Surveillance',
        metric: '7× Risk ≥ 65 Years',
        summary: '6-month follow-up with intra/extraoral exam. Any redness, bleeding, soreness, or chewing pain persisting >2 weeks must be investigated.'
      },
      {
        id: 'lec12-k4',
        title: 'Systemic & ADL/IADL Impact',
        metric: 'Dexterity & Immunity',
        summary: 'Diabetes worsens perio/candidiasis; arthritis impairs brushing; dementia masks pain; osteoporosis accelerates tooth loss.'
      }
    ],
    clinicalCaution:
      'Most older adults ≥65 yrs have one or more chronic medical conditions requiring review before treatment. Restorative procedures on aged dentin may require minimal or no local anesthesia only with informed patient consent.',
    sandboxes3D: [
      {
        id: 'lec12-3d-1',
        title: '3D Aged Tooth & Root Caries Cross-Section',
        subtitle: 'Secondary Dentin Apposition, Pulp Recession & CEJ Root Caries',
        learningGoal: 'Scrub Patient Age (25 → 85+ yrs) to watch enamel wear, pulp chamber shrinkage, apical cementum thickening, gingival recession, and root restoration options.',
        family: 'tooth-caries-crystal',
        variant: 'elderly-root-caries',
        initialPromptHint: 'Scrub Patient Age & Gingival Recession · Click tooth layers to inspect changes',
        slider: {
          id: 'age',
          label: 'Patient Age',
          unit: 'yrs',
          min: 25,
          max: 90,
          step: 5,
          defaultValue: 75
        },
        secondarySlider: {
          id: 'recession',
          label: 'Gingival Recession & Root Caries',
          unit: '%',
          min: 0,
          max: 100,
          step: 10,
          defaultValue: 60
        },
        modes: [
          { id: 'shallow', label: 'Shallow: Smooth + F⁻' },
          { id: 'gic', label: 'Deep: Dual-Cured GIC' },
          { id: 'composite', label: 'Deep: Composite / Amalgam' }
        ],
        partInspectorNotes: {
          enamel: 'Aged Enamel: Thinner from chewing/abrasives, higher superficial fluoride content.',
          dentin: 'Aged Dentin: Increased secondary dentin makes it darker, brittle, less soluble & less permeable.',
          pulp: 'Pulp Chamber: Decreased volume due to secondary/reparative dentin; reduced thermal sensitivity.',
          lesion: 'Root Caries (CEJ/Molar): Driven by gingival recession, xerostomia, bridgework/RPDs, and soft sugary diets.'
        }
      },
      {
        id: 'lec12-3d-2',
        title: '3D Geriatric Oral Mucosa & Functional Care Space',
        subtitle: 'Mucosal Atrophy, Keratinization & 6-Month Oral Cancer Zones',
        learningGoal: 'Inspect how mucosal thinning increases susceptibility to food/chemical irritation and explore high-risk oral cancer & dexterity zones.',
        family: 'counseling-diet-ecology',
        variant: 'geriatric-systemic',
        initialPromptHint: 'Switch Elderly Subgroups (65–74, 75–84, 85+) and Systemic Conditions',
        slider: {
          id: 'frailty',
          label: 'ADL / IADL Functional Dependence',
          unit: '%',
          min: 0,
          max: 100,
          step: 10,
          defaultValue: 40
        },
        modes: [
          { id: 'diabetes', label: 'Diabetes + Perio Link' },
          { id: 'arthritis', label: 'Arthritis Dexterity Loss' },
          { id: 'cancer', label: 'Oral Cancer >2 Wk Screen' }
        ],
        partInspectorNotes: {
          mucosa: 'Atrophic Oral Mucosa: Increased keratinization on cheeks/lips, less on palate; thinner epithelium burns/etches easily.',
          systemic: 'Systemic Burden: Reduced physiologic reserve (heart, lungs, kidney), impaired homeostasis & immunity.',
          screening: '6-Month Follow-Up: Intra/extraoral exam, habit review, periodic X-rays; >2 weeks persistent lesion needs biopsy/investigation.'
        }
      }
    ],
    sandboxes2D: [
      {
        id: 'lec12-2d-1',
        title: 'Aging Tissue Morphometer (25 → 90 yrs)',
        subtitle: 'Enamel, Dentin, Pulp, Cementum & Mucosa changes',
        widgetKey: '12-age-tissues',
        learningGoal: 'Track simultaneous structural changes across all 5 oral tissues from young adulthood to oldest-old.'
      },
      {
        id: 'lec12-2d-2',
        title: 'Root Caries Management Decision Lab',
        subtitle: 'Shallow vs Deep Root Lesion Restorative & Fluoride Guide',
        widgetKey: '12-root-caries',
        learningGoal: 'Select between root smoothing + topical fluoride vs amalgam, composite, or auto-/dual-cured GIC.'
      },
      {
        id: 'lec12-2d-3',
        title: 'Systemic Comorbidity & Oral Matrix',
        subtitle: 'Diabetes, Dementia, Arthritis, Osteoporosis, Immunosuppression',
        widgetKey: '12-systemic',
        learningGoal: 'Link each chronic geriatric condition to its exact oral complication and preventive adaptation.'
      },
      {
        id: 'lec12-2d-4',
        title: 'ADL / IADL & Oral Cancer 2-Week Screener',
        subtitle: 'Functional independence & 6-month red-flag check',
        widgetKey: '12-adl-cancer',
        learningGoal: 'Distinguish basic ADLs from IADLs and identify oral cancer warning signs persisting >2 weeks.'
      }
    ],
    quiz: [
      {
        id: 'lec12-q1',
        question: 'How does dentin change with normal aging in elderly patients?',
        options: [
          { id: 'a', text: 'It becomes thinner, lighter, and more permeable' },
          { id: 'b', text: 'Secondary dentin apposition makes it thicker, darker, more brittle, and less permeable, shrinking the pulp chamber' },
          { id: 'c', text: 'Cementum replaces coronal dentin completely' },
          { id: 'd', text: 'Sensitivity to cold and hot increases markedly' }
        ],
        correctOptionId: 'b',
        explanation: 'Volume of dentin increases via secondary dentin on pulpal walls; aged dentin is darker, more brittle, less soluble, less permeable, and reduces pulp chamber size.'
      },
      {
        id: 'lec12-q2',
        question: 'People aged 65 and older are how many times more likely to be diagnosed with oral cancer compared to those under 65?',
        options: [
          { id: 'a', text: '2 times more likely' },
          { id: 'b', text: '4 times more likely' },
          { id: 'c', text: '7 times more likely' },
          { id: 'd', text: '12 times more likely' }
        ],
        correctOptionId: 'c',
        explanation: 'Persons 65 years and older are 7 times more likely to be diagnosed with oral cancer; any soreness, redness, or bleeding lasting >2 weeks warrants investigation.'
      },
      {
        id: 'lec12-q3',
        question: 'Which of the following is an Instrumental Activity of Daily Living (IADL) rather than a basic ADL?',
        options: [
          { id: 'a', text: 'Bathing and dressing' },
          { id: 'b', text: 'Feeding and toileting' },
          { id: 'c', text: 'Preparing meals, using the telephone, and managing money' },
          { id: 'd', text: 'Transferring from bed or chair' }
        ],
        correctOptionId: 'c',
        explanation: 'Basic ADLs include bathing, dressing, toileting, transferring, feeding, and continence; IADLs are more complex tasks like telephone use, meal prep, and managing money.'
      }
    ]
  },
  {
    id: 'lec-13',
    number: 13,
    shortLabel: 'Lec 13',
    title: 'Uses of LASER in Dentistry',
    arabicTitle: 'استخدامات الليزر في طب الأسنان',
    lecturer: 'Dr. Nada Jafer Radhi',
    sourceLabel: 'Lecture 10 / 5th Stage · Dental Lasers',
    pdfPath: './assets/aistudio/lec_13_8990df40.pdf',
    category: 'Preventive Technology',
    objectives: [
      'Define LASER physics (monochromatic, coherent, collimated radiation) and thermal tissue effects (≥1 °C rise for coagulation, cutting, vaporization, ablation).',
      'Model the 4 optical tissue interactions: Reflection, Refraction, Absorption/Transmission, and Scattering.',
      'Compare CO₂ (9300/10600 nm), Er:YAG (2940 nm), Ho:YAG (2100 nm), Nd:YAG (1064 nm), Argon (488/514 nm), Ruby, and USPLs (femtosecond) in caries prevention.',
      'Apply Laser Safety Officer (LSO) protocols, protective eyewear, and filtering masks.'
    ],
    keyConcepts: [
      {
        id: 'lec13-k1',
        title: 'CO₂ Laser (9300 / 10600 nm)',
        metric: 'Peak Enamel Absorption',
        summary: 'Most efficiently absorbed by enamel; removes carbonate groups, fuses hydroxyapatite crystals, forms less-soluble calcium oxide phosphate, and boosts F⁻ uptake without pulp damage.'
      },
      {
        id: 'lec13-k2',
        title: 'Argon Laser (488 / 514 nm)',
        metric: 'Microspace Ion Trap',
        summary: 'Creates enamel surface microspaces that trap Ca²⁺, PO₄³⁻, and F⁻ ions during acid challenge, resisting both caries initiation and progression.'
      },
      {
        id: 'lec13-k3',
        title: 'Nd:YAG & Ruby Limitations',
        metric: '1064 nm vs Ruby',
        summary: 'Nd:YAG is poorly absorbed by enamel and needs a photosensitizer. Ruby laser causes excessive heating and structural tooth damage.'
      },
      {
        id: 'lec13-k4',
        title: 'Er:YAG & Laser Safety',
        metric: '2940 nm · LSO Rules',
        summary: 'Er:YAG increases enamel acid resistance and disinfects cavities, but cannot remove metallic restorations. Requires wavelength-specific eyewear and filtering masks.'
      }
    ],
    clinicalCaution:
      'No single laser wavelength optimally treats all dental tissues. An appointed Laser Safety Officer (LSO) must verify output limits, staff training, filtering masks, and wavelength-matched eye protection.',
    sandboxes3D: [
      {
        id: 'lec13-3d-1',
        title: '3D Laser-Tissue Optical Interaction Chamber',
        subtitle: 'Reflection, Refraction, Absorption/Transmission & Scattering by Wavelength',
        learningGoal: 'Switch between CO₂, Er:YAG, Nd:YAG, Argon, and USPL beams and adjust incident angle / tissue water content to see how photons interact with enamel and dentin.',
        family: 'laser-optics',
        variant: 'optical-interaction',
        initialPromptHint: 'Select Laser Wavelength · Drag Beam Angle to inspect Reflection vs Absorption',
        slider: {
          id: 'angle',
          label: 'Incident Beam Angle',
          unit: '°',
          min: 10,
          max: 80,
          step: 5,
          defaultValue: 35
        },
        secondarySlider: {
          id: 'power',
          label: 'Pulse Energy / Temp Rise',
          unit: '°C Δ',
          min: 1,
          max: 12,
          step: 1,
          defaultValue: 4
        },
        modes: [
          { id: 'co2', label: 'CO₂ (10600 nm)' },
          { id: 'eryag', label: 'Er:YAG (2940 nm)' },
          { id: 'ndyag', label: 'Nd:YAG (1064 nm)' },
          { id: 'argon', label: 'Argon (488/514 nm)' }
        ],
        partInspectorNotes: {
          beam: 'Collimated Monochromatic Beam: Coherent radiation generated in an optical resonator.',
          surface: 'Reflection & Refraction: Occurs at boundary between media of different refractive indexes.',
          enamel: 'Surface Absorption: CO₂ converts light to confined surface heat without pulpal damage.',
          scatter: 'Scattering: Occurs when photon frequency does not match tissue particle natural vibration.'
        }
      },
      {
        id: 'lec13-3d-2',
        title: '3D Laser Enamel Crystal Modification Lab',
        subtitle: 'Carbonate Removal, Crystal Fusion & Argon Microspace Ion Trapping',
        learningGoal: 'Observe how CO₂ laser irradiation fuses interprismatic spaces and drives out carbonate, while Argon laser creates microspaces that trap Ca²⁺, PO₄³⁻, and F⁻.',
        family: 'laser-optics',
        variant: 'enamel-modification',
        initialPromptHint: 'Toggle CO₂ Fusion vs Argon Microspace Trapping vs Ruby Overheating',
        slider: {
          id: 'irradiation',
          label: 'Laser Surface Conditioning',
          unit: '%',
          min: 0,
          max: 100,
          step: 10,
          defaultValue: 70
        },
        modes: [
          { id: 'co2-fusion', label: 'CO₂ Carbonate Loss + Fusion' },
          { id: 'argon-trap', label: 'Argon Microspace + F⁻ Trap' },
          { id: 'ruby-heat', label: 'Ruby Thermal Crack Risk' }
        ],
        partInspectorNotes: {
          crystals: 'Hydroxyapatite Prisms: Melting and recrystallization seal interprismatic diffusion pathways.',
          ions: 'Trapped Ca/P/F Ions: Firmly bound fluoride boosts acid resistance under cariogenic challenge.',
          safety: 'LSO Barrier: Wavelength-specific goggles and high-filtration masks protect team and patient.'
        }
      }
    ],
    sandboxes2D: [
      {
        id: 'lec13-2d-1',
        title: 'Dental Laser Wavelength Spectrum Explorer',
        subtitle: '488 nm Argon → 10,600 nm CO₂ & USPL Femtosecond',
        widgetKey: '13-wavelengths',
        learningGoal: 'Compare absorption targets, thermal profiles, and clinical limitations across 6 laser systems.'
      },
      {
        id: 'lec13-2d-2',
        title: 'Photon-Tissue Ray Interaction Chart',
        subtitle: 'Interactive Reflection, Refraction, Absorption & Scattering',
        widgetKey: '13-optics',
        learningGoal: 'Manipulate refractive index mismatch and frequency resonance to visualize all 4 optical phenomena.'
      },
      {
        id: 'lec13-2d-3',
        title: 'Caries Prevention Mechanisms Lab',
        subtitle: 'CO₂ vs Argon vs Nd:YAG+Photosensitizer vs Er:YAG vs Ruby',
        widgetKey: '13-caries-hypotheses',
        learningGoal: 'Compare carbonate reduction, calcium oxide phosphate formation, microspace ion trapping, and drawbacks.'
      },
      {
        id: 'lec13-2d-4',
        title: 'LSO Safety & Contraindication Simulator',
        subtitle: 'Laser Safety Officer 5 Duties & Metallic Restoration Check',
        widgetKey: '13-lso',
        learningGoal: 'Verify eyewear, filtering masks, output limits, and why Er:YAG cannot remove amalgam/metal crowns.'
      }
    ],
    quiz: [
      {
        id: 'lec13-q1',
        question: 'Why does the Nd:YAG laser require a photosensitizer for effective enamel caries prevention?',
        options: [
          { id: 'a', text: 'Because it operates in the femtosecond ultrashort range' },
          { id: 'b', text: 'Because unlike CO₂, Nd:YAG (1064 nm) is not effectively absorbed by human dental enamel' },
          { id: 'c', text: 'Because it dissolves metallic restorations' },
          { id: 'd', text: 'Because it emits blue 488 nm light' }
        ],
        correctOptionId: 'b',
        explanation: 'CO₂ is most efficiently absorbed by enamel; Nd:YAG is poorly absorbed by enamel, so a photosensitizer is needed to absorb energy at the surface.'
      },
      {
        id: 'lec13-q2',
        question: 'What is the proposed protective mechanism of Argon laser irradiation against caries initiation and progression?',
        options: [
          { id: 'a', text: 'Removing metallic restorations' },
          { id: 'b', text: 'Creating enamel surface microspaces that trap calcium, phosphate, and fluoride ions during acid challenge' },
          { id: 'c', text: 'Generating extensive deep pulpal heating like Ruby lasers' },
          { id: 'd', text: 'Replacing enamel entirely with glass ionomer' }
        ],
        correctOptionId: 'b',
        explanation: 'Argon laser creates surface microspaces that trap Ca, PO₄, and F ions during acid attack, incorporating them into enamel.'
      },
      {
        id: 'lec13-q3',
        question: 'Which statement is a documented drawback of the Er:YAG dental laser?',
        options: [
          { id: 'a', text: 'It cannot disinfect cavity preparations' },
          { id: 'b', text: 'It cannot remove metallic restorations' },
          { id: 'c', text: 'It only works with a photosensitizer' },
          { id: 'd', text: 'It never increases enamel acid resistance' }
        ],
        correctOptionId: 'b',
        explanation: 'While Er:YAG increases enamel acid resistance and disinfects cavities, it is unable to remove metallic restorations and carries high cost/training requirements.'
      }
    ]
  },
  {
    id: 'lec-14',
    number: 14,
    shortLabel: 'Lec 14',
    title: 'Dental Health of Disabled & Medically Compromised Child',
    arabicTitle: 'صحة الفم والأسنان للأطفال ذوي الاحتياجات الخاصة والمصابين بأمراض مزمنة',
    lecturer: 'Dr. Nada Jafer Radhi',
    sourceLabel: 'Lecture 9 / 5th Stage · Special Care Dentistry',
    pdfPath: './assets/aistudio/lec_14_4349f029.pdf',
    category: 'Special Care Prevention',
    objectives: [
      'Classify disabilities (Physical/CP, Mental/Down syndrome/ID, Sensory deaf/blind, Medical compromise diabetes/AIDS) and care barriers.',
      'Execute the 10-step clinical encounter protocol including consent and medical stabilization documentation.',
      'Adapt positioning, communication, and hygiene tools for Cerebral Palsy, visual/hearing deficits, intellectual disability, and bedridden patients.',
      'Apply preventive protocols: 0.2% NaF brush dip, 0.06% CHX spray, ART, upright sealant isolation, and institutional nurse training.'
    ],
    keyConcepts: [
      {
        id: 'lec14-k1',
        title: 'Cerebral Palsy & Gag/Moisture Control',
        metric: 'Semi-Upright · Chin Down',
        summary: 'Semi-upright chin-down posture controls hyperactive gag reflex and salivary pooling during sealants; mouthguard protects against bruxism/clenching.'
      },
      {
        id: 'lec14-k2',
        title: 'Sensory Impairment Adaptations',
        metric: 'Red Floss · Face-to-Face',
        summary: 'Visual deficit: oversized dentition + giant brush + red floss (avoid mirror post-CVA). Hearing deficit: face-to-face eye level, avoid 12 o’clock bumping hearing aid, clipboard + red felt pen.'
      },
      {
        id: 'lec14-k3',
        title: 'Severe ID & Medical Compromise',
        metric: 'Superbrush · 0.06% CHX · ART',
        summary: 'Superbrush cleans 3 surfaces; 0.06% CHX spray improves plaque; aspirating brush & 0.2% NaF dip if toothpaste not tolerated; ART or GA for care.'
      },
      {
        id: 'lec14-k4',
        title: 'DMF & Institutional Care',
        metric: 'Low F · High D & M',
        summary: 'Compromised groups have higher D/M and lower F scores. Dentures removed 6–8 hrs/day. Dentist acts as consultant training rotating nursing staff.'
      }
    ],
    clinicalCaution:
      'Electric toothbrushes are NOT recommended for severely physically disabled patients if weight, switch operation, or sudden motion risks hard/soft tissue trauma. Document exact duration and purpose whenever medical stabilization is used.',
    sandboxes3D: [
      {
        id: 'lec14-3d-1',
        title: '3D Special-Needs Chairside Positioning & Safety Rig',
        subtitle: 'Semi-Upright Chin-Down Posture, Hearing-Aid Zone & Stabilization',
        learningGoal: 'Adjust patient recline angle and clinician clock position (12 o’clock vs face-to-face) to manage salivary pooling, gag reflex, and over-the-ear hearing aids.',
        family: 'hygiene-ergonomics',
        variant: 'special-care-positioning',
        initialPromptHint: 'Adjust Chair Upright Angle & Switch Patient Profile (CP / Hearing / Visual)',
        slider: {
          id: 'recline',
          label: 'Chair Upright Angle',
          unit: '°',
          min: 15,
          max: 85,
          step: 5,
          defaultValue: 65
        },
        modes: [
          { id: 'cp', label: 'Cerebral Palsy (Saliva Pool)' },
          { id: 'hearing', label: 'Hearing Aid (Avoid 12:00)' },
          { id: 'stabilize', label: 'Papoose + Mouth Prop' }
        ],
        partInspectorNotes: {
          headrest: 'Semi-Upright + Chin Down: Prevents salivary pooling and gag reflex activation during sealants.',
          clinician: 'Face-to-Face Position: Essential for lip reading/facial cues; 12 o’clock arm can dislodge hearing aids.',
          equipment: 'Stabilization Aids: Mouth props, headrests, soft ties, papoose board (document time & purpose).'
        }
      },
      {
        id: 'lec14-3d-2',
        title: 'Adaptive Plaque Control & ART Clinical Model',
        subtitle: '3-Surface Superbrush, Wide-Handle Cuff, Aspirating Brush & ART',
        learningGoal: 'Inspect adapted brush geometries on a 3D arch segment and compare conventional rotary prep vs Atraumatic Restorative Technique (ART).',
        family: 'hygiene-ergonomics',
        variant: 'adaptive-tools',
        initialPromptHint: 'Switch Adaptive Tool & Drag Brushing Pass to see 3-surface contact',
        slider: {
          id: 'sweep',
          label: 'Tool Pass / Seal Progress',
          unit: '%',
          min: 0,
          max: 100,
          step: 5,
          defaultValue: 50
        },
        modes: [
          { id: 'superbrush', label: '3-Surface Superbrush' },
          { id: 'widehandle', label: 'Enlarged Handle + Cuff' },
          { id: 'aspirating', label: 'Bedside Aspirating + 0.2% NaF' }
        ],
        partInspectorNotes: {
          brush: 'Superbrush: Simultaneously cleans buccal, lingual, and occlusal surfaces when electric brushes are refused.',
          handle: 'Wide Handle / Elastic Cuff: Compensates for impaired grasp in Cerebral Palsy or arthritis.',
          art: 'ART & 0.06% CHX Spray: Non-traumatic hand-instrument caries control + caregiver CHX spray.'
        }
      }
    ],
    sandboxes2D: [
      {
        id: 'lec14-2d-1',
        title: '10-Step Clinical & Consent Sequencer',
        subtitle: 'Medical history → Vitals → Caregiver/Patient → Stabilization log',
        widgetKey: '14-ten-steps',
        learningGoal: 'Walk through all 10 required clinical steps and documentation rules for disabled patients.'
      },
      {
        id: 'lec14-2d-2',
        title: 'Impairment-to-Adaptation Matcher',
        subtitle: 'CP · Visual · Hearing · Intellectual · Bedridden',
        widgetKey: '14-adaptations',
        learningGoal: 'Match specific disabilities to safe brushes, floss colors (red vs white), mirror contraindication (CVA), and clipboard communication.'
      },
      {
        id: 'lec14-2d-3',
        title: 'Dietary, CHX & Denture Regimen Lab',
        subtitle: 'Liquid medicines, 0.2% NaF dip, 0.06% CHX spray, 6–8 hr denture rest',
        widgetKey: '14-regimen',
        learningGoal: 'Configure home and caregiver preventive regimens for patients intolerant of foamy toothpaste.'
      },
      {
        id: 'lec14-2d-4',
        title: 'Institutional Care & DMF Gap Explorer',
        subtitle: 'Why D & M rise while F stays low + ongoing staff training',
        widgetKey: '14-institutional',
        learningGoal: 'Explore consultant workflows and continuous nurse-aide training programs to overcome staff turnover.'
      }
    ],
    quiz: [
      {
        id: 'lec14-q1',
        question: 'Why should a clinician avoid sitting strictly in the 12 o’clock position when treating a patient with an over-the-ear hearing aid?',
        options: [
          { id: 'a', text: 'It blocks the overhead dental light' },
          { id: 'b', text: 'The clinician’s arm/sleeve may accidentally dislodge the hearing aid and prevents face-to-face lip-reading' },
          { id: 'c', text: 'It increases gag reflex immediately' },
          { id: 'd', text: 'It causes gingival hyperplasia' }
        ],
        correctOptionId: 'b',
        explanation: 'At 12 o’clock, the operator’s arm comes near the ear and may dislodge an over-the-ear hearing aid, and hearing-impaired patients rely on face-to-face eye-level cues.'
      },
      {
        id: 'lec14-q2',
        question: 'For a patient who has suffered a cerebrovascular accident (CVA) and is confused by mirrors, what is recommended for oral hygiene feedback?',
        options: [
          { id: 'a', text: 'Use a magnifying mirror under bright illumination' },
          { id: 'b', text: 'Using a mirror is contraindicated; sensitize the patient to the "feeling" and "smell" of a clean mouth' },
          { id: 'c', text: 'Discontinue all toothbrushing permanently' },
          { id: 'd', text: 'Use only heavy electric brushes' }
        ],
        correctOptionId: 'b',
        explanation: 'Some CVA patients lack the spatial skill to use a mirror and become confused; mirrors are contraindicated and patients are sensitized to feeling and smell instead.'
      },
      {
        id: 'lec14-q3',
        question: 'Why should patients with cerebral palsy or muscular dystrophy be seated upright during pit and fissure sealant placement?',
        options: [
          { id: 'a', text: 'To reduce toothbrushing abrasion' },
          { id: 'b', text: 'To aid moisture control against salivary pooling caused by swallowing difficulties' },
          { id: 'c', text: 'To avoid using a toothbrush' },
          { id: 'd', text: 'To increase enamel hypoplasia' }
        ],
        correctOptionId: 'b',
        explanation: 'Salivary pooling due to swallowing difficulties compromises moisture control; seating the patient upright helps keep the field dry for sealants.'
      }
    ]
  },
  {
    id: 'lec-15',
    number: 15,
    shortLabel: 'Lec 15',
    title: 'Chemical Plaque Control Agents & Dentifrices',
    arabicTitle: 'عوامل السيطرة الكيميائية على اللويحة السنية ومعاجين الأسنان',
    lecturer: 'Dr. Nada Jafer Radhi',
    sourceLabel: 'Lecture 8 / 5th Stage · Chemoprophylaxis',
    pdfPath: './assets/aistudio/lec_15_819d3196.pdf',
    category: 'Chemical Plaque Control',
    objectives: [
      'Explain the 4 modes of action and 7 ideal properties of chemical plaque control agents as adjuncts (never replacements) to mechanical hygiene.',
      'Describe Chlorhexidine (CHX) cationic binding, 8–12 hr substantivity, enzyme targets (glucosyltransferase & PEP-PTS), dosing (0.2% 10mL vs 0.12% 15mL), and timing after toothpaste.',
      'Compare Triclosan + Zinc Citrate, Essential Oils (Listerine: thymol, menthol, eucalyptol, methyl salicylate), Enzymes, Sanguinarine, and Metal Ions.',
      'Analyze dentifrice ingredients: abrasives (CaCO₃ 7 ppm F⁻ limit vs inert silica), SLS, humectants (>40% preservative), pyrophosphates, KNO₃, peroxides, and CPP-ACP.'
    ],
    keyConcepts: [
      {
        id: 'lec15-k1',
        title: 'Chlorhexidine Substantivity',
        metric: '8–12 Hours Active',
        summary: 'Cationic CHX binds hydroxyapatite, pellicle, and mucosa, slowly releasing over 8–12 h. Inhibits GTF & PEP-PTS. Brush before CHX rinse; causes brown stain & taste alteration.'
      },
      {
        id: 'lec15-k2',
        title: 'Essential Oils (Listerine)',
        metric: '30 s Pre-Aerosol',
        summary: 'Thymol, menthol, eucalyptol, methyl salicylate alter bacterial cell walls without resistance. Recommended 30 s before ultrasonic/handpiece aerosol procedures.'
      },
      {
        id: 'lec15-k3',
        title: 'Dentifrice Abrasive Chemistry',
        metric: 'CaCO₃ Limits F⁻ to 7 ppm',
        summary: 'Calcium carbonate binds soluble fluoride down to 7 ppm, whereas silicon oxides (silicas) are chemically inert and fully fluoride-compatible.'
      },
      {
        id: 'lec15-k4',
        title: 'Cervical V-Shaped Abrasion',
        metric: 'Enamel 20× Harder',
        summary: 'Enamel is ~20× harder than dentin or cementum; excessive abrasion appears as a V-shaped notch in cementum apical to the CEJ.'
      }
    ],
    clinicalCaution:
      'Chemical agents supplement—never replace—mechanical plaque removal. Neither CHX nor essential oil rinses reach the depths of periodontal pockets to treat periodontitis on their own.',
    sandboxes3D: [
      {
        id: 'lec15-3d-1',
        title: '3D Chlorhexidine Substantivity & Biofilm Blockade',
        subtitle: 'Cationic Binding to Enamel/Pellicle & 12-Hour Active Release',
        learningGoal: 'Scrub hours post-rinse (0–12 h) to observe cationic CHX molecules adsorbing onto negatively charged pellicle/hydroxyapatite and blocking bacterial colonization.',
        family: 'biofilm-microbiology',
        variant: 'chx-substantivity',
        initialPromptHint: 'Scrub Time Post-Rinse (0–12h) · Compare 0.2% vs 0.12% & Toothpaste Interaction',
        slider: {
          id: 'hours',
          label: 'Hours Post-Rinse',
          unit: 'hrs',
          min: 0,
          max: 12,
          step: 1,
          defaultValue: 4
        },
        modes: [
          { id: 'chx02', label: '0.2% CHX (10 mL × 2/d)' },
          { id: 'chx012', label: '0.12% CHX (15 mL × 2/d)' },
          { id: 'ess-oil', label: 'Essential Oils (Cell Wall)' }
        ],
        partInspectorNotes: {
          pellicle: 'Enamel & Pellicle Binding: Cationic CHX binds hydroxyapatite and oral mucosa for 8–12h release.',
          bacteria: 'Enzyme Inhibition: Blocks glucosyltransferase (GTF) and PEP-phosphotransferase sugar transport.',
          sideEffect: 'Stain & Timing: Brush with toothpaste BEFORE CHX; brown staining & bitter taste are key side effects.'
        }
      },
      {
        id: 'lec15-3d-2',
        title: '3D Dentifrice Action: Abrasion vs CPP-ACP & KNO₃',
        subtitle: 'Cervical CEJ V-Notch Risk vs Dentinal Tubule Desensitization',
        learningGoal: 'Toggle dentifrice active systems on a 3D cervical tooth cutaway: watch silica vs chalk abrasives, KNO₃ depolarizing pulpal nerves, and CPP-ACP remineralizing voids.',
        family: 'tooth-caries-crystal',
        variant: 'dentifrice-tubules',
        initialPromptHint: 'Scrub Brushing Force & Switch Active Agent (Silica / KNO₃ / CPP-ACP)',
        slider: {
          id: 'abrasion',
          label: 'Abrasive Force / Particle Size',
          unit: '%',
          min: 0,
          max: 100,
          step: 10,
          defaultValue: 35
        },
        modes: [
          { id: 'silica', label: 'Inert Silica + NaF' },
          { id: 'kno3', label: 'KNO₃ Tubule Nerve Calm' },
          { id: 'cpp-acp', label: 'CPP-ACP Remineralizer' }
        ],
        partInspectorNotes: {
          enamel: 'Enamel (20× Harder): Resists wear while softer cementum apical to CEJ develops V-shaped notches.',
          dentin: 'Dentinal Tubules: Potassium nitrate (KNO₃) penetrates tubules to depolarize sensory nerve endings.',
          lesion: 'CPP-ACP Matrix: Casein phosphopeptide–amorphous calcium phosphate replenishes lost Ca²⁺ & PO₄³⁻.'
        }
      }
    ],
    sandboxes2D: [
      {
        id: 'lec15-2d-1',
        title: 'CHX Substantivity & Enzyme Lab',
        subtitle: '0.2% vs 0.12% pharmacokinetics, GTF & PEP-PTS blockade',
        widgetKey: '15-chx',
        learningGoal: 'Compare 0.2% (10 mL) and 0.12% (15 mL) dosing, 8–12 hr release, and toothpaste-first timing.'
      },
      {
        id: 'lec15-2d-2',
        title: 'Antimicrobial Agent Comparator',
        subtitle: 'CHX · Triclosan · Essential Oils · Enzymes · Sanguinarine · Zn/Cu',
        widgetKey: '15-agents',
        learningGoal: 'Inspect modes of action, microbial spectrum, pocket depth limits, and staining mechanisms (metal sulfides).'
      },
      {
        id: 'lec15-2d-3',
        title: 'Dentifrice Formulation Workbench',
        subtitle: 'Abrasives, SLS, >40% Humectants, Pyrophosphates, Peroxide, CPP-ACP',
        widgetKey: '15-dentifrice',
        learningGoal: 'See why CaCO₃ caps soluble F⁻ at 7 ppm and how carbamide peroxide releases oxygen radicals.'
      },
      {
        id: 'lec15-2d-4',
        title: 'Cervical V-Notch & Pre-Aerosol Simulator',
        subtitle: '20× enamel-to-cementum hardness ratio & 30 s aerosol reduction',
        widgetKey: '15-abrasion',
        learningGoal: 'Test abrasive hardness/pressure at the CEJ and evaluate pre-procedural rinsing before ultrasonic scaling.'
      }
    ],
    quiz: [
      {
        id: 'lec15-q1',
        question: 'Why does calcium carbonate (chalk) in a dentifrice create a formulation issue with soluble fluoride?',
        options: [
          { id: 'a', text: 'It turns into hydrogen peroxide' },
          { id: 'b', text: 'Calcium ions react with fluoride and limit soluble fluoride up to only 7 ppm' },
          { id: 'c', text: 'It destroys sodium lauryl sulfate immediately' },
          { id: 'd', text: 'It raises pH above 12' }
        ],
        correctOptionId: 'b',
        explanation: 'Calcium carbonate is an effective abrasive, but calcium ions limit soluble fluoride in toothpaste up to 7 ppm; silicas are chemically inert and compatible.'
      },
      {
        id: 'lec15-q2',
        question: 'How does potassium nitrate (KNO₃) in desensitizing dentifrices reduce thermal sensitivity?',
        options: [
          { id: 'a', text: 'It melts hydroxyapatite crystals on the surface' },
          { id: 'b', text: 'It penetrates dentinal tubules and depolarizes sensory nerve endings at the dentin–pulpal interface' },
          { id: 'c', text: 'It dissolves calculus with zinc citrate' },
          { id: 'd', text: 'It forms metal sulfides inside the pellicle' }
        ],
        correctOptionId: 'b',
        explanation: 'Potassium nitrate penetrates through dentinal tubules to depolarize sensory nerve endings at the dentin–pulpal interface.'
      },
      {
        id: 'lec15-q3',
        question: 'What is the active release duration (substantivity) of Chlorhexidine after binding to oral surfaces?',
        options: [
          { id: 'a', text: '30 seconds' },
          { id: 'b', text: '1 to 2 hours' },
          { id: 'c', text: '8 to 12 hours' },
          { id: 'd', text: '7 days' }
        ],
        correctOptionId: 'c',
        explanation: 'Cationic CHX binds to hydroxyapatite, pellicle, and mucosa and is slowly released in active form over 8 to 12 hours.'
      }
    ]
  },
  {
    id: 'lec-16',
    number: 16,
    shortLabel: 'Lec 16',
    title: 'Oral Hygiene Measures (Mechanical Plaque Control)',
    arabicTitle: 'إجراءات نظافة الفم (السيطرة الميكانيكية على اللويحة السنية)',
    lecturer: 'Dr. Nada Jafer Radhi',
    sourceLabel: 'Lecture 7 / 5th Stage · Mechanical Plaque Control',
    pdfPath: './assets/aistudio/lec_16_179ebe1d.pdf',
    category: 'Mechanical Plaque Control',
    objectives: [
      'Identify toothbrush parts (handle, head, tufts, shank), nylon bristle specs (≤0.23 mm diameter, 10× flex vs natural), and 3-month replacement care.',
      'Demonstrate and compare the 8 manual toothbrushing methods (Bass, Modified Bass, Stillman, Modified Stillman, Charters, Scrub, Roll, Fones, Leonard Vertical).',
      'Compare powered (3,800–7,600 vs 40,000 pulses/min), sonic (200–400 Hz), ultrasonic (1.6 MHz), and ionic toothbrushes.',
      'Select appropriate interdental and adjunct aids (floss, triangular wooden tips, interdental brushes, Miswak, oral irrigators, tongue cleaners).'
    ],
    keyConcepts: [
      {
        id: 'lec16-k1',
        title: 'Bass & Modified Bass (45° Apical)',
        metric: '~20 Back-Forth Strokes',
        summary: 'Most widely accepted method: bristles at 45° to gingiva clean beneath height of contour & sulcus; Modified Bass adds an occlusal/incisal sweep.'
      },
      {
        id: 'lec16-k2',
        title: 'Charters vs Stillman vs Scrub',
        metric: '45° Occlusal vs 90°',
        summary: 'Charters angles 45° toward occlusal surface (post-periodontal surgery/ortho); Modified Stillman protects progressing recession; 90° Scrub causes cervical abrasion.'
      },
      {
        id: 'lec16-k3',
        title: 'Sonic, Ultrasonic & Ionic',
        metric: '200–400 Hz · 1.6 MHz',
        summary: 'Powered brushes match manual efficacy overall; ultrasonic (1.6 MHz) disrupts bacterial cell walls; ionic brushes alter tooth surface charge to repel plaque.'
      },
      {
        id: 'lec16-k4',
        title: 'Embrasure-Matched Aids',
        metric: 'Papilla vs Furcation',
        summary: 'Intact papilla → dental floss; wide space/furcation → interdental brush; wooden tip triangle base toward gingiva; Miswak releases F⁻, Ca, P + antimicrobials.'
      }
    ],
    clinicalCaution:
      'Never apply heavy pressure on powered toothbrush bristles; excessive pressure with hard bristles and horizontal scrubbing causes acute gingival lacerations, recession, and cervical abrasion.',
    sandboxes3D: [
      {
        id: 'lec16-3d-1',
        title: '3D Toothbrushing Kinematics & Bristle Angle Lab',
        subtitle: 'Live 45° Sulcular, 45° Occlusal, and 90° Horizontal Motion Simulator',
        learningGoal: 'Switch among Bass, Modified Bass, Modified Stillman, Charters, Scrub, Roll, Fones, and Vertical methods to see exact bristle angulation on gingiva and enamel.',
        family: 'hygiene-ergonomics',
        variant: 'brushing-kinematics',
        initialPromptHint: 'Select Brushing Method & Scrub Bristle Angle (0°–90°) or Stroke Speed',
        slider: {
          id: 'angle',
          label: 'Bristle Angle to Long Axis',
          unit: '°',
          min: 15,
          max: 90,
          step: 5,
          defaultValue: 45
        },
        secondarySlider: {
          id: 'pressure',
          label: 'Brush Pressure',
          unit: '%',
          min: 10,
          max: 100,
          step: 10,
          defaultValue: 30
        },
        modes: [
          { id: 'bass', label: 'Bass / Mod. Bass (45° Apical)' },
          { id: 'charters', label: 'Charters (45° Occlusal)' },
          { id: 'scrub', label: 'Horizontal Scrub (90°)' }
        ],
        partInspectorNotes: {
          bristles: 'Nylon Filaments (≤0.23 mm): Rounded ends flex 10× more than hog bristles; replace every 3 months.',
          sulcus: 'Gingival Sulcus Target: 45° Bass angle penetrates beneath the height of contour for plaque removal.',
          cervical: 'Abrasion Zone: 90° horizontal scrub + high pressure + hard bristles erode cervical cementum.'
        }
      },
      {
        id: 'lec16-3d-2',
        title: '3D Interdental Embrasure & Adjuncts Explorer',
        subtitle: 'Dental Floss, Triangular Wooden Tip, Interdental Brush & Miswak',
        learningGoal: 'Adjust interdental papilla height from intact to open furcation and place the correct interdental aid in 3D space.',
        family: 'hygiene-ergonomics',
        variant: 'interdental-embrasure',
        initialPromptHint: 'Adjust Papilla Recession & Switch Interdental Aid to inspect contact fit',
        slider: {
          id: 'embrasure',
          label: 'Embrasure Opening / Recession',
          unit: '%',
          min: 0,
          max: 100,
          step: 10,
          defaultValue: 40
        },
        modes: [
          { id: 'floss', label: 'Dental Floss (Intact Papilla)' },
          { id: 'woodtip', label: 'Wooden Tip (Base to Gingiva)' },
          { id: 'idbrush', label: 'Interdental Brush (Furcation)' }
        ],
        partInspectorNotes: {
          papilla: 'Type of Gingival Embrasure: Dictates whether floss (closed) or interdental brush (wide/furcation) fits safely.',
          wooden: 'Triangular Wooden Tip: Base of triangle faces gingiva; sides contact proximal enamel surfaces.',
          tongue: 'Tongue Dorsum: Papillated crypts act as a bacterial reservoir that can reinfect periodontal pockets.'
        }
      }
    ],
    sandboxes2D: [
      {
        id: 'lec16-2d-1',
        title: 'Toothbrush Anatomy & Nylon Spec Lab',
        subtitle: 'Handle, Shank, Head, Tufts · ≤0.23 mm Nylon vs Hog Hair',
        widgetKey: '16-brush-specs',
        learningGoal: 'Inspect the 4 parts of a manual brush, systematic arch overlap sequence, and 3-month storage rules.'
      },
      {
        id: 'lec16-2d-2',
        title: '8 Toothbrushing Methods Comparator',
        subtitle: 'Angle, Stroke Direction, Target Patient & Abrasion Risk',
        widgetKey: '16-methods',
        learningGoal: 'Compare Bass, Modified Bass, Stillman, Modified Stillman, Charters, Scrub, Roll, Fones, and Leonard.'
      },
      {
        id: 'lec16-2d-3',
        title: 'Powered, Sonic, Ultrasonic & Ionic Lab',
        subtitle: '3,800–7,600 vs 40,000 pulses/min · 200–400 Hz vs 1.6 MHz',
        widgetKey: '16-powered',
        learningGoal: 'Visualize mechanical oscillation, acoustic bacterial wall disruption, and ionic charge repulsion.'
      },
      {
        id: 'lec16-2d-4',
        title: 'Interdental & Adjunct Decision Matrix',
        subtitle: 'Floss · Wooden Tip · Interdental Brush · Miswak · Irrigator · Tongue',
        widgetKey: '16-interdental',
        learningGoal: 'Select the optimal interdental aid by embrasure type, alignment, furcation, and appliances.'
      }
    ],
    quiz: [
      {
        id: 'lec16-q1',
        question: 'In the Charters toothbrushing method, how are the bristles angled relative to the tooth?',
        options: [
          { id: 'a', text: 'At 45° apically into the gingival sulcus' },
          { id: 'b', text: 'At 45° toward the occlusal or incisal surface, touching the free gingival margin' },
          { id: 'c', text: 'At 90° with vigorous horizontal strokes' },
          { id: 'd', text: 'Circular motion with teeth clenched' }
        ],
        correctOptionId: 'b',
        explanation: 'Charters places bristles at a 45° angle toward the occlusal/incisal surface and is indicated for healing surgical areas, ortho devices, and under pontic/abutment teeth.'
      },
      {
        id: 'lec16-q2',
        question: 'How should a triangular wooden tip be oriented in the interdental space?',
        options: [
          { id: 'a', text: 'Apex pointing toward the gingiva' },
          { id: 'b', text: 'Base of the triangle toward the gingiva, with sides contacting proximal surfaces' },
          { id: 'c', text: 'Inserted vertically from the occlusal surface' },
          { id: 'd', text: 'Only used on the dorsum of the tongue' }
        ],
        correctOptionId: 'b',
        explanation: 'Wooden tips are placed so the base of the triangle rests toward the gingiva and the two sides contact the proximal surfaces.'
      },
      {
        id: 'lec16-q3',
        question: 'How does an ionic toothbrush aim to disrupt dental plaque attachment?',
        options: [
          { id: 'a', text: 'By vibrating at 1.6 MHz ultrasonic frequency' },
          { id: 'b', text: 'By imparting an electrical charge (influx of positive ions) so similarly charged plaque is repelled toward negatively charged bristles' },
          { id: 'c', text: 'By releasing calcium carbonate abrasives' },
          { id: 'd', text: 'By sweeping at 40,000 pulses/min' }
        ],
        correctOptionId: 'b',
        explanation: 'An ionic toothbrush changes the tooth surface charge via positive ions, repelling similarly charged plaque toward the negatively charged brush bristles.'
      }
    ]
  },
  {
    id: 'lec-17',
    number: 17,
    shortLabel: 'Lec 17',
    title: 'Oral Immune System',
    arabicTitle: 'الجهاز المناعي الفموي',
    lecturer: 'Dr. Nada Jafer Radhi',
    sourceLabel: 'Lecture 6 / 5th Stage · Host Immunity',
    pdfPath: './assets/aistudio/lec_17_e85e8b17.pdf',
    category: 'Host Defense & Immunology',
    objectives: [
      'Categorize the 5 organic salivary molecule groups (amylase, mucins, phosphoproteins, glycoproteins, immunoglobulins) and innate vs acquired defense.',
      'Explain non-specific salivary defenses: Lysozyme (muramidase), Peroxidase (H₂O₂ + SCN⁻ → OSCN⁻), Lactoferrin (Fe³⁺ nutritional immunity), Mucins, Statherin, PRPs, Histatins, β₂m, Fibronectin.',
      'Contrast Secretory IgA (dimeric + J chain + Secretory Component) with Serum IgG (75% serum, placental transfer, GCF transudation, opsonization).',
      'Trace caries vaccine strategies (1930s Lactobacilli → 1960 S. mutans, parenteral IgG vs salivary S-IgA vs passive oral antibody).'
    ],
    keyConcepts: [
      {
        id: 'lec17-k1',
        title: 'Peroxidase & Lactoferrin',
        metric: 'OSCN⁻ & Fe³⁺ Trap',
        summary: 'Parotid/submandibular peroxidase converts H₂O₂ + SCN⁻ into hypothiocyanite (OSCN⁻), blocking bacterial glycolysis. Lactoferrin chelates Fe³⁺ (nutritional immunity).'
      },
      {
        id: 'lec17-k2',
        title: 'Statherin & PRPs (25–30%)',
        metric: 'Ca-PO₄ Supersaturation',
        summary: 'Prevent spontaneous calcium phosphate precipitation in ducts and on enamel while forming the initial acquired pellicle (PRPs = 25–30% of salivary proteins).'
      },
      {
        id: 'lec17-k3',
        title: 'S-IgA vs IgG Proportions',
        metric: 'IgA > IgG > IgM > IgD > IgE',
        summary: 'Dimeric S-IgA (with J chain & SC) blocks bacterial adhesins and is anti-inflammatory in gingiva; monomeric serum IgG enters via GCF and promotes opsonization/inflammation.'
      },
      {
        id: 'lec17-k4',
        title: 'Caries Immunization Routes',
        metric: 'S. mutans Target',
        summary: 'GTF, cell wall proteins, or whole cells tested via parenteral subcutaneous IgG, salivary gland S-IgA stimulation, or passive oral antibodies.'
      }
    ],
    clinicalCaution:
      'Oral disease arises when microbial challenge exceeds host defense and repair capacity. IgA deficiency is the most common immunoglobulin deficiency and is associated with autoimmune disorders such as rheumatoid arthritis and lupus.',
    sandboxes3D: [
      {
        id: 'lec17-3d-1',
        title: '3D Salivary Innate Defense Chamber',
        subtitle: 'Lysozyme Muramidase, Peroxidase OSCN⁻ & Lactoferrin Fe³⁺ Chelation',
        learningGoal: 'Activate non-specific salivary molecules in 3D space to see bacterial cell wall lysis, H₂O₂ detoxification into OSCN⁻, and ferric iron sequestration.',
        family: 'biofilm-microbiology',
        variant: 'innate-defense',
        initialPromptHint: 'Select Defense System & Adjust Salivary Concentration to observe pathogen blockade',
        slider: {
          id: 'concentration',
          label: 'Salivary Defense Concentration',
          unit: '%',
          min: 10,
          max: 100,
          step: 10,
          defaultValue: 75
        },
        modes: [
          { id: 'lysozyme', label: 'Lysozyme (Cell Wall Lysis)' },
          { id: 'peroxidase', label: 'Peroxidase (H₂O₂+SCN⁻→OSCN⁻)' },
          { id: 'lactoferrin', label: 'Lactoferrin (Fe³⁺ Trap)' }
        ],
        partInspectorNotes: {
          enzyme: 'Lysozyme: Cationic protein present even in newborns; hydrolyzes bacterial cell walls and activates autolysins.',
          oscn: 'Hypothiocyanite (OSCN⁻): Protects host cells from H₂O₂ and blocks bacterial energy/acid production.',
          iron: 'Nutritional Immunity: Lactoferrin binds Fe³⁺; unbound LF is directly bactericidal to S. mutans.'
        }
      },
      {
        id: 'lec17-3d-2',
        title: '3D S-IgA Dimer vs Serum IgG Opsonization Model',
        subtitle: 'Mucous Adhesin Blockade & Gingival Crevicular Transudation',
        learningGoal: 'Switch between healthy S-IgA dimeric surface exclusion and inflamed-gingiva IgG GCF transudation to compare anti-inflammatory vs opsonizing pathways.',
        family: 'biofilm-microbiology',
        variant: 'iga-vs-igg',
        initialPromptHint: 'Toggle Healthy Saliva (S-IgA) vs Gingival Inflammation (IgG via GCF)',
        slider: {
          id: 'inflammation',
          label: 'Gingival Inflammation / GCF Flow',
          unit: '%',
          min: 0,
          max: 100,
          step: 10,
          defaultValue: 25
        },
        modes: [
          { id: 'siga', label: 'Secretory IgA Dimer + SC' },
          { id: 'igg', label: 'Serum IgG via GCF' },
          { id: 'vaccine', label: 'Caries Vaccine Antigen Binding' }
        ],
        partInspectorNotes: {
          siga: 'Secretory IgA: Dimeric IgA + J chain + Secretory Component; blocks adhesins & neutralizes negative bacterial charge.',
          igg: 'Serum IgG: Monomeric (75% of serum Ig); crosses placenta; induces gingival inflammation and opsonizes bacteria.',
          proportions: 'Salivary Ig Hierarchy: IgA > IgG > IgM > IgD > IgE.'
        }
      }
    ],
    sandboxes2D: [
      {
        id: 'lec17-2d-1',
        title: 'Innate Salivary Proteins Matrix',
        subtitle: 'LZ · Peroxidase · LF · Mucins · Statherin · PRPs · Histatins · β₂m',
        widgetKey: '17-innate',
        learningGoal: 'Explore glandular origin, target mechanism, and whether each factor promotes or inhibits bacterial adhesion.'
      },
      {
        id: 'lec17-2d-2',
        title: 'Peroxidase & Iron Reaction Simulator',
        subtitle: 'H₂O₂ + SCN⁻ → OSCN⁻ & Lactoferrin Fe³⁺ Chelation',
        widgetKey: '17-peroxidase',
        learningGoal: 'Adjust bacterial H₂O₂ and salivary SCN⁻ to see plaque acid suppression and host cell protection.'
      },
      {
        id: 'lec17-2d-3',
        title: 'S-IgA vs IgG Structural & Functional Lab',
        subtitle: 'Monomer vs Dimer+J+SC · Anti-inflammatory vs Opsonization',
        widgetKey: '17-iga-igg',
        learningGoal: 'Compare molecular structure, source (glands vs serum/GCF), and action on tooth surfaces and gingiva.'
      },
      {
        id: 'lec17-2d-4',
        title: 'Caries Vaccine & Immunization Explorer',
        subtitle: '1930s Lactobacilli → 1960 S. mutans · 3 Delivery Routes',
        widgetKey: '17-vaccine',
        learningGoal: 'Trace parenteral subcutaneous IgG, salivary gland S-IgA, and passive oral antibody pathways.'
      }
    ],
    quiz: [
      {
        id: 'lec17-q1',
        question: 'Which enzyme system in parotid and submandibular saliva converts H₂O₂ and thiocyanate (SCN⁻) into hypothiocyanite (OSCN⁻)?',
        options: [
          { id: 'a', text: 'Amylase' },
          { id: 'b', text: 'Salivary Peroxidase system' },
          { id: 'c', text: 'Lysozyme' },
          { id: 'd', text: 'Statherin' }
        ],
        correctOptionId: 'b',
        explanation: 'Salivary peroxidase (from parotid and submandibular acinar cells, not minor glands) catalyzes H₂O₂ + SCN⁻ → OSCN⁻, protecting host cells and inhibiting plaque acid production.'
      },
      {
        id: 'lec17-q2',
        question: 'What is the structural composition of Secretory IgA (S-IgA) in saliva compared to serum IgA?',
        options: [
          { id: 'a', text: 'Monomeric IgA only' },
          { id: 'b', text: 'Dimeric IgA associated with a J chain and a Secretory Component (SC)' },
          { id: 'c', text: 'Pentameric IgM bound to lactoferrin' },
          { id: 'd', text: 'Free light chains without heavy chains' }
        ],
        correctOptionId: 'b',
        explanation: 'While serum IgA is mainly monomeric, salivary S-IgA consists of dimeric IgA joined by a J chain and a Secretory Component (SC).'
      },
      {
        id: 'lec17-q3',
        question: 'What is the key role of Statherin and Proline-Rich Proteins (PRPs) in saliva?',
        options: [
          { id: 'a', text: 'Lyse Gram-positive cell walls via muramidase activity' },
          { id: 'b', text: 'Prevent spontaneous calcium phosphate precipitation in ducts and tooth surfaces to maintain supersaturation' },
          { id: 'c', text: 'Cross the placenta to protect newborns' },
          { id: 'd', text: 'Convert lactic acid into weaker propionic acid' }
        ],
        correctOptionId: 'b',
        explanation: 'Statherin and PRPs inhibit spontaneous calcium phosphate precipitation in salivary ducts and oral fluid while maintaining mineral supersaturation.'
      }
    ]
  }
];
