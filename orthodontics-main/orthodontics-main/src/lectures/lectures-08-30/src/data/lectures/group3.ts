import { LectureDefinition } from '../../types/lecture';

export const LECTURES_GROUP_3: LectureDefinition[] = [
  // =========================================================================
  // LECTURE 20: CLEFT LIP AND PALATE
  // =========================================================================
  {
    id: 'lecture-20',
    number: 20,
    tabLabel: 'Lec 20 · Cleft Lip & Palate',
    title: 'Cleft Lip and Palate: Epidemiology, Embryology & Features',
    pdfFile: 'ortho__20__5bfce389.pdf',
    pdfHeaderNote: 'Year 5 Lecture 20',
    instructor: 'Prof. Dr. Ali I. Al-Bustani',
    module: 'craniofacial-anomalies',
    moduleLabel: 'Cleft & Malocclusions',
    objectives: [
      'Compare incidence, sex predilection, laterality, and syndromic associations of CLP vs isolated CP.',
      'Explain normal lip (week 6 IUL) and palatal shelf flip-up/fusion (week 8 IUL) and the 4 embryonic failure mechanisms.',
      'Identify arch collapse patterns and lateral incisor dental anomalies across Lip-only, Lip+Alveolus, Complete CLP, and CP-only.',
    ],
    keyConcepts: [
      {
        id: 'l20-c1',
        title: 'CLP vs Isolated Secondary Palate CP',
        summary:
          'CLP (~1 in 700 Caucasians, male > female, left > right, ~40% family history) vs Isolated CP (~1 in 2000, female > male due to later palatal elevation, ~20% family history; Down, Treacher–Collins, Pierre–Robin, Klippel–Feil).',
        metrics: ['CLP 1:700 (M>F)', 'Isolated CP 1:2000 (F>M)'],
      },
      {
        id: 'l20-c2',
        title: 'Week 6 & Week 8 Embryology (4 Failure Modes)',
        summary:
          'Upper lip fuses ~6 wks IUL; palatal shelves flip from vertical to horizontal and fuse ~8 wks IUL. Failure of shelf formation, elevation, growth, or fusion produces cleft palate. Risk factors: anticonvulsants, folate deficiency, maternal smoking.',
        metrics: ['Lip: Wk 6 IUL', 'Palate: Wk 8 IUL'],
      },
      {
        id: 'l20-c3',
        title: 'Dental & Skeletal Cleft Presentation',
        summary:
          'Unilateral CLP collapses both segments inward (worse on cleft lesser segment); Bilateral CLP leaves both lateral segments collapsed behind a rotated prominent premaxilla; lateral incisor may be absent, peg, hypoplastic, or twin conical teeth.',
        metrics: ['Lesser Segment Collapse', '65% of Head/Neck Anomalies'],
      },
    ],
    sandboxes3D: [
      {
        id: 'l20-3d-embryology',
        title: '3D Embryonic Palatal Shelf Elevation Simulator (6–8 Wks IUL)',
        subtitle: 'Scrub gestational week and trigger Figure 1 embryonic failures (Formation, Elevation, Growth, Fusion).',
        sceneKind: 'embryology-eruption',
        mode: 'palatal-shelves',
        cameraPreset: { position: [0, 1.2, 6.2], target: [0, 0.2, 0] },
        controls: [
          { type: 'slider', id: 'gestationalWeek', label: 'Gestational Age', min: 6.0, max: 9.0, step: 0.1, unit: 'wks', defaultValue: 7.4 },
          {
            type: 'select',
            id: 'embryoDefect',
            label: 'Embryonic Mechanism (Fig 1)',
            options: [
              { value: 'normal', label: 'Normal Shelf Flip-Up & Fusion' },
              { value: 'formation', label: 'A: Failure of Shelf Formation' },
              { value: 'elevation', label: 'B: Failure of Shelf Elevation (Tongue Block)' },
              { value: 'growth', label: 'C: Failure of Shelf Growth' },
              { value: 'fusion', label: 'D: Failure of Mesenchymal Fusion' },
            ],
            defaultValue: 'normal',
          },
        ],
        presets: [
          { id: 'normal-fused', label: 'Normal Fusion (Wk 8.5)', values: { gestationalWeek: 8.6, embryoDefect: 'normal' } },
          { id: 'elevation-fail', label: 'Pierre Robin Elevation Block', values: { gestationalWeek: 8.5, embryoDefect: 'elevation' } },
          { id: 'fusion-fail', label: 'Midline Fusion Failure', values: { gestationalWeek: 8.6, embryoDefect: 'fusion' } },
        ],
        clinicalNote:
          'Females experience later transposition of the palatal shelves from vertical to horizontal, widening the vulnerability window for environmental insults (e.g., maternal smoking, anticonvulsants) in isolated CP.',
      },
      {
        id: 'l20-3d-cleft-arch',
        title: '3D Cleft Maxillary Arch Collapse & Premaxillary Protrusion',
        subtitle: 'Inspect inward lateral segment collapse and alveolar defect anatomy.',
        sceneKind: 'arch-occlusion',
        mode: 'cleft-palate',
        cameraPreset: { position: [0, 6.8, 4.2], target: [0, 0, 0] },
        controls: [
          { type: 'slider', id: 'cleftGapMm', label: 'Alveolar Cleft Width & Collapse', min: 0, max: 6, step: 0.5, unit: 'mm', defaultValue: 4.0 },
          { type: 'toggle', id: 'boneGraft', label: 'Show Alveolar Cancellous Bridge', defaultValue: false },
          { type: 'slider', id: 'expansionMm', label: 'Pre-Graft Quad Helix Width', min: -3, max: 4, step: 0.5, unit: 'mm', defaultValue: -2.0 },
        ],
        presets: [
          { id: 'collapsed-clp', label: 'Collapsed Lesser Segment', values: { cleftGapMm: 4.5, boneGraft: false, expansionMm: -2.0 } },
          { id: 'expanded-ready', label: 'Expanded for Bone Graft', values: { cleftGapMm: 3.5, boneGraft: true, expansionMm: 3.0 } },
        ],
        clinicalNote:
          'Unilateral CLP demonstrates inward rotation/collapse of the lesser segment; bilateral CLP collapses both lateral segments behind a forward-rotated premaxilla.',
      },
    ],
    sandboxes2D: [
      {
        kind: 'calculator',
        id: 'l20-2d-risk',
        title: 'Cleft Recurrence Genetic Risk Calculator (Box 1)',
        subtitle: 'Explore recurrence probabilities for CLP vs Isolated Secondary Palate Cleft.',
        calculatorType: 'cleft-genetic-risk',
        description: 'Exact genetic recurrence risks reproduced from Lecture 20 Box 1.',
      },
      {
        kind: 'diagram',
        id: 'l20-2d-anatomy',
        title: 'Interactive Cleft Classification & Segmental Effects Diagram',
        subtitle: 'Compare Unilateral CLP, Bilateral CLP, and Isolated Secondary Palate clefts.',
        diagramType: 'cleft-classification',
        modes: [
          {
            id: 'unilateral',
            label: 'Unilateral Complete CLP',
            visualPreset: 'unilateral',
            summary: 'Cleft traverses upper lip, alveolus (lateral incisor zone), and primary/secondary palate; both segments collapse inward anteriorly (worse on cleft lesser segment).',
            metrics: [{ label: 'Laterality', value: 'Left > Right' }, { label: 'Lateral Incisor', value: 'Absent / Peg / Twin' }],
          },
          {
            id: 'bilateral',
            label: 'Bilateral Complete CLP',
            visualPreset: 'bilateral',
            summary: 'Premaxilla rotates anteriorly while both left and right posterior lateral maxillary segments collapse medially behind it.',
            metrics: [{ label: 'Premaxilla', value: 'Rotated Forward' }, { label: 'Lat. Segments', value: 'Bilateral Collapse' }],
          },
          {
            id: 'cp-only',
            label: 'Isolated Secondary Palate',
            visualPreset: 'cp-only',
            summary: 'Involves hard/soft palate posterior to incisive foramen (from bifid uvula/submucous cleft to complete); posterior arch often widens while profile is concave/retrognathic.',
            metrics: [{ label: 'Incidence', value: '~1 in 2000' }, { label: 'Face Trend', value: 'Retrognathic Mx/Mn' }],
          },
        ],
        hotspots: [
          { id: 'cl1', label: 'Premaxilla / U2', x: 50, y: 24, title: 'Cleft-Site Lateral Incisor', detail: 'May show congenital absence, microdontia/peg shape, enamel hypoplasia, or duplication (two small conical teeth flanking the cleft).', metric: 'Alveolar Zone' },
          { id: 'cl2', label: 'Incisive Foramen', x: 50, y: 38, title: 'Primary vs Secondary Boundary', detail: 'Separates primary palate (lip & premaxilla) from secondary palate (hard & soft palate).', metric: 'Week 6 vs Wk 8' },
          { id: 'cl3', label: 'Cleft Team', x: 74, y: 66, title: 'Centralized Multidisciplinary Care', detail: 'Requires cleft surgeon, orthodontist, SLP, cleft nurse, ENT, pediatrician, pediatric/restorative dentists, audiologist, geneticist, psychologist.', metric: '4 Core Goals' },
        ],
      },
      {
        kind: 'compare',
        id: 'l20-2d-compare',
        title: 'CLP vs Isolated Secondary Palate CP Differential Matrix',
        subtitle: 'Contrast epidemiology, genetics, sex distribution, and syndromes.',
        items: [
          {
            id: 'clp',
            label: 'Cleft Lip ± Palate (CLP)',
            category: 'Primary + Secondary Palate',
            mechanism: 'Failure of fusion of maxillary & medial nasal processes (~6 wks IUL), often impairing subsequent palatal shelf closure.',
            indications: ['Prevalence ~1 in 700 Caucasians', 'Males affected more often than females', 'Left side more common than right (~40% family history)'],
            limitations: ['Both parents affected → 3 in 5 (60%) first-child risk', 'Unaffected parents + 1 child → 1 in 25 (4%)'],
            metrics: [{ label: 'Prevalence', value: '1 : 700' }, { label: 'Sex', value: 'Male > Female' }],
          },
          {
            id: 'cp',
            label: 'Isolated Cleft Palate (CP)',
            category: 'Secondary Palate Only',
            mechanism: 'Disruption of palatal shelf formation, elevation, growth, or fusion (~8 wks IUL).',
            indications: ['Prevalence ~1 in 2,000 births', 'Females affected more often than males', '~20% family history; unaffected parents + 1 child → 1 in 80'],
            limitations: ['More often syndromic (Pierre Robin, Treacher–Collins, Down, Klippel–Feil)', 'Submucous cleft may hide under intact mucosa (bifid uvula clue)'],
            metrics: [{ label: 'Prevalence', value: '1 : 2000' }, { label: 'Sex', value: 'Female > Male' }],
          },
        ],
      },
      {
        kind: 'quiz',
        id: 'l20-2d-quiz',
        title: 'Cleft Lip & Palate Knowledge Check',
        subtitle: 'Verify embryologic timing, genetic recurrence risks, and dental anomalies.',
        questions: [
          {
            id: 'l20-q1',
            stem: 'According to Box 1, if both parents are unaffected and already have ONE child with cleft lip and palate, what is the recurrence risk for the next child?',
            options: [
              { id: 'a', text: '1 in 25 (4%)', isCorrect: true, rationale: 'Box 1 values: Unaffected parents + 1 child = 1 in 25 (4%); 1 parent = 1 in 50 (2%); 1 parent + 1 child = 1 in 10 (10%); both parents = 3 in 5 (60%).' },
              { id: 'b', text: '1 in 80', isCorrect: false, rationale: '1 in 80 is the recurrence risk for isolated secondary palate cleft (CP).' },
              { id: 'c', text: '3 in 5 (60%)', isCorrect: false, rationale: '60% applies when BOTH parents are affected.' },
            ],
          },
          {
            id: 'l20-q2',
            stem: 'Why is isolated cleft of the secondary palate more common in FEMALE fetuses than males?',
            options: [
              { id: 'a', text: 'Palatal shelf elevation ("flip-up") occurs later in females, extending exposure to insults while the face widens', isCorrect: true, rationale: 'Delayed shelf transposition in female embryos widens the teratogenic susceptibility window.' },
              { id: 'b', text: 'Upper lip fuses at week 14 exclusively in females', isCorrect: false, rationale: 'Upper lip fusion occurs around week 6 IUL.' },
              { id: 'c', text: 'Females lack a nasal septum', isCorrect: false, rationale: 'Secondary palate cleft relates to shelf timing and teratogens.' },
            ],
          },
          {
            id: 'l20-q3',
            stem: 'Which facial cleft anomaly occurs at the junction of the maxillary and mandibular prominences?',
            options: [
              { id: 'a', text: 'Macrostomia', isCorrect: true, rationale: 'Lecture 20 defines macrostomia as a defect at the junction of maxillary and mandibular prominences (oblique facial clefts involve maxillary + lateral nasal/maxillary centers).' },
              { id: 'b', text: 'Bifid uvula', isCorrect: false, rationale: 'Bifid uvula is the mildest form of isolated secondary palate cleft.' },
              { id: 'c', text: 'Gemination', isCorrect: false, rationale: 'Gemination is an odontogenic tooth-germ division anomaly.' },
            ],
          },
        ],
      },
    ],
    references: [
      'Prof. Dr. Ali I. Al-Bustani — Cleft Lip and Palate (Year 5 Lecture 20, University of Baghdad).',
    ],
    clinicalReviewNote: 'Genetic counseling figures are population reference statistics from Lecture 20 and must be personalized by a clinical geneticist.',
  },

  // =========================================================================
  // LECTURE 21: TREATMENT OF CLEFT LIP AND PALATE
  // =========================================================================
  {
    id: 'lecture-21',
    number: 21,
    tabLabel: 'Lec 21 · Cleft Treatment',
    title: 'Treatment of Cleft Lip and Palate (Birth to Young Adulthood)',
    pdfFile: 'ortho__21__d2a5e4b6.pdf',
    pdfHeaderNote: 'Year 5 Lecture 21',
    instructor: 'Prof. Dr. Ali I. Al-Bustani',
    module: 'craniofacial-anomalies',
    moduleLabel: 'Cleft & Malocclusions',
    objectives: [
      'Coordinate birth feeding bottles, CLAPA counseling, and controversial presurgical orthopaedics.',
      'Specify surgical timings (Lip repair 3–6 mo Rule of 10s, Palatoplasty 9–12 mo, Pharyngoplasty ~4 yr) and scar-induced maxillary growth restriction.',
      'Execute mixed-dentition Quad Helix expansion and 8–10 yr Secondary Alveolar Bone Grafting (SABG) before canine eruption.',
    ],
    keyConcepts: [
      {
        id: 'l21-c1',
        title: 'Infancy Surgery Timing & Growth Scarring',
        summary:
          'Lip repair at 3–6 mo ("Rule of 10s": 10 wks, 10 lbs, Hb 10%); Palatoplasty at 9–12 mo balancing speech vs maxillary scarring (midline scar → crossbite; tuberosity scar tethers maxilla to sphenoid → Class III).',
        metrics: ['Lip: 3–6 mo', 'Palate: 9–12 mo'],
      },
      {
        id: 'l21-c2',
        title: 'Speech (VPI) & Middle Ear Care',
        summary:
          'Velopharyngeal insufficiency (hypernasality, nasal escape on p/k/t) repaired around age 4 via re-repair or pharyngoplasty. Eustachian dysfunction → otitis media → audiologist & ENT grommets.',
        metrics: ['VPI Repair ~4 yr', 'ENT Grommets'],
      },
      {
        id: 'l21-c3',
        title: 'Secondary Alveolar Bone Grafting (8–10 yr)',
        summary:
          'Quad Helix expands collapsed cleft maxilla BEFORE iliac-crest cancellous bone grafting at age 8–10 yr (canine root 2/3 formed); never move teeth into un-grafted cleft bone!',
        metrics: ['SABG Age 8–10 yr', 'Canine Root 2/3'],
      },
    ],
    sandboxes3D: [
      {
        id: 'l21-3d-sabg',
        title: '3D Mixed Dentition Quad Helix & Secondary Alveolar Bone Graft',
        subtitle: 'Expand the collapsed arch, place the iliac cancellous graft (8–10y), then guide canine eruption.',
        sceneKind: 'arch-occlusion',
        mode: 'cleft-sabg',
        cameraPreset: { position: [0, 5.8, 5.0], target: [0, 0.2, 0.5] },
        controls: [
          { type: 'slider', id: 'cleftGapMm', label: 'Residual Alveolar Cleft Defect', min: 0, max: 5, step: 0.5, unit: 'mm', defaultValue: 3.5 },
          { type: 'slider', id: 'expansionMm', label: 'Pre-Graft Quad Helix Expansion', min: -2, max: 5, step: 0.5, unit: 'mm', defaultValue: 3.0 },
          { type: 'toggle', id: 'applianceActive', label: 'Show Quad Helix / Palatal Arch', defaultValue: true },
          { type: 'toggle', id: 'boneGraft', label: 'Place Iliac Cancellous Graft (SABG)', defaultValue: true },
          { type: 'slider', id: 'canineDisplace', label: 'Canine Guidance into Graft', min: -0.8, max: 0, step: 0.1, unit: '', defaultValue: -0.3 },
          { type: 'slider', id: 'tractionProgress', label: 'Canine Eruption into Grafted Site', min: 0, max: 100, step: 10, unit: '%', defaultValue: 70 },
        ],
        presets: [
          { id: 'pre-graft', label: '1. Expand w/ Quad Helix', values: { cleftGapMm: 4.0, expansionMm: 3.5, applianceActive: true, boneGraft: false, canineDisplace: -0.6, tractionProgress: 10 } },
          { id: 'post-sabg', label: '2. Post-SABG Canine Erupts', values: { cleftGapMm: 3.0, expansionMm: 3.5, applianceActive: true, boneGraft: true, canineDisplace: -0.2, tractionProgress: 90 } },
        ],
        clinicalNote:
          'Never push incisors into an ungrafted bony cleft defect; complete iliac-crest cancellous bone grafting at age 8–10 yr (2/3 canine root) first so teeth erupt and move safely through solid bone.',
      },
      {
        id: 'l21-3d-growth',
        title: '3D Post-Palatoplasty Maxillary Tethering & Distraction / LeFort I',
        subtitle: 'Visualize Class III midfacial retrusion from tuberosity scarring and osteogenic distraction advancement.',
        sceneKind: 'craniofacial-ceph',
        mode: 'cleft-orthognathic',
        cameraPreset: { position: [0.4, 0.7, 7.5], target: [0.9, -0.2, 0] },
        controls: [
          { type: 'slider', id: 'anbDeg', label: 'Maxillary Retrognathia (ANB)', min: -6, max: 3, step: 0.5, unit: '°', defaultValue: -3.5 },
          { type: 'slider', id: 'leFortAdvMm', label: 'Distraction / LeFort I Advancement', min: 0, max: 10, step: 1, unit: 'mm', defaultValue: 0 },
        ],
        presets: [
          { id: 'tethered-mx', label: 'Scarred Class III Maxilla', values: { anbDeg: -4.5, leFortAdvMm: 0 } },
          { id: 'advanced-mx', label: 'Post-Distraction / LeFort I', values: { anbDeg: -4.5, leFortAdvMm: 8 } },
        ],
        clinicalNote:
          'Anterior maxillary width/length growth completes around age 8, so SABG at 8–10 yr does not inhibit it. Severe midfacial retrusion may use early distraction osteogenesis or late-teen orthognathic surgery + rhinoplasty.',
      },
    ],
    sandboxes2D: [
      {
        kind: 'sequence',
        id: 'l21-2d-timeline',
        title: 'Birth-to-Adulthood Multidisciplinary Cleft Care Timeline',
        subtitle: 'Step through exact surgical, audiologic, speech, and orthodontic milestones.',
        tracks: [
          {
            id: 'cleft-care',
            label: '0–19 Years Care Pathway',
            steps: [
              { id: 'c1', stepLabel: 'At Birth', title: 'Parent Support (CLAPA) & Assisted Squeezable Bottle', description: 'CP opens oral-nasal cavity preventing negative suckling pressure; establish feeding with squeezable orthodontic teat bottles.', timing: 'Birth–Neonatal', clinicalPearl: 'Presurgical strapping/plates remain controversial with little proven long-term benefit.' },
              { id: 'c2', stepLabel: '3–6 Months', title: 'Primary Lip Repair (Classic Rule of 10s)', description: 'Lip closed in single stage (historically ≥10 wks, ≥10 lbs, Hb ≥10%).', timing: '3–6 months', clinicalPearl: 'Neonatal repair is technically possible but lacks clear evidence of advantage.' },
              { id: 'c3', stepLabel: '9–12 Months', title: 'Palatoplasty (Soft & Hard Palate)', description: 'Balances early speech/feeding closure against scar-induced maxillary Class III & crossbite restriction. Monitor Eustachian tube / grommets.', timing: '9–12 months', clinicalPearl: 'Tuberosity scar tethers maxilla to sphenoid.' },
              { id: 'c4', stepLabel: 'Around Age 4', title: 'VPI Assessment & Pharyngoplasty', description: 'Treat hypernasality and nasal escape on k/p/t pressure consonants before primary school via soft palate re-repair or pharyngoplasty.', timing: '~4 years', clinicalPearl: 'Also reinforce caries prevention & primary first molar fissure sealants.' },
              { id: 'c5', stepLabel: '8–10 Years', title: 'Quad Helix Expansion + Secondary Alveolar Bone Graft', description: 'Expand collapsed arch with Quad Helix, hold with palatal arch, and graft iliac crest cancellous bone when permanent canine root is ~2/3 formed.', timing: '8–10 years', clinicalPearl: 'Closes oronasal fistulae, supports alar base, stabilizes premaxilla, and lets canine erupt.' },
              { id: 'c6', stepLabel: 'Late Teens', title: 'Definitive Ortho / Surgery & Primary Cleft Rhinoplasty', description: 'Complete facial growth check → fixed orthodontics or LeFort I/distraction, followed by primary cleft rhinoplasty & lip scar revision.', timing: '16–19 years', clinicalPearl: 'Long-term retention mandatory for severely rotated teeth & crossbites.' },
            ],
          },
        ],
      },
      {
        kind: 'calculator',
        id: 'l21-2d-sabg-rate',
        title: 'Pre-Graft Quad Helix Expansion & Timing Planner',
        subtitle: 'Verify expansion pace and canine root staging prior to SABG.',
        calculatorType: 'screw-expansion-rate',
        description: 'Quad Helix expansion precedes iliac bone grafting around age 8–10 yr.',
      },
      {
        kind: 'compare',
        id: 'l21-2d-scars',
        title: 'Palatoplasty Scarring Effects vs Unoperated Cleft Growth',
        subtitle: 'Contrast midline vs tuberosity surgical scarring and primary/mixed/permanent dental aims.',
        items: [
          {
            id: 'midline-scar',
            label: 'Midline Palatal Scar Tissue',
            category: 'Transverse Effect',
            mechanism: 'Contractile fibrosis across palatal suture restricts lateral maxillary growth.',
            indications: ['Produces anterior & posterior dental crossbites', 'Expanded in mixed dentition with Quad Helix prior to SABG'],
            limitations: ['High relapse tendency requiring permanent/long-term palatal retention'],
            metrics: [{ label: 'Plane', value: 'Transverse' }, { label: 'Appliance', value: 'Quad Helix' }],
          },
          {
            id: 'tuberosity-scar',
            label: 'Tuberosity–Sphenoid Scar Tether',
            category: 'Anteroposterior Effect',
            mechanism: 'Scar tissue in posterior tuberosity region tethers maxilla to sphenoid bone.',
            indications: ['Prevents downward and forward maxillary growth → Class III skeletal pattern', 'Severe retrusion managed with early distraction or late-teen LeFort I'],
            limitations: ['Anterior maxillary width/length completes ~8 yr, permitting safe SABG at 8–10 yr'],
            metrics: [{ label: 'Plane', value: 'AP / Vertical' }, { label: 'Result', value: 'Skeletal Class III' }],
          },
        ],
      },
      {
        kind: 'quiz',
        id: 'l21-2d-quiz',
        title: 'Cleft Treatment Milestones Quiz',
        subtitle: 'Verify surgical timings, VPI consonants, and SABG precautions.',
        questions: [
          {
            id: 'l21-q1',
            stem: 'At what age and canine root stage is Secondary Alveolar Bone Grafting (SABG) normally carried out?',
            options: [
              { id: 'a', text: 'Age 8–10 years, when permanent maxillary canine root is ~2/3 formed (prior to eruption)', isCorrect: true, rationale: 'Iliac crest cancellous bone is placed after Quad Helix expansion at 8–10 yr so the canine can erupt safely through the graft.' },
              { id: 'b', text: 'At 3–6 months during primary lip repair', isCorrect: false, rationale: 'Early primary bone grafting impairs maxillary growth; secondary grafting at 8–10 yr avoids restricting anterior width/length growth.' },
              { id: 'c', text: 'At age 18 after third molar extraction', isCorrect: false, rationale: 'Waiting until 18 misses canine eruption guidance.' },
            ],
          },
          {
            id: 'l21-q2',
            stem: 'Velopharyngeal insufficiency (VPI) after palatoplasty produces hypernasality and nasal escape predominantly on which pressure consonants?',
            options: [
              { id: 'a', text: 'k, p, t', isCorrect: true, rationale: 'Lecture 21 specifically cites nasal escape on pressure consonants k, p, and t.' },
              { id: 'b', text: 'm, n, ng', isCorrect: false, rationale: 'm, n, ng are naturally nasal consonants.' },
              { id: 'c', text: 'w, y, r', isCorrect: false, rationale: 'Pressure plosives k, p, t expose soft-palate seal leaks.' },
            ],
          },
          {
            id: 'l21-q3',
            stem: 'During pre-graft Quad Helix alignment in the mixed dentition, what movement MUST be avoided near an ungrafted alveolar cleft?',
            options: [
              { id: 'a', text: 'Moving teeth adjacent to the cleft into the bony defect where no alveolar bone exists', isCorrect: true, rationale: 'Aligning teeth into an ungrafted cleft site compromises periodontal support; wait until after SABG consolidation.' },
              { id: 'b', text: 'Fissure sealing first permanent molars', isCorrect: false, rationale: 'Fissure sealants are strongly recommended.' },
              { id: 'c', text: 'Expanding collapsed lateral segments with Quad Helix', isCorrect: false, rationale: 'Expansion prior to SABG improves surgical access and arch form.' },
            ],
          },
        ],
      },
    ],
    references: [
      'Prof. Dr. Ali I. Al-Bustani — Treatment of Cleft Lip and Palate (Year 5 Lecture 21, University of Baghdad).',
    ],
    clinicalReviewNote: 'Cleft protocols should always be coordinated inside a centralized multidisciplinary cleft unit.',
  },

  // =========================================================================
  // LECTURE 23: TREATMENT OF CLASS I MALOCCLUSION
  // =========================================================================
  {
    id: 'lecture-23',
    number: 23,
    tabLabel: 'Lec 23 · Class I Tx',
    title: 'Treatment of Class I Malocclusion (Crowding, Spacing, Rotations & Bimaxillary)',
    pdfFile: 'ortho__23__19b38231.pdf',
    pdfHeaderNote: 'Fifth Year Lec. No. 1 (Module Lec 23)',
    instructor: 'Prof. Dr. Haider Fadhil Saloom',
    module: 'malocclusions',
    moduleLabel: 'Cleft & Malocclusions',
    objectives: [
      'Manage Class I crowding using removable (Jackscrew, canine retractor, Z-spring) and fixed appliances while preserving Class I molars.',
      'Manage generalized/localized spacing, rotations (force couple + pericision + band-and-spur vs lingual retainer), and scissor bite (cross-elastics + bite blocks).',
      'Weigh stability and permanent retention risks in Bimaxillary Protrusion vs Bimaxillary Retrusion.',
    ],
    keyConcepts: [
      {
        id: 'l23-c1',
        title: 'Class I Scope & Late Lower Incisor Crowding',
        summary:
          'Class I molars occlude normally (MB cusp of U6 in MB groove of L6) yet arches may exhibit crowding, spacing, rotations, bimaxillary protrusion/retrusion, or scissor bite. Adult ICW declines after 12–13y.',
        metrics: ['Preserve Cl I Molars', 'ICW Drops >13 yrs'],
      },
      {
        id: 'l23-c2',
        title: 'Rotations & Scissor Bite Mechanics',
        summary:
          'De-rotation needs a force couple (Z-spring upper helix only or NiTi fixed + derotation spring) + pericision (CSF) + band-and-spur (single tooth) or bonded canine-to-canine retainer (multiple). Scissor bite uses cross-elastics + bite blocks.',
        metrics: ['Force Couple + CSF', 'Cross-Elastic + Blocks'],
      },
      {
        id: 'l23-c3',
        title: 'Bimaxillary Protrusion vs Retrusion',
        summary:
          'Bimaxillary protrusion reduces nasolabial angle & interincisal angle; retracting lower 1s encroaches on tongue space (high relapse → guarded prognosis / permanent retention; 4 first PMs + max anchorage if profile reduction needed).',
        metrics: ['Protrusion = Guarded Stability', 'Retrusion = Screw 90° 2×/wk'],
      },
    ],
    sandboxes3D: [
      {
        id: 'l23-3d-class1-arch',
        title: '3D Class I Crowding, Rotation & Scissor Bite Correction Rig',
        subtitle: 'Toggle Class I problems: anterior crowding, central rotation, 4×1st PM bimaxillary extraction, or scissor bite cross-elastic.',
        sceneKind: 'arch-occlusion',
        mode: 'scissor-bite',
        cameraPreset: { position: [4.8, 3.6, 5.2], target: [0, 0, -0.2] },
        controls: [
          { type: 'slider', id: 'crowdingMm', label: 'Class I Crowding', min: 0, max: 10, step: 0.5, unit: 'mm', defaultValue: 4.0 },
          { type: 'slider', id: 'rotationDeg', label: 'Central Incisor Rotation', min: -40, max: 40, step: 5, unit: '°', defaultValue: 25 },
          { type: 'toggle', id: 'crossElastic', label: 'Engage Scissor-Bite Cross-Elastic', defaultValue: true },
          {
            type: 'select',
            id: 'extraction',
            label: 'Bimaxillary Protrusion Extraction',
            options: [
              { value: 'none', label: 'Non-Extraction Alignment' },
              { value: 'B4', label: '4 First Premolars (Max Anchorage)' },
            ],
            defaultValue: 'none',
          },
        ],
        presets: [
          { id: 'scissor-active', label: 'Scissor Bite Cross-Elastic', values: { crowdingMm: 1.5, rotationDeg: 0, crossElastic: true, extraction: 'none' } },
          { id: 'bimax-4s', label: 'Bimax Protrusion (4×4s)', values: { crowdingMm: 2.0, rotationDeg: 0, crossElastic: false, extraction: 'B4' } },
        ],
        clinicalNote:
          'Scissor bite is corrected by stretching a cross-elastic from the buccal aspect of the upper posterior tooth to a lingual button on the lower counterpart while placing bite blocks for occlusal clearance.',
      },
      {
        id: 'l23-3d-bimax',
        title: '3D Bimaxillary Protrusion vs Retrusion Profile & Tongue Balance',
        subtitle: 'Compare decreased interincisal angle in bimaxillary protrusion vs obtuse angle in bimaxillary retrusion.',
        sceneKind: 'craniofacial-ceph',
        mode: 'bimaxillary',
        cameraPreset: { position: [0.5, 0.7, 7.2], target: [1.0, -0.3, 0] },
        controls: [
          { type: 'slider', id: 'upperIncAngle', label: 'Upper Incisor Inclination', min: 92, max: 128, step: 1, unit: '°', defaultValue: 122 },
          { type: 'slider', id: 'lowerIncAngle', label: 'Lower Incisor (IMPA)', min: 78, max: 112, step: 1, unit: '°', defaultValue: 106 },
        ],
        presets: [
          { id: 'bimax-pro', label: 'Bimaxillary Protrusion', values: { upperIncAngle: 124, lowerIncAngle: 108 } },
          { id: 'bimax-retro', label: 'Bimaxillary Retrusion', values: { upperIncAngle: 96, lowerIncAngle: 82 } },
          { id: 'cl1-ideal', label: 'Balanced Class I', values: { upperIncAngle: 109, lowerIncAngle: 93 } },
        ],
        clinicalNote:
          'Retroclining lower incisors in bimaxillary protrusion encroaches on tongue space; if lip competence cannot be achieved, permanent fixed retention is advisable.',
      },
    ],
    sandboxes2D: [
      {
        kind: 'diagram',
        id: 'l23-2d-rot-diag',
        title: 'Class I Skeletal Compensation & Rotation Mechanics Map',
        subtitle: 'Switch between skeletal compensation variants and pericision fiberotomy retention.',
        diagramType: 'crossbite-mechanics',
        modes: [
          {
            id: 'cl1-comp',
            label: 'Skeletal Compensation in Cl I',
            visualPreset: 'normal',
            summary: 'A Class I incisor occlusion can exist on a Class II skeletal base (proclined lower 1s) or Class III base (proclined upper 1s + retroclined lower 1s).',
            metrics: [{ label: 'Cl I Molar', value: 'MB6 in MB Groove' }, { label: 'Primary Cause', value: 'Tooth/Arch Mismatch' }],
          },
          {
            id: 'derotation-ret',
            label: 'Rotation Force Couple & CSF',
            visualPreset: 'alt',
            summary: 'Z-spring activates ONLY upper helix for mild rotation; severe rotations need fixed NiTi + couple. Retain single tooth with band & spur; multiple with bonded 3–3 + pericision.',
            metrics: [{ label: 'Single Retainer', value: 'Band & Spur' }, { label: 'Multi Retainer', value: 'Bonded 3–3 + CSF' }],
          },
        ],
        hotspots: [
          { id: 'c1h1', label: 'Z-Spring', x: 50, y: 24, title: 'Removable Z-Spring Activation', detail: 'Palatally erupted or mildly rotated incisors are pushed labially; activate only upper helix to create a rotational force couple with labial bow.', metric: 'Double Cantilever' },
          { id: 'c1h2', label: 'Space Closure', x: 74, y: 48, title: 'Fixed Spacing Mechanics', detail: 'Consolidate Class I spaces using short/long E-chain, closed coil spring, elastics, elastic thread, or shade-matched composite.', metric: 'E-Chain / Coil' },
          { id: 'c1h3', label: 'Bite Blocks', x: 25, y: 62, title: 'Scissor-Bite Clearance', detail: 'Buccal upper-to-lingual lower cross-elastics require posterior bite blocks to disengage occlusal cusps during jumping.', metric: 'Occlusal Clear' },
        ],
      },
      {
        kind: 'calculator',
        id: 'l23-2d-extraction-thresh',
        title: 'Class I Crowding & Late Lower Incisor Stability Checker',
        subtitle: 'Evaluate crowding severity (<4, 5–9, ≥10 mm) and arch gain choices.',
        calculatorType: 'extraction-threshold',
        description: 'Integrates Lecture 23 crowding & extraction considerations.',
      },
      {
        kind: 'compare',
        id: 'l23-2d-bimax-comp',
        title: 'Bimaxillary Protrusion vs Bimaxillary Retrusion Profile & Cephalometrics',
        subtitle: 'Contrast extraoral lips, cephalometric angles, treatment, and relapse risks.',
        items: [
          {
            id: 'bimax-pro',
            label: 'Bimaxillary Dentoalveolar Protrusion',
            category: 'Proclined Anterior Segments',
            mechanism: 'Flaring of upper & lower incisors (racial or weak lip tonicity + tongue pressure).',
            indications: ['Decreased nasolabial angle & shallow mentolabial sulcus', 'Convex profile, potentially incompetent lips', 'Tx: Consider accepting OR 4×1st PM extraction + maximum anchorage'],
            limitations: ['High relapse from encroaching on tongue space', 'Permanent retention required if lips remain competent/grossly incompetent'],
            metrics: [{ label: 'Interincisal', value: 'Decreased' }, { label: 'IMPA', value: 'Increased' }],
          },
          {
            id: 'bimax-retro',
            label: 'Bimaxillary Dentoalveolar Retrusion',
            category: 'Retroclined Anterior Segments',
            mechanism: 'Lingual inclination of both upper & lower anterior teeth.',
            indications: ['Increased nasolabial angle & deep mentolabial sulcus', 'Mildly concave profile', 'Tx: Expansion screw turned 90° twice/wk in growing patient OR modified double cantilever spring'],
            limitations: ['Careful lower anterior labial limit assessment'],
            metrics: [{ label: 'Interincisal', value: 'Increased' }, { label: 'Screw Rate', value: '90° × 2/week' }],
          },
        ],
      },
      {
        kind: 'quiz',
        id: 'l23-2d-quiz',
        title: 'Class I Malocclusion Quiz',
        subtitle: 'Test appliance activations, pericision, scissor bite, and bimaxillary therapy.',
        questions: [
          {
            id: 'l23-q1',
            stem: 'Why is pericision (circumferential supracrestal fiberotomy) often recommended following orthodontic derotation?',
            options: [
              { id: 'a', text: 'Supracrestal gingival fibers stretch during rotation and take a long time to remodel, causing rotational relapse', isCorrect: true, rationale: 'Severing the elastic supracrestal collagen fibers relieves rotational rebound alongside long-term retention.' },
              { id: 'b', text: 'To widen the midpalatal suture rapidly', isCorrect: false, rationale: 'Pericision incises gingival supracrestal fibers, not palatal bone.' },
              { id: 'c', text: 'To prevent third molar eruption', isCorrect: false, rationale: 'Unrelated to third molars.' },
            ],
          },
          {
            id: 'l23-q2',
            stem: 'In a patient with bimaxillary protrusion treated via 4 first premolar extractions, what is the single most critical biomechanical requirement?',
            options: [
              { id: 'a', text: 'Maximum posterior anchorage to prevent mesial molar drift while retracting anterior segments', isCorrect: true, rationale: 'Lecture 23 states anchorage is the most critical part of bimaxillary protrusion retraction.' },
              { id: 'b', text: 'Opening a posterior bite block permanently', isCorrect: false, rationale: 'Posterior bite blocks are for clearing crossbites/scissor bites.' },
              { id: 'c', text: 'Extracting mandibular incisors unilaterally', isCorrect: false, rationale: 'Four 1st premolar extractions maintain arch symmetry.' },
            ],
          },
          {
            id: 'l23-q3',
            stem: 'How is a cross-elastic attached to correct a posterior scissor bite?',
            options: [
              { id: 'a', text: 'From buccal aspect of upper tooth to lingual attachment/button on lower tooth (+ bite blocks)', isCorrect: true, rationale: 'Pulls the buccally displaced upper tooth palatally and the lower tooth buccally once bite blocks clear cuspal interference.' },
              { id: 'b', text: 'From palatal aspect of upper tooth to buccal of lower tooth', isCorrect: false, rationale: 'Palatal-upper to buccal-lower treats a buccal (posterior) crossbite, the opposite of a scissor bite.' },
              { id: 'c', text: 'Labial archwire tie without elastics or bite clearance', isCorrect: false, rationale: 'Occlusal cusps interlock in scissor bite without bite clearance.' },
            ],
          },
        ],
      },
    ],
    references: [
      'Prof. Dr. Haider Fadhil Saloom — Treatment of Class I Malocclusion (Fifth Year Lec. No. 1, Littlewood & Mitchell 2019; Phulari 2017).',
    ],
    clinicalReviewNote: 'Informed consent in bimaxillary protrusion must explicitly discuss soft-tissue lip posture stability and potential permanent retention.',
  },

  // =========================================================================
  // LECTURE 24: TREATMENT OF CLASS III MALOCCLUSION
  // =========================================================================
  {
    id: 'lecture-24',
    number: 24,
    tabLabel: 'Lec 24 · Class III Tx',
    title: 'Treatment of Class III Malocclusion',
    pdfFile: 'ortho__24__2bfd8882.pdf',
    pdfHeaderNote: 'Fifth Year Lec. No. 4 (Module Lec 24)',
    instructor: 'Prof. Dr. Haider Fadhil Saloom',
    module: 'malocclusions',
    moduleLabel: 'Cleft & Malocclusions',
    objectives: [
      'Recognize BSI Class III prevalence (~3%), skeletal contributors (mandibular prognathism/anterior fossa, maxillary retrognathia), and dentoalveolar compensation.',
      'Differentiate edge-to-edge displacement prognosis, early growth modification (<10 yr: protraction facemask 400g/side 14h/day, BAMP), camouflage limits (U1 ≤120°, L1 ≥80°), and surgery thresholds (ANB < -4°, L1 < 80°).',
      'Explain why maxillary decompensation precedes orthognathic surgery around age 16–18 and why upper-only extractions/headgear are avoided.',
    ],
    keyConcepts: [
      {
        id: 'l24-c1',
        title: 'Growth Modification Before Age 10',
        summary:
          'Refer early (<10 yrs, pre-pubertal spurt). Protraction facemask (~400 g/side, 14 h/day) advances maxilla; BAMP (miniplates/screws) achieves greater advancement; chin-cup rotates mandible downward/backward without true orthopaedic change.',
        metrics: ['Refer < 10 Years', 'Facemask 400g × 14h'],
      },
      {
        id: 'l24-c2',
        title: 'Camouflage Limits vs Surgical Cutoffs',
        summary:
          'Acceptable camouflage limits: Upper 1 to Mx plane ≤120°, Lower 1 to Mn plane ≥80°. Surgery almost always needed if ANB < −4° AND Lower 1 < 80° (avoid permanent extractions & remove compensation pre-op).',
        metrics: ['U1 ≤120° · L1 ≥80°', 'Surgery: ANB < −4°'],
      },
      {
        id: 'l24-c3',
        title: 'Overbite & Buccal Torque Safeguards',
        summary:
          'Normal/deep overbite stabilizes anterior crossbite correction (proclining U1 lowers OB; retroclining L1 increases OB). Add buccal root torque on rectangular wires during upper expansion to prevent palatal cusp drop.',
        metrics: ['+Overbite = Stability', 'Avoid Upper-Only Ext'],
      },
    ],
    sandboxes3D: [
      {
        id: 'l24-3d-class3-ceph',
        title: '3D Class III Growth Modification, Camouflage & Decompensation Rig',
        subtitle: 'Compare protraction facemask vs camouflage limits vs pre-surgical decompensation.',
        sceneKind: 'craniofacial-ceph',
        mode: 'class3-ceph',
        cameraPreset: { position: [0.4, 0.7, 7.5], target: [0.9, -0.2, 0] },
        controls: [
          { type: 'slider', id: 'anbDeg', label: 'Skeletal ANB Angle', min: -7, max: 2, step: 0.5, unit: '°', defaultValue: -3.5 },
          { type: 'slider', id: 'upperIncAngle', label: 'Upper 1 to Max Plane (Limit 120°)', min: 100, max: 126, step: 1, unit: '°', defaultValue: 118 },
          { type: 'slider', id: 'lowerIncAngle', label: 'Lower 1 to Mand Plane (Limit 80°)', min: 74, max: 96, step: 1, unit: '°', defaultValue: 81 },
          {
            type: 'select',
            id: 'headgearMode',
            label: 'Orthopaedic Vector',
            options: [
              { value: 'none', label: 'No Extraoral Force' },
              { value: 'protraction', label: 'Protraction Facemask (400g/side)' },
            ],
            defaultValue: 'protraction',
          },
        ],
        presets: [
          { id: 'cl3-camo', label: 'Compensated Borderline', values: { anbDeg: -2.5, upperIncAngle: 120, lowerIncAngle: 80, headgearMode: 'none' } },
          { id: 'cl3-decomp', label: 'Pre-Surgical Decomp', values: { anbDeg: -5.5, upperIncAngle: 108, lowerIncAngle: 92, headgearMode: 'none' } },
        ],
        clinicalNote:
          'When orthognathic surgery is chosen, dentoalveolar compensation MUST be removed pre-surgically (often increasing reverse overjet temporarily) so jaws can be fully corrected at ~18 years.',
      },
      {
        id: 'l24-3d-arch',
        title: '3D Class III Reverse Overjet, Expansion & Buccal Torque Rig',
        subtitle: 'Inspect anterior crossbite displacement, narrow upper arch, and mandibular overclosure.',
        sceneKind: 'arch-occlusion',
        mode: 'class3-arch',
        cameraPreset: { position: [3.6, 3.0, 5.8], target: [0, 0, 0] },
        controls: [
          { type: 'slider', id: 'overjetMm', label: 'Incisor Overjet (− = Reverse)', min: -4, max: 3, step: 0.5, unit: 'mm', defaultValue: -2.0 },
          { type: 'slider', id: 'overbiteMm', label: 'Vertical Overbite (Stability)', min: -1, max: 4.5, step: 0.5, unit: 'mm', defaultValue: 1.5 },
          { type: 'slider', id: 'expansionMm', label: 'Upper Expansion', min: -2, max: 4, step: 0.5, unit: 'mm', defaultValue: 1.0 },
          {
            type: 'select',
            id: 'extraction',
            label: 'Arch Extraction',
            options: [
              { value: 'none', label: 'Preserve Lower Space / Wait Crossbite' },
              { value: 'L4', label: 'Lower 1st PMs (Camouflage Retraction)' },
            ],
            defaultValue: 'none',
          },
        ],
        presets: [
          { id: 'pseudo-shift', label: 'Edge-to-Edge Forward Shift', values: { overjetMm: -1.5, overbiteMm: 2.5, expansionMm: 0, extraction: 'none' } },
          { id: 'post-camo', label: 'Positive OJ + Overbite Lock', values: { overjetMm: 2.0, overbiteMm: 3.0, expansionMm: 2.5, extraction: 'L4' } },
        ],
        clinicalNote:
          'Favorable stability requires achieving a positive vertical overbite at the end of anterior crossbite correction; avoid upper-arch-only extractions or maxillary headgear in Class III.',
      },
    ],
    sandboxes2D: [
      {
        kind: 'calculator',
        id: 'l24-2d-threshold',
        title: 'Class III Camouflage vs Surgical Threshold Evaluator',
        subtitle: 'Test ANB and lower incisor angulation against Lecture 24 surgical criteria.',
        calculatorType: 'surgical-prediction',
        description: 'Evaluates ANB < −4° and L1 < 80° cutoff from Lecture 24.',
      },
      {
        kind: 'calculator',
        id: 'l24-2d-limits',
        title: 'Dento-Alveolar Compensation Envelope (120° / 80°)',
        subtitle: 'Verify whether planned incisor angles exceed aesthetic compromise limits.',
        calculatorType: 'incisor-torque-limit',
        description: 'Upper incisor ≤120° to Mx plane; Lower incisor ≥80° to Mn plane.',
      },
      {
        kind: 'decision',
        id: 'l24-2d-pathway',
        title: 'Class III Patient Management Decision Tree',
        subtitle: 'Combine patient age, edge-to-edge displacement, and overbite to pick strategy.',
        groups: [
          {
            id: 'age',
            label: 'Patient Age',
            choices: [
              { id: 'under10', label: '< 10 yrs (Pre-Pubertal)' },
              { id: 'teen13', label: '12–15 yrs (Growth Pending)' },
              { id: 'adult18', label: '≥ 16–18 yrs (Adult)' },
            ],
          },
          {
            id: 'severity',
            label: 'Displacement & Skeletal Severity',
            choices: [
              { id: 'e2e', label: 'Can Reach Edge-to-Edge / Mild' },
              { id: 'severe', label: 'ANB < −4° / Reduced OB or AOB' },
            ],
          },
        ],
        rules: [
          {
            match: { age: 'under10', severity: '*' },
            headline: 'Early Orthopaedic Protraction (<10 yrs Refer)',
            protocol: 'Maximize skeletal advancement using Protraction Facemask (~400 g/side, 14 h/day) ± RME, BAMP (miniplate Class III elastics), or mild functional appliance in mixed dentition.',
            cautions: ['Warn parents that unfavorable adolescent mandibular growth may still require later reassessment', 'Chin-cup rotates mandible down without skeletal change'],
            badge: 'Facemask / BAMP',
          },
          {
            match: { age: 'teen13', severity: 'severe' },
            headline: 'Align Upper Arch Only & Monitor Growth Until Age ~16–18',
            protocol: 'Delay irreversible lower extractions until adolescent growth ceases; provide psychosocial alignment of crowded upper teeth, then begin 18–24 mo pre-surgical decompensation around age 16 → surgery ~18 yr → 6–12 mo post-op finishing.',
            cautions: ['NEVER extract upper-only or use headgear in Class III'],
            badge: 'Await Growth End',
          },
          {
            match: { age: 'adult18', severity: 'e2e' },
            headline: 'Orthodontic Camouflage (or Prosthetic Rehab if Overclosure)',
            protocol: 'If edge-to-edge displacement exists with normal/deep overbite and ANB ≥ −4°, procline U1 (≤120°) and/or retrocline L1 (≥80°) within soft-tissue balance. Check for adult pseudo-Class III overclosure from posterior tooth loss.',
            cautions: ['Use rectangular wires with buccal root torque if expanding upper arch'],
            badge: 'Camouflage',
          },
          {
            match: { age: 'adult18', severity: 'severe' },
            headline: 'Combined Orthodontics + Orthognathic Surgery (Decompensate First)',
            protocol: 'Remove dentoalveolar compensation for 18–24 months pre-operatively before maxillary advancement / mandibular setback, followed by 6–12 months post-surgical detailing.',
            cautions: ['Surgical approach MUST be decided prior to permanent extractions'],
            badge: 'Decompensate + Surg',
          },
        ],
        fallbackOutcome: {
          headline: 'Evaluate Mild Acceptance vs Fixed Camouflage',
          protocol: 'In mild Class III with minimal overbite, aligning upper teeth or accepting incisor relation avoids destabilizing compensation.',
          cautions: ['Continuing mandibular growth risks late relapse'],
          badge: 'Monitor Growth',
        },
      },
      {
        kind: 'quiz',
        id: 'l24-2d-quiz',
        title: 'Class III Malocclusion Quiz',
        subtitle: 'Check facemask parameters, surgical thresholds, and decompensation logic.',
        questions: [
          {
            id: 'l24-q1',
            stem: 'Which combination almost always requires combined orthodontics and orthognathic surgery rather than camouflage?',
            options: [
              { id: 'a', text: 'ANB angle below −4° AND lower incisor to mandibular plane < 80°', isCorrect: true, rationale: 'Severe skeletal discrepancy paired with already retroclined lower incisors (<80°) leaves no safe scope for further camouflage.' },
              { id: 'b', text: 'Mild Class III with edge-to-edge incisor displacement and deep overbite', isCorrect: false, rationale: 'Ability to reach edge-to-edge with deep overbite favors orthodontic camouflage.' },
              { id: 'c', text: 'Age 8 child with maxillary retrognathism', isCorrect: false, rationale: 'Before age 10, protraction facemask/BAMP growth modification is effective.' },
            ],
          },
          {
            id: 'l24-q2',
            stem: 'Before orthognathic surgery in a compensated Class III patient, why must orthodontic decompensation be performed?',
            options: [
              { id: 'a', text: 'Existing compensation limits surgical jaw movement and constrains the final skeletal/facial correction', isCorrect: true, rationale: 'Decompensating incisors toward normal axial inclination opens the true skeletal surgical correction envelope.' },
              { id: 'b', text: 'To extrude upper palatal cusps and open the bite intentionally', isCorrect: false, rationale: 'Reducing overbite via palatal cusp drop is an unwanted side effect, not a goal.' },
              { id: 'c', text: 'To shorten total mandibular length non-surgically', isCorrect: false, rationale: 'Tooth movement does not shorten mandibular skeletal length.' },
            ],
          },
          {
            id: 'l24-q3',
            stem: 'What daily wear and force per side are typically required for Class III protraction facemask therapy?',
            options: [
              { id: 'a', text: '~400 g per side worn ~14 hours per day prior to pubertal spurt', isCorrect: true, rationale: 'Lecture 24 specifies ~400 g/side for 14 hours/day, ideally referred before age 10.' },
              { id: 'b', text: '50 g per side for 2 hours weekly', isCorrect: false, rationale: 'Insufficient force and duration for orthopaedic suture protraction.' },
              { id: 'c', text: 'Worn only after age 21', isCorrect: false, rationale: 'Facemask orthopaedic response declines rapidly after circummaxillary suture maturation.' },
            ],
          },
        ],
      },
    ],
    references: [
      'Prof. Dr. Haider Fadhil Saloom — Treatment of Class III Malocclusion (Fifth Year Lec. No. 4, Littlewood & Mitchell 2019; Phulari 2017).',
    ],
    clinicalReviewNote: 'Adolescent Class III growth can continue unfavorably into late teens; defer irreversible camouflage extractions until growth potential is clarified.',
  },

  // =========================================================================
  // LECTURE 25: TREATMENT OF CLASS II DIVISION 1 MALOCCLUSION
  // =========================================================================
  {
    id: 'lecture-25',
    number: 25,
    tabLabel: 'Lec 25 · Class II Div 1',
    title: 'Treatment of Class II Division 1 Malocclusion',
    pdfFile: 'ortho__25__83cea326.pdf',
    pdfHeaderNote: 'Fifth Year Lec. No. 2 (Module Lec 25)',
    instructor: 'Prof. Dr. Haider Fadhil Saloom',
    module: 'malocclusions',
    moduleLabel: 'Cleft & Malocclusions',
    objectives: [
      'Recognize BSI Class II div 1 prevalence (15–20%), retrognathic mandible, and the 4 anterior oral seal adaptations.',
      'Apply strict trauma history & monitoring intervals (3 mo vs 6–12 mo) before orthodontic tooth movement.',
      'Balance early vs late mixed-dentition functional appliance timing, anchorage, and lower-lip incisal 1/3 control for stability.',
    ],
    keyConcepts: [
      {
        id: 'l25-c1',
        title: '4 Anterior Oral Seal Adaptations',
        summary:
          'With incompetent lips: 1) Circumoral lip seal (moulds U1 back), 2) Habitual forward mandibular posture, 3) Lower lip trapped BEHIND U1 (worsens OJ, retroclines L1), 4) Tongue-to-lower-lip contact (proclines L1, AOB). Strap-like lower lip = poor stability.',
        metrics: ['Incidence 15–20%', 'Trap Lip Worsens OJ'],
      },
      {
        id: 'l25-c2',
        title: 'Pre-Ortho Incisal Trauma Observation',
        summary:
          'Minimum 3 months wait after crown fracture, concussion, subluxation, extrusion, or mild lateral luxation; 6–12 months after mod/severe lateral luxation, intrusion, or avulsion + reimplantation (complete RCT if non-vital).',
        metrics: ['3 Mo Mild Trauma', '6–12 Mo Severe Trauma'],
      },
      {
        id: 'l25-c3',
        title: 'Functional Timing & Lower Lip Control Rule',
        summary:
          'Functional changes are predominantly dentoalveolar. Early treatment (<10 yr) gives NO better final skeletal/occlusal result than late mixed, EXCEPT to reduce incisal trauma or bullying. End stability requires lower lip on labial incisal 1/3 of U1.',
        metrics: ['Lip on Incisal 1/3', 'Break Habit First'],
      },
    ],
    sandboxes3D: [
      {
        id: 'l25-3d-class2',
        title: '3D Class II Div 1 Retrognathia, Lip Trap & Growth Modification Rig',
        subtitle: 'Compare retrognathic mandible + increased overjet vs functional mandibular posture and headgear retraction.',
        sceneKind: 'craniofacial-ceph',
        mode: 'class2-div1',
        cameraPreset: { position: [0.4, 0.7, 7.4], target: [0.9, -0.2, 0] },
        controls: [
          { type: 'slider', id: 'anbDeg', label: 'Class II Skeletal ANB', min: 2, max: 9, step: 0.5, unit: '°', defaultValue: 6.5 },
          { type: 'slider', id: 'upperIncAngle', label: 'Upper Incisor Proclination', min: 102, max: 130, step: 1, unit: '°', defaultValue: 122 },
          { type: 'slider', id: 'mmpaDeg', label: 'Vertical MMPA (Backward Rotation)', min: 22, max: 40, step: 1, unit: '°', defaultValue: 29 },
          {
            type: 'select',
            id: 'headgearMode',
            label: 'Class II Vector',
            options: [
              { value: 'none', label: 'Untreated Overjet' },
              { value: 'high-pull', label: 'High-Pull Headgear' },
              { value: 'cervical', label: 'Cervical Headgear' },
            ],
            defaultValue: 'none',
          },
        ],
        presets: [
          { id: 'c2d1-severe', label: 'Increased OJ + High ANB', values: { anbDeg: 7.5, upperIncAngle: 124, mmpaDeg: 31, headgearMode: 'none' } },
          { id: 'c2d1-corrected', label: 'Overjet Reduced + Seal', values: { anbDeg: 3.5, upperIncAngle: 109, mmpaDeg: 27, headgearMode: 'high-pull' } },
        ],
        clinicalNote:
          'Average forward pubertal growth is advantageous in Class II div 1, whereas increased vertical proportions with backward-opening growth rotation carry a poorer prognosis for lip competence.',
      },
      {
        id: 'l25-3d-arch',
        title: '3D Overjet Reduction, Anchorage & Habit Narrowing Simulator',
        subtitle: 'Inspect large overjet, upper arch narrowing from low tongue posture in digit habits, and U4 extraction space.',
        sceneKind: 'arch-occlusion',
        mode: 'class2-div1-arch',
        cameraPreset: { position: [4.8, 3.2, 5.4], target: [0, 0, 0] },
        controls: [
          { type: 'slider', id: 'overjetMm', label: 'Incisal Overjet', min: 2, max: 11, step: 0.5, unit: 'mm', defaultValue: 8.5 },
          { type: 'slider', id: 'expansionMm', label: 'Maxillary Arch Constriction/Exp.', min: -2.5, max: 3, step: 0.5, unit: 'mm', defaultValue: -1.0 },
          {
            type: 'select',
            id: 'extraction',
            label: 'Space Creation for Retraction',
            options: [
              { value: 'none', label: 'Functional / Non-Extraction' },
              { value: 'U4', label: 'Upper 1st PMs + Anchorage' },
            ],
            defaultValue: 'U4',
          },
          { type: 'toggle', id: 'tadsActive', label: 'TAD / Anchorage Control', defaultValue: true },
        ],
        presets: [
          { id: 'habit-oj', label: 'Habit OJ 9.5mm + Narrow Mx', values: { overjetMm: 9.5, expansionMm: -2.0, extraction: 'none', tadsActive: false } },
          { id: 'retracted-u4', label: 'Retracted on U4s + TADs', values: { overjetMm: 2.5, expansionMm: 1.5, extraction: 'U4', tadsActive: true } },
        ],
        clinicalNote:
          'Active digit habits (> several hours/day) MUST be broken before appliances begin; upper molars must be anchored while retracting the upper labial segment.',
      },
    ],
    sandboxes2D: [
      {
        kind: 'diagram',
        id: 'l25-2d-seals',
        title: '4 Anterior Oral Seal Adaptations & Lower Lip Stability Zone',
        subtitle: 'Compare circumoral seal, forward posture, lip trap behind U1, and tongue-to-lower-lip contact.',
        diagramType: 'anterior-seal',
        modes: [
          {
            id: 'seal-trap',
            label: 'Lower Lip Trapped Behind U1',
            visualPreset: 'risk',
            summary: 'When skeleton is more Class II, lower lip draws behind upper incisors → retroclines lower 1s and proclines upper 1s, making the overjet worse than the skeletal base.',
            metrics: [{ label: 'Effect on U1', value: 'Proclines U1' }, { label: 'Stability Goal', value: 'Lip Over Incisal 1/3' }],
          },
          {
            id: 'seal-competent',
            label: 'Post-Tx Lip Control Target',
            visualPreset: 'normal',
            summary: 'Upper incisors are retracted sufficiently so the lower lip rests comfortably across their labial incisal one-third with passive lip-to-lip seal.',
            metrics: [{ label: 'Lower Lip Position', value: 'Labial Incisal 1/3' }, { label: 'Gingival Effect', value: 'Stops Drying' }],
          },
        ],
        hotspots: [
          { id: 'c21-1', label: 'Incisal 1/3', x: 52, y: 36, title: 'Lower Lip Control Rule', detail: 'Retract upper incisors so lower lip covers labial incisal 1/3; otherwise bonded retention or surgery may be needed.', metric: 'Stability Anchor' },
          { id: 'c21-2', label: 'Strap-Like Lip', x: 52, y: 66, title: 'Hyperactive "Strap-Like" Lower Lip', detail: 'Severe retroclination of lower incisors by a hyperactive strap-like lower lip carries a POOR prognosis for stable overjet reduction.', metric: 'Poor Stability' },
          { id: 'c21-3', label: 'Trauma Check', x: 74, y: 28, title: 'Pre-Tx Trauma Protocol', detail: 'Take long-cone periapical, check color, mobility, TTP, and sensibility; observe 3 mo (mild) or 6–12 mo (severe/intrusion/avulsion).', metric: '3 vs 6–12 mo' },
        ],
      },
      {
        kind: 'calculator',
        id: 'l25-2d-trauma',
        title: 'Pre-Orthodontic Trauma Wait-Time & Early-Tx Evaluator',
        subtitle: 'Check observation interval by trauma severity and overjet trauma risk.',
        calculatorType: 'trauma-wait-time',
        description: 'Minimum waiting intervals from Lecture 25 before orthodontic forces.',
      },
      {
        kind: 'compare',
        id: 'l25-2d-early-late',
        title: 'Early (<10 yr) vs Late Mixed-Dentition Growth Modification',
        subtitle: 'Evidence-based trade-offs for Class II div 1 functional appliance timing.',
        items: [
          {
            id: 'early',
            label: 'Early Functional (<10 yrs)',
            category: '2-Phase Treatment',
            mechanism: 'Starts Twin Block / headgear earlier in mixed dentition before main pubertal spurt.',
            indications: ['REDUCES risk of maxillary incisor trauma in large overjets', 'Beneficial when patient is teased/bullied about prominent teeth'],
            limitations: ['Longer overall treatment & higher patient compliance burden', 'Does NOT produce a superior final skeletal or occlusal outcome vs 1-phase late treatment'],
            metrics: [{ label: 'Final Skeletal Diff', value: 'Minimal vs Late' }, { label: 'Primary Gain', value: 'Trauma / Psychosocial' }],
          },
          {
            id: 'late',
            label: 'Late Mixed / Early Permanent (~11–13 yrs)',
            category: 'Coordinated Single-Phase',
            mechanism: 'Captures pubertal mandibular growth velocity right before transitioning directly into fixed appliances.',
            indications: ['Most cost-efficient and compliant timing for routine Class II div 1', 'Immediate transition to fixed detailing without prolonged rest phase'],
            limitations: ['Delayed trauma protection if patient has large incompetent overjet at age 8–9'],
            metrics: [{ label: 'Efficiency', value: 'Higher' }, { label: 'Main Effect', value: 'Dentoalveolar > Skeletal' }],
          },
        ],
      },
      {
        kind: 'quiz',
        id: 'l25-2d-quiz',
        title: 'Class II Division 1 Quiz',
        subtitle: 'Test trauma monitoring intervals, early timing indications, and lip stability.',
        questions: [
          {
            id: 'l25-q1',
            stem: 'According to Lecture 25, what is the primary evidence-based indication for starting functional appliance treatment EARLY (before age 10) in Class II div 1?',
            options: [
              { id: 'a', text: 'Reducing the risk of maxillary incisal trauma or alleviating psychosocial teasing/bullying', isCorrect: true, rationale: 'Early treatment does not improve final occlusal/skeletal results vs late treatment, but protects protruding incisors from trauma and bullying.' },
              { id: 'b', text: 'Doubling permanent mandibular skeletal length', isCorrect: false, rationale: 'Studies show functional changes are largely dentoalveolar with minimal long-term skeletal gain over late treatment.' },
              { id: 'c', text: 'Replacing the need for fixed appliances completely in every case', isCorrect: false, rationale: 'Fixed appliances are still often needed for detailing.' },
            ],
          },
          {
            id: 'l25-q2',
            stem: 'Where must the lower lip rest after overjet reduction to maximize post-treatment stability in Class II division 1?',
            options: [
              { id: 'a', text: 'Covering the labial incisal one-third of the upper incisors with a competent lip seal', isCorrect: true, rationale: 'Lower lip support over the labial incisal 1/3 prevents labial relapse of retracted upper incisors.' },
              { id: 'b', text: 'Behind the palatal surface of the upper incisors', isCorrect: false, rationale: 'Lower lip trapped behind upper incisors proclines them and drives relapse.' },
              { id: 'c', text: 'Open posture below the mandibular symphysis', isCorrect: false, rationale: 'Incompetent resting lips fail to stabilize overjet.' },
            ],
          },
          {
            id: 'l25-q3',
            stem: 'A maxillary central incisor suffered severe intrusion and was repositioned. How long should orthodontic tooth movement wait?',
            options: [
              { id: 'a', text: 'At least 6 months, and ideally 12 months of observation', isCorrect: true, rationale: 'Severe lateral luxation, intrusion, and avulsion with reimplantation require 6–12 months (3 months suffices for mild concussion/crown fracture).' },
              { id: 'b', text: 'Immediately after 7 days', isCorrect: false, rationale: 'Premature force risks ankylosis or inflammatory root resorption.' },
              { id: 'c', text: '3 weeks exactly', isCorrect: false, rationale: 'Far shorter than the 6–12 month severe-trauma protocol.' },
            ],
          },
        ],
      },
    ],
    references: [
      'Prof. Dr. Haider Fadhil Saloom — Treatment of Class II Division 1 Malocclusion (Fifth Year Lec. No. 2, Littlewood & Mitchell 2019; Phulari 2017).',
    ],
    clinicalReviewNote: 'Traumatized incisors always require clinical sensibility, percussion, mobility, and long-cone periapical monitoring before applying orthodontic forces.',
  },
];
