import { LectureDefinition } from '../../types/lecture';

export const LECTURES_GROUP_2: LectureDefinition[] = [
  // =========================================================================
  // LECTURE 14: TEETH EXTRACTION IN ORTHODONTICS
  // =========================================================================
  {
    id: 'lecture-14',
    number: 14,
    tabLabel: 'Lec 14 · Extractions',
    title: 'Teeth Extraction in Orthodontics',
    pdfFile: 'ortho__14__ae524802.pdf',
    pdfHeaderNote: 'Year 5 Lecture 14',
    instructor: 'Prof. Dr. Mushriq Fawzi',
    module: 'extractions-etiology',
    moduleLabel: 'Extractions & Etiology',
    objectives: [
      'Select extraction teeth based on crowding discrepancy (<4 mm, 5–9 mm, ≥10 mm), prognosis, sagittal relation, anchorage, and profile.',
      'Compare indications and risks for extracting incisors, canines, 1st/2nd premolars, and 1st/2nd/3rd molars.',
      'Distinguish Balanced, Compensatory, Phased, Enforced, and Therapeutic extraction categories.',
    ],
    keyConcepts: [
      {
        id: 'l14-c1',
        title: 'Discrepancy Thresholds & Sagittal Patterns',
        summary:
          '<4 mm crowding rarely warrants extraction; 5–9 mm is borderline; ≥10 mm almost always requires extraction. Class II favors U4/L5 or U4-only; Class III favors L4/U5 or L4-only.',
        metrics: ['<4mm Rare', '5–9mm Borderline', '≥10mm Indicated'],
      },
      {
        id: 'l14-c2',
        title: 'Premolar vs Incisor Extraction Rules',
        summary:
          '1st premolars suit high-anchorage Class I bimaxillary & Class II div 1 cases; 2nd premolars suit mild crowding/low anchorage/open bite deepening. Mandibular incisor extraction causes 5 complications (Bolton mismatch, deep bite, ICW collapse).',
        metrics: ['1st PM = High Anch.', '2nd PM = Low Anch.'],
      },
      {
        id: 'l14-c3',
        title: 'Balanced vs Compensatory Extractions',
        summary:
          'Balanced extraction removes the contralateral tooth in the SAME arch to prevent midline shift; Compensatory extraction removes the opposing-jaw antimere to prevent supra-eruption.',
        metrics: ['Balanced = Same Arch', 'Compensatory = Opposing Jaw'],
      },
    ],
    sandboxes3D: [
      {
        id: 'l14-3d-choices',
        title: '3D Extraction Pattern & Anchorage Simulator',
        subtitle: 'Compare 1st Premolars, 2nd Premolars, Single Lower Incisor, and First Molar patterns.',
        sceneKind: 'arch-occlusion',
        mode: 'extraction-choices',
        cameraPreset: { position: [5.5, 3.6, 4.8], target: [0, 0, -0.2] },
        controls: [
          {
            type: 'select',
            id: 'extraction',
            label: 'Tooth Extraction Pattern',
            options: [
              { value: 'none', label: 'Non-Extraction Reference' },
              { value: 'B4', label: 'Four 1st Premolars (High Anchorage)' },
              { value: 'U4', label: 'Upper 1st PMs Only (Class II Camouflage)' },
              { value: 'U5', label: 'Upper 2nd PMs (Mild / Open Bite)' },
              { value: 'U6', label: 'Upper 1st Molars (Poor Prognosis)' },
              { value: 'L1', label: 'Single Lower Incisor (5 Risks)' },
            ],
            defaultValue: 'B4',
          },
          { type: 'slider', id: 'crowdingMm', label: 'Initial Crowding', min: 2, max: 12, step: 0.5, unit: 'mm', defaultValue: 9.0 },
          { type: 'toggle', id: 'tadsActive', label: 'TAD Skeletal Anchorage', defaultValue: false },
        ],
        presets: [
          { id: 'cl1-b4', label: 'Cl I Bimax (4×1st PM)', values: { extraction: 'B4', crowdingMm: 9.5, tadsActive: true } },
          { id: 'l1-risk', label: 'Mand. Incisor Ext', values: { extraction: 'L1', crowdingMm: 5.0, tadsActive: false } },
          { id: 'u6-caries', label: 'Grossly Carious 6s', values: { extraction: 'U6', crowdingMm: 6.0, tadsActive: false } },
        ],
        clinicalNote:
          'Extracting a mandibular incisor solves narrow lower anterior crowding but creates a Bolton excess in the maxilla, collapses intercanine width, deepens overbite, and yields a difficult 3-incisor midline.',
      },
      {
        id: 'l14-3d-profile',
        title: '3D Incisor Retraction, Anchorage & Soft-Tissue Profile Rig',
        subtitle: 'Observe how anterior retraction vs posterior anchorage loss shapes overjet and lip support.',
        sceneKind: 'biomechanics-force',
        mode: 'extraction-anchorage',
        cameraPreset: { position: [3.2, 1.0, 3.6], target: [0, 0.3, 0] },
        controls: [
          { type: 'slider', id: 'mfRatio', label: 'Bodily Control (M/F Ratio)', min: 2, max: 13, step: 0.5, unit: 'mm', defaultValue: 10 },
          { type: 'slider', id: 'forceGrams', label: 'Retraction Force', min: 30, max: 180, step: 10, unit: 'g', defaultValue: 100 },
        ],
        presets: [
          { id: 'bodily-retract', label: 'Bodily Retraction (M/F 10)', values: { mfRatio: 10, forceGrams: 100 } },
          { id: 'tipping-dump', label: 'Uncontrolled Tipping', values: { mfRatio: 3, forceGrams: 140 } },
        ],
        clinicalNote:
          'Premolar extraction spaces closed with uncontrolled tipping retract crowns excessively into deep bite; bodily retraction or palatal root torque preserves incisal guidance.',
      },
    ],
    sandboxes2D: [
      {
        kind: 'decision',
        id: 'l14-2d-picker',
        title: 'Tooth Extraction Decision Matrix by Class & Crowding',
        subtitle: 'Combine skeletal/occlusal class with discrepancy severity to evaluate preferred teeth.',
        groups: [
          {
            id: 'malClass',
            label: 'Sagittal Pattern',
            choices: [
              { id: 'cl1', label: 'Class I' },
              { id: 'cl2', label: 'Class II' },
              { id: 'cl3', label: 'Class III' },
            ],
          },
          {
            id: 'severity',
            label: 'Discrepancy Tier',
            choices: [
              { id: 'mild', label: '< 4 mm' },
              { id: 'mod', label: '5–9 mm Borderline' },
              { id: 'sev', label: '≥ 10 mm Severe' },
            ],
          },
        ],
        rules: [
          {
            match: { malClass: '*', severity: 'mild' },
            headline: 'Extraction Rarely Indicated (< 4 mm)',
            protocol: 'Relieve mild crowding via non-extraction alignment, proximal stripping (≤2.5 mm), or minor arch form coordination.',
            cautions: ['Unnecessary extractions flatten the soft-tissue profile'],
            badge: 'Non-Extraction',
          },
          {
            match: { malClass: 'cl2', severity: 'sev' },
            headline: 'Class II Pattern: Upper 1st PMs / Lower 2nd PMs (or Upper 4s Only)',
            protocol: 'Extracting U4 & L5 facilitates molar Class II→I correction plus overjet reduction; extracting U4 alone finishes Class I canines with Class II molars.',
            cautions: ['Protect upper molar anchorage during canine retraction'],
            badge: 'U4 / L5 or U4',
          },
          {
            match: { malClass: 'cl3', severity: 'sev' },
            headline: 'Class III Pattern: Lower 1st PMs / Upper 2nd PMs (or L4 Only)',
            protocol: 'Lower 1st PM extraction aids lower labial retroclination; avoid upper-only extractions in Class III to prevent worsening reverse overjet.',
            cautions: ['Assess surgical threshold (ANB < -4°) before irreversible extractions'],
            badge: 'L4 / U5 or L4',
          },
          {
            match: { malClass: 'cl1', severity: 'sev' },
            headline: 'Class I Severe / Bimaxillary Protrusion: Four 1st Premolars',
            protocol: '1st premolars sit near the anterior crowding center and maximize anterior retraction; 2nd premolars are preferred in open bite or low-anchorage needs.',
            cautions: ['Check prognosis of all 1st molars before choosing premolars'],
            badge: '4 × 1st PMs',
          },
        ],
        fallbackOutcome: {
          headline: 'Borderline (5–9 mm): Evaluate Profile, Anchorage & Growth',
          protocol: 'Assess soft-tissue profile convexity, remaining growth, Curve of Spee, and periodontal health; 2nd premolars or selective patterns are common if extraction is selected.',
          cautions: ['Avoid permanent extractions before cephalometric review in surgical candidates'],
          badge: 'Borderline Review',
        },
      },
      {
        kind: 'calculator',
        id: 'l14-2d-thresh',
        title: 'Discrepancy Extraction Threshold Evaluator',
        subtitle: 'Map millimeter space discrepancy directly to Lecture 14 extraction guidance.',
        calculatorType: 'extraction-threshold',
        description: 'Thresholds from Lecture 14 (<4 mm, 5–9 mm, ≥10 mm).',
      },
      {
        kind: 'compare',
        id: 'l14-2d-types',
        title: 'Extraction Categories & Tooth-Group Comparison',
        subtitle: 'Compare Balanced vs Compensatory vs Therapeutic and 1st vs 2nd Premolars.',
        items: [
          {
            id: 'balanced-comp',
            label: 'Balanced vs Compensatory Extraction',
            category: 'Extraction Definitions',
            mechanism: 'Symmetry-preserving strategies when a tooth of poor prognosis is removed.',
            indications: ['Balanced: contralateral tooth in SAME arch (prevents midline deviation)', 'Compensatory: antimere in OPPOSITE jaw (prevents over-eruption & occlusal lock)'],
            limitations: ['Always verify presence and form of remaining teeth radiographically'],
            metrics: [{ label: 'Balanced', value: 'Same Arch Opp. Side' }, { label: 'Compensatory', value: 'Opposing Jaw' }],
          },
          {
            id: 'pm1-vs-pm2',
            label: '1st Premolars vs 2nd Premolars',
            category: 'Permanent Premolars',
            mechanism: 'Anterior-to-posterior extraction position dictates anchorage balance and bite depth.',
            indications: ['1st PM: Severe crowding, high anchorage, Class I bimaxillary protrusion, Class II div 1', '2nd PM: Mild/moderate crowding, low anchorage, facilitates anterior open bite deepening'],
            limitations: ['1st PM extraction can over-retract flat profiles if anchorage is excessive'],
            metrics: [{ label: '1st PM Anchor', value: 'High' }, { label: '2nd PM Bite', value: 'Deepens Open Bite' }],
          },
          {
            id: 'molars',
            label: '1st vs 2nd vs 3rd Molar Extractions',
            category: 'Permanent Molars',
            mechanism: 'Molar extraction is driven by restoration prognosis, open bite, or distalization.',
            indications: ['1st Molar: Gross caries/hypoplasia (best at 8.5–10y if 7s furcation calcifying)', '2nd Molar: Prevent 3rd molar impaction, aid 1st molar distalization, anterior open bite'],
            limitations: ['1st molar extraction prolongs space closure and risks tilting 2nd molars'],
            metrics: [{ label: 'Enforced', value: 'Pain / Caries / Fracture' }, { label: 'Therapeutic', value: 'Planned Ortho Gain' }],
          },
        ],
      },
      {
        kind: 'quiz',
        id: 'l14-2d-quiz',
        title: 'Teeth Extraction Principles Quiz',
        subtitle: 'Test extraction definitions, tooth-specific indications, and risks.',
        questions: [
          {
            id: 'l14-q1',
            stem: 'Extracting the contralateral tooth in the SAME dental arch to preserve midline symmetry is termed:',
            options: [
              { id: 'a', text: 'Balanced extraction', isCorrect: true, rationale: 'Balanced extraction removes the opposite-side tooth in the same arch to prevent centerline shift; compensatory removes the opposing-jaw tooth.' },
              { id: 'b', text: 'Compensatory extraction', isCorrect: false, rationale: 'Compensatory extraction targets the opposing arch to maintain buccal interdigitation and prevent supra-eruption.' },
              { id: 'c', text: 'Enforced extraction', isCorrect: false, rationale: 'Enforced extraction refers to unavoidable removal due to caries, trauma, or pathology.' },
            ],
          },
          {
            id: 'l14-q2',
            stem: 'Which is a recognized complication of extracting a single mandibular incisor?',
            options: [
              { id: 'a', text: 'Bolton tooth-size mismatch, deep overbite, and intercanine width collapse', isCorrect: true, rationale: 'Lecture 14 lists 5 disadvantages of lower incisor extraction including Bolton discrepancy, retroclination/deepening bite, ICW narrowing, and black triangles.' },
              { id: 'b', text: 'Permanent widening of intercanine distance', isCorrect: false, rationale: 'Intercanine width decreases rather than widens.' },
              { id: 'c', text: 'Guaranteed elimination of upper overjet without restorative buildup', isCorrect: false, rationale: 'Removing a lower incisor often increases overjet or yields a Bolton discrepancy.' },
            ],
          },
          {
            id: 'l14-q3',
            stem: 'Why are second premolars sometimes preferred over first premolars in anterior open bite cases?',
            options: [
              { id: 'a', text: 'Forward molar mesial drift closes the posterior wedge and helps deepen the bite', isCorrect: true, rationale: 'Second premolar extraction lowers posterior anchorage and allows forward molar movement ("wedge effect" reduction) to deepen the bite.' },
              { id: 'b', text: 'They provide maximum anterior retraction anchorage', isCorrect: false, rationale: 'First premolars provide higher anchorage for anterior retraction.' },
              { id: 'c', text: 'They prevent eruption of third molars immediately', isCorrect: false, rationale: 'Second molar extraction addresses 3rd molar impaction more directly.' },
            ],
          },
        ],
      },
    ],
    references: [
      'Prof. Dr. Mushriq Fawzi — Teeth Extraction in Orthodontics (Year 5 Lecture 14, University of Baghdad).',
    ],
    clinicalReviewNote: 'Every orthodontic extraction plan requires panoramic confirmation of all unerupted teeth and assessment of periodontal and restorative prognosis.',
  },

  // =========================================================================
  // LECTURE 15: SPACE CREATION AND CLOSURE
  // =========================================================================
  {
    id: 'lecture-15',
    number: 15,
    tabLabel: 'Lec 15 · Space Gain/Close',
    title: 'Methods of Space Creation and Closure (Crowding & Spacing)',
    pdfFile: 'ortho__15__a3bc6456.pdf',
    pdfHeaderNote: 'Year 5 Lecture 15',
    instructor: 'Prof. Dr. Mushriq Fawzi',
    module: 'planning-space',
    moduleLabel: 'Space & Etiology',
    objectives: [
      'Classify crowding into Primary (genetic), Secondary (local/premature loss), and Tertiary (adult/late) crowding.',
      'Quantify the 7 methods of space creation including stripping (≤2.5 mm), molar uprighting (+1–1.5 mm), derotation, and proclination (2:1).',
      'Compare open-space vs canine-substitution protocols for lateral incisor agenesis and midline diastema frenectomy timing.',
    ],
    keyConcepts: [
      {
        id: 'l15-c1',
        title: 'Primary, Secondary & Tertiary Crowding',
        summary:
          'Crowding affects ~56% (31–96%). Tertiary late adult crowding stems from forward mandibular growth/incisor uprighting, adult ICW reduction, lip vs tongue balance, and weak mesial 3rd-molar pressure.',
        metrics: ['56% Prevalence', '7 Gain Methods'],
      },
      {
        id: 'l15-c2',
        title: 'Rotation Paradox: Anterior vs Posterior',
        summary:
          'A rotated POSTERIOR tooth occupies MORE arch space (derotation GAINS space); a rotated ANTERIOR tooth occupies LESS space (derotation REQUIRES space creation).',
        metrics: ['Post. Derot = +Space', 'Ant. Derot = Needs Space'],
      },
      {
        id: 'l15-c3',
        title: 'Agenesis & Maxillary Midline Diastema (MMD)',
        summary:
          'Ugly duckling MMD closes spontaneously with canine eruption. High frenum: partially close BEFORE frenectomy, excise, then close immediately. Implants require ≥7 mm inter-radicular space (3.75–4 mm fixture + 1.5 mm bone/side).',
        metrics: ['Implant ≥7 mm Space', 'Frenectomy Pre-Closure'],
      },
    ],
    sandboxes3D: [
      {
        id: 'l15-3d-gain',
        title: '3D 7-Method Space Creation & Rotation Paradox Simulator',
        subtitle: 'Compare expansion, molar distalization, anterior derotation, and lateral agenesis opening vs closure.',
        sceneKind: 'arch-occlusion',
        mode: 'space-creation',
        cameraPreset: { position: [0, 7.0, 3.8], target: [0, 0, -0.3] },
        controls: [
          { type: 'slider', id: 'rotationDeg', label: 'Upper Central Rotation', min: -35, max: 35, step: 5, unit: '°', defaultValue: 25 },
          { type: 'slider', id: 'expansionMm', label: 'Quad-Helix / Expansion', min: 0, max: 6, step: 0.5, unit: 'mm', defaultValue: 1.5 },
          { type: 'slider', id: 'overjetMm', label: 'Incisor Proclination (2:1)', min: 1.5, max: 6, step: 0.5, unit: 'mm', defaultValue: 3.0 },
          {
            type: 'select',
            id: 'extraction',
            label: 'Upper Lateral Agenesis Mode',
            options: [
              { value: 'none', label: 'Full Dentition' },
              { value: 'U2-agenesis', label: 'Lateral Agenesis (Open ≥7mm / Close)' },
            ],
            defaultValue: 'none',
          },
        ],
        presets: [
          { id: 'rot-incisor', label: 'Rotated Anterior Tooth', values: { rotationDeg: 35, expansionMm: 0, overjetMm: 2.5, extraction: 'none' } },
          { id: 'agenesis-open', label: 'Lateral Agenesis Space', values: { rotationDeg: 0, expansionMm: 2.5, overjetMm: 2.5, extraction: 'U2-agenesis' } },
        ],
        clinicalNote:
          'Rotated anterior teeth have smaller mesiodistal projection and occupy LESS space than aligned incisors, so derotating an anterior tooth actually requires creating extra space.',
      },
      {
        id: 'l15-3d-coil',
        title: '3D Uprighting Tilted Molars & Supracrestal Fiber Retention',
        subtitle: 'Inspect pericision of stretched supracrestal gingival fibers after derotation.',
        sceneKind: 'biomechanics-force',
        mode: 'retention-fibers',
        cameraPreset: { position: [2.8, 1.0, 3.8], target: [0, 0.2, 0] },
        controls: [
          { type: 'slider', id: 'mfRatio', label: 'Derotation Couple / Torque', min: 2, max: 12, step: 0.5, unit: 'mm', defaultValue: 9 },
          { type: 'toggle', id: 'pericision', label: 'Perform Pericision (CSF)', defaultValue: false },
        ],
        presets: [
          { id: 'stretched', label: 'Stretched Fibers (Relapse Risk)', values: { mfRatio: 9, pericision: false } },
          { id: 'csf-done', label: 'Post-Pericision + Bonded Retainer', values: { mfRatio: 10, pericision: true } },
        ],
        clinicalNote:
          'De-rotated teeth exhibit high relapse because supra-alveolar and transseptal gingival fibers reorganize slowly; circumferential supracrestal fiberotomy (pericision) + long-term retention prevents relapse.',
      },
    ],
    sandboxes2D: [
      {
        kind: 'diagram',
        id: 'l15-2d-rotation',
        title: '7 Space Creation Methods & Agenesis Implant Rule Map',
        subtitle: 'Inspect IPR limits (≤2.5 mm), uprighting (+1–1.5 mm), and ≥7 mm implant bone margins.',
        diagramType: 'space-factors',
        modes: [
          {
            id: 'seven-methods',
            label: '7 Space Creation Methods',
            visualPreset: 'normal',
            summary: '1) Proximal stripping (≤2.5 mm total), 2) Expansion, 3) Extraction, 4) Molar distalization (Pendulum/Distal-jet/Headgear), 5) Molar uprighting (+1–1.5 mm), 6) Posterior derotation, 7) Proclination (~2 mm/mm).',
            metrics: [{ label: 'IPR Limit', value: '≤2.5 mm Total' }, { label: 'Molar Upright', value: '+1 to 1.5 mm' }],
          },
          {
            id: 'implant-rule',
            label: 'Implant Space (Agenesis)',
            visualPreset: 'alt',
            summary: 'Opening space for a maxillary lateral implant requires ≥7 mm inter-radicular distance: 3.75–4 mm implant fixture + 1.5 mm alveolar bone on both mesial and distal sides.',
            metrics: [{ label: 'Total Width Req.', value: '≥7.0 mm' }, { label: 'Bone Each Side', value: '1.5 mm Min' }],
          },
        ],
        hotspots: [
          { id: 'sp1', label: 'Midline Frenum', x: 50, y: 24, title: 'Frenectomy Timing Rule', detail: 'Align/partially close diastema BEFORE frenectomy, perform surgery, then close immediately so scar stabilizes.', metric: '3-Step Timing' },
          { id: 'sp2', label: 'Canine Sub.', x: 30, y: 45, title: 'Canine Substitution (Cl II)', detail: 'In Class II or crowding with lateral agenesis, close space by protracting buccal segments and recontouring canine & 1st PM.', metric: 'Close Option' },
          { id: 'sp3', label: 'Tilted 6', x: 76, y: 65, title: 'Molar Uprighting Gain', detail: 'Uprighting a mesially tipped permanent molar with uprighting springs or lip bumper regains 1–1.5 mm arch length.', metric: '+1–1.5 mm' },
        ],
      },
      {
        kind: 'calculator',
        id: 'l15-2d-mmd',
        title: 'Midline Diastema & Frenectomy Timing Evaluator',
        subtitle: 'Distinguish physiological Ugly Duckling spacing from true high labial frenum.',
        calculatorType: 'diastema-timing',
        description: 'Follows Lecture 15 diastema management sequence.',
      },
      {
        kind: 'compare',
        id: 'l15-2d-agenesis',
        title: 'Maxillary Lateral Agenesis: Open Space (Implant) vs Space Closure',
        subtitle: 'Compare occlusal indications, biomechanics, and retention demands.',
        items: [
          {
            id: 'open-space',
            label: 'Open Space for Prosthesis / Implant',
            category: 'Space Opening',
            mechanism: 'Distalize canine & align adjacent roots parallel to create ≥7 mm space.',
            indications: ['Class III or uncrowded Class I occlusion', 'Minimal space to open', 'Wait until late adolescence growth completion for implant'],
            limitations: ['Needs ≥7 mm inter-radicular clearance (3.75–4 mm fixture + 2×1.5 mm bone)', 'Requires resin-bonded temporary bridge until implant placement'],
            metrics: [{ label: 'Min Clearance', value: '≥7.0 mm' }, { label: 'Timing', value: 'Post-Growth' }],
          },
          {
            id: 'close-space',
            label: 'Space Closure (Canine Substitution)',
            category: 'Canine Substitution',
            mechanism: 'Protract canine into lateral site and 1st premolar into canine site.',
            indications: ['Class I with severe crowding elsewhere', 'Class II malocclusion where upper space closure corrects overjet'],
            limitations: ['Requires enamel contouring/composite masking of larger pointed canine', '1st PM buccal cusp & palatal cusp occlusal/torque adjustments needed'],
            metrics: [{ label: '1st PM Torque', value: 'Buccal Root Torque' }, { label: 'Key Match', value: 'Shade & Contour' }],
          },
        ],
      },
      {
        kind: 'quiz',
        id: 'l15-2d-quiz',
        title: 'Space Creation & Closure Quiz',
        subtitle: 'Check rotation mechanics, frenectomy sequence, and agenesis rules.',
        questions: [
          {
            id: 'l15-q1',
            stem: 'How does derotating a rotated POSTERIOR tooth vs a rotated ANTERIOR tooth affect arch space?',
            options: [
              { id: 'a', text: 'Derotating a posterior tooth GAINS space; derotating an anterior tooth REQUIRES space', isCorrect: true, rationale: 'Rotated posterior teeth occupy extra buccolingual-to-mesiodistal perimeter, whereas rotated flat incisors occupy less width.' },
              { id: 'b', text: 'Both gain equal space upon derotation', isCorrect: false, rationale: 'Anterior and posterior tooth cross-sectional geometries produce opposite effects.' },
              { id: 'c', text: 'Both always require space creation', isCorrect: false, rationale: 'Posterior derotation frees space in the arch.' },
            ],
          },
          {
            id: 'l15-q2',
            stem: 'What minimum inter-radicular width is needed to place a 3.75–4 mm maxillary lateral implant safely?',
            options: [
              { id: 'a', text: '≥ 7.0 mm (fixture + 1.5 mm bone on both sides)', isCorrect: true, rationale: 'Lecture 15 specifies 3.75–4 mm fixture plus 1.5 mm bone mesially and distally = ≥7 mm.' },
              { id: 'b', text: '4.5 mm', isCorrect: false, rationale: '4.5 mm leaves inadequate peri-implant bone around adjacent roots.' },
              { id: 'c', text: '11.0 mm', isCorrect: false, rationale: '11 mm exceeds normal maxillary lateral incisor mesiodistal dimension.' },
            ],
          },
          {
            id: 'l15-q3',
            stem: 'For a persistent maxillary midline diastema with a thick high labial frenum after canine eruption, when is frenectomy performed?',
            options: [
              { id: 'a', text: 'After initial orthodontic alignment/partial closure, followed immediately by final closure', isCorrect: true, rationale: 'Closing space immediately after frenectomy allows healing scar tissue to stabilize the incisors together.' },
              { id: 'b', text: 'At age 5 before permanent central incisors erupt', isCorrect: false, rationale: 'Early frenectomy before canine eruption risks unnecessary surgery since physiological Ugly Duckling gaps often close spontaneously.' },
              { id: 'c', text: '6 months after retainers are removed', isCorrect: false, rationale: 'Frenectomy is performed prior to completion of diastema closure.' },
            ],
          },
        ],
      },
    ],
    references: [
      'Prof. Dr. Mushriq Fawzi — Methods of Space Creation and Closure (Year 5 Lecture 15, University of Baghdad).',
    ],
    clinicalReviewNote: 'Lateral incisor implant timing requires radiographic skeletal growth completion assessment prior to surgical fixture placement.',
  },

  // =========================================================================
  // LECTURE 16: LOCALIZED FACTORS IN ETIOLOGY OF MALOCCLUSION
  // =========================================================================
  {
    id: 'lecture-16',
    number: 16,
    tabLabel: 'Lec 16 · Local Etiology',
    title: 'Etiology of Malocclusion — Localized Factors',
    pdfFile: 'ortho__16__aa33ec2b.pdf',
    pdfHeaderNote: 'Year 5 Lecture 16',
    instructor: 'Prof. Dr. Yassir Abdulkadhim Yassir',
    module: 'extractions-etiology',
    moduleLabel: 'Extractions & Etiology',
    objectives: [
      'Differentiate supernumerary teeth morphologies (Supplemental, Conical/Mesiodens, Tuberculate, Odontome) and clinical impacts.',
      'Distinguish anomalies of tooth number (anodontia/oligodontia/hypodontia), size (peg lateral), and shape (fusion, gemination, concrescence, dilaceration).',
      'Manage premature primary loss, >6-month asymmetric eruption delay, submerged ankylosed molars, and high labial frenum blanch test.',
    ],
    keyConcepts: [
      {
        id: 'l16-c1',
        title: 'Supernumerary Types & Eruption Block',
        summary:
          'Perm ~2%, Decid <1%, Males > Females. Conical mesiodens may erupt or invert; Tuberculate palatal barrel-shaped teeth rarely erupt and commonly delay central incisors.',
        metrics: ['Perm ~2%', 'Tuberculate = Delayed 1s'],
      },
      {
        id: 'l16-c2',
        title: 'Fusion vs Gemination Tooth Count Rule',
        summary:
          'Fusion unites 2 germs → REDUCED tooth count; Gemination divides 1 germ → NORMAL tooth count (counting double tooth as one). Concrescence fuses roots by cementum after root formation.',
        metrics: ['Fusion = −1 Count', 'Gemination = Normal Count'],
      },
      {
        id: 'l16-c3',
        title: '>6-Month Asymmetry & Blanch Test',
        summary:
          'Suspect localized obstruction whenever contralateral teeth differ by >6 months. Ankylosed primary molars lose PDL and appear submerged. High frenum shows papillary blanching + IOPA V-notching.',
        metrics: ['>6 mo Asymmetry Rule', 'Blanch + IOPA V-Notch'],
      },
    ],
    sandboxes3D: [
      {
        id: 'l16-3d-anomalies',
        title: '3D Ankylosed Primary Molar & Premature Loss Simulator',
        subtitle: 'Compare submerged ankylosed deciduous 2nd molar vs mesial tipping of 1st permanent molar.',
        sceneKind: 'embryology-eruption',
        mode: 'localized-anomalies',
        cameraPreset: { position: [0.4, 2.0, 5.8], target: [0.2, 0, 0] },
        controls: [
          {
            type: 'select',
            id: 'localAnomaly',
            label: 'Localized Etiologic Factor',
            options: [
              { value: 'none', label: 'Normal Eruption Balance' },
              { value: 'ankylosis', label: 'Submerged Ankylosed E (No PDL)' },
              { value: 'premature-loss-e', label: 'Premature Loss of E (6 Mesial Drift)' },
              { value: 'mesiodens', label: 'Ectopic Shift / Displacement' },
            ],
            defaultValue: 'ankylosis',
          },
          { type: 'slider', id: 'patientAge', label: 'Developmental Age', min: 7.5, max: 12.0, step: 0.25, unit: 'yrs', defaultValue: 9.5 },
        ],
        presets: [
          { id: 'submerged-e', label: 'Ankylosed Submerged E', values: { localAnomaly: 'ankylosis', patientAge: 9.5 } },
          { id: 'lost-e-drift', label: 'Premature Loss E → 6 Drift', values: { localAnomaly: 'premature-loss-e', patientAge: 9.0 } },
        ],
        clinicalNote:
          'Loss of a primary 2nd molar allows rapid mesial tipping and rotation of the 1st permanent molar into leeway space, requiring a space maintainer immediately or a space regainer later.',
      },
      {
        id: 'l16-3d-canine-path',
        title: '3D Maxillary Canine Ectopic Path & Transposition',
        subtitle: 'Inspect maxillary canine eruption path down lateral incisor root vs palatal displacement.',
        sceneKind: 'arch-occlusion',
        mode: 'local-canine',
        cameraPreset: { position: [3.2, 2.8, 5.8], target: [0.6, 0.2, 0.6] },
        controls: [
          { type: 'slider', id: 'canineDisplace', label: 'Canine Bucco-Palatal Offset', min: -1, max: 1, step: 0.1, unit: '', defaultValue: -0.7 },
          { type: 'slider', id: 'tractionProgress', label: 'Eruption / Traction Alignment', min: 0, max: 100, step: 5, unit: '%', defaultValue: 25 },
        ],
        presets: [
          { id: 'palatal-ectopic', label: 'Palatal Displacement', values: { canineDisplace: -0.8, tractionProgress: 10 } },
          { id: 'aligned-arch', label: 'Guided Into Arch', values: { canineDisplace: 0, tractionProgress: 100 } },
        ],
        clinicalNote:
          'Maxillary canines have the longest path of eruption (originating near the orbital floor) and rely on lateral incisor root guidance; transposition most commonly swaps upper canine and 1st premolar.',
      },
    ],
    sandboxes2D: [
      {
        kind: 'diagram',
        id: 'l16-2d-frenum',
        title: 'Diagnostic Blanch Test & Localized Etiology Pinboard',
        subtitle: 'Inspect blanch test steps, IOPA V-notching, and >6-month asymmetry rule.',
        diagramType: 'blanch-frenum',
        modes: [
          {
            id: 'frenum-blanch',
            label: 'High Frenum Blanch Test',
            visualPreset: 'normal',
            summary: 'Pull upper lip upwards/outwards → observe blanching of incisive papilla + V-shaped radiolucent notching of interdental crest on IOPA radiograph.',
            metrics: [{ label: 'Clinical Sign', value: 'Papilla Blanching' }, { label: 'IOPA Sign', value: 'V-Shaped Notch' }],
          },
          {
            id: 'asymmetry-6mo',
            label: '>6-Month Asymmetry Rule',
            visualPreset: 'alt',
            summary: 'If eruption of a permanent tooth lags its contralateral antimere by >6 months, obtain radiographs to rule out supernumerary, retained primary, cyst, or dilaceration.',
            metrics: [{ label: 'Threshold', value: '> 6 Months Delay' }, { label: 'First Action', value: 'Radiograph / Check' }],
          },
        ],
        hotspots: [
          { id: 'lf1', label: 'Tuberculate', x: 46, y: 30, title: 'Tuberculate Supernumerary', detail: 'Barrel-shaped palatal supernumerary with >1 cusp; rarely erupts and directly delays central incisor eruption.', metric: 'Remove + Track' },
          { id: 'lf2', label: 'Frenum V-Notch', x: 50, y: 50, title: 'Persistent Labial Frenum', detail: 'Thick fibrous attachment running between maxillary centrals down to incisive papilla blanches on lip elevation.', metric: 'Blanch Test +' },
          { id: 'lf3', label: 'Primary Loss', x: 78, y: 66, title: 'Premature C vs E Loss', detail: 'Unilateral primary C loss in crowded arch shifts centerline → consider balanced contralateral C extraction; primary E loss causes 6 mesial drift.', metric: 'Space Maintainer' },
        ],
      },
      {
        kind: 'compare',
        id: 'l16-2d-shapes',
        title: 'Tooth Shape & Supernumerary Differential Lab',
        subtitle: 'Contrast Fusion vs Gemination vs Concrescence and Conical vs Tuberculate supernumeraries.',
        items: [
          {
            id: 'fusion',
            label: 'Fusion vs Gemination',
            category: 'Morphodifferentiation',
            mechanism: 'Fusion joins two independent tooth germs (dentin confluent); Gemination attempts division of one single germ.',
            indications: ['Fusion: Clinical tooth count is REDUCED by 1 (counting double crown as 1)', 'Gemination: Clinical tooth count is NORMAL (counting double crown as 1)'],
            limitations: ['Supernumerary fused to a normal tooth can mimic gemination on tooth count'],
            metrics: [{ label: 'Fusion Count', value: '−1 Tooth' }, { label: 'Gemination Count', value: 'Normal' }],
          },
          {
            id: 'concrescence',
            label: 'Concrescence vs Dilaceration',
            category: 'Root Anomalies',
            mechanism: 'Concrescence fuses roots by cementum AFTER root formation; Dilaceration bends crown/root from developmental tilt or deciduous trauma.',
            indications: ['Concrescence: High extraction complication risk (fused molars)', 'Dilaceration: Severe trauma hook stops eruption or causes labial apex fenestration'],
            limitations: ['Dilacerated roots dictate surgical removal vs cautious orthodontic traction'],
            metrics: [{ label: 'Concrescence Tissue', value: 'Cementum' }, { label: 'Dilaceration Cause', value: 'Trauma / Dev.' }],
          },
          {
            id: 'supernumeraries',
            label: 'Conical (Mesiodens) vs Tuberculate vs Supplemental',
            category: 'Supernumerary Forms',
            mechanism: 'Localized hyperactivity of dental lamina produces extra teeth (~2% permanent dentition).',
            indications: ['Supplemental: Extra normal-looking tooth (e.g. extra lateral)', 'Conical: Peg midline mesiodens (may cause diastema/displacement)', 'Tuberculate: Palatal barrel-shaped blocking central eruption'],
            limitations: ['Odontomes (compound/complex) behave like hamartomas obstructing eruption'],
            metrics: [{ label: 'Sex Ratio', value: 'Males > Females' }, { label: 'Perm Prev.', value: '~2%' }],
          },
        ],
      },
      {
        kind: 'decision',
        id: 'l16-2d-premature',
        title: 'Premature Primary Tooth Loss Action Engine',
        subtitle: 'Select which deciduous tooth was lost prematurely to view arch consequences and protocol.',
        groups: [
          {
            id: 'tooth',
            label: 'Prematurely Lost Deciduous Tooth',
            choices: [
              { id: 'incisor', label: 'Primary Incisor (A/B)' },
              { id: 'canine', label: 'Primary Canine (C)' },
              { id: 'molar1', label: '1st Primary Molar (D)' },
              { id: 'molar2', label: '2nd Primary Molar (E)' },
            ],
          },
          {
            id: 'crowding',
            label: 'Arch Alignment Status',
            choices: [
              { id: 'spaced', label: 'Spaced / Ideal' },
              { id: 'crowded', label: 'Crowded Arch' },
            ],
          },
        ],
        rules: [
          {
            match: { tooth: 'incisor', crowding: '*' },
            headline: 'Minimal Space Effect — Observe',
            protocol: 'Premature loss of primary incisors has minimal effect on permanent arch space in most arches.',
            cautions: ['Assess parental esthetic/speech concerns or underlying trauma'],
            badge: 'Observe',
          },
          {
            match: { tooth: 'canine', crowding: 'crowded' },
            headline: 'High Risk of Centerline Shift — Consider Balancing Extraction',
            protocol: 'Unilateral loss of a primary canine in a crowded arch causes the midline to deviate toward the lost side. Balance by extracting the contralateral C, or hold centerline.',
            cautions: ['Always check radiographs to see whether permanent canine or lateral resorbed C'],
            badge: 'Balance / Maintain',
          },
          {
            match: { tooth: 'molar2', crowding: '*' },
            headline: 'Urgent Space Maintainer / Space Regainer',
            protocol: 'Early loss of the 2nd primary molar lets the 1st permanent molar drift, tip, and rotate mesially into leeway space, impacting the 2nd premolar. Place space maintainer immediately (or regainer if drift occurred).',
            cautions: ['Check whether 1st permanent molar has already mesially migrated'],
            badge: 'Space Maintainer',
          },
        ],
        fallbackOutcome: {
          headline: 'Observe Eruption & Measure Space Periodically',
          protocol: 'Primary 1st molar (D) loss usually warrants observation unless crowding threatens midline shift or 1st permanent molar mesial drift.',
          cautions: ['Follow >6-month contralateral asymmetry rule'],
          badge: 'Monitor',
        },
      },
      {
        kind: 'quiz',
        id: 'l16-2d-quiz',
        title: 'Localized Etiologic Factors Quiz',
        subtitle: 'Verify supernumerary classifications, tooth counts, and ankylosis signs.',
        questions: [
          {
            id: 'l16-q1',
            stem: 'Counting an abnormal double tooth as one unit, which condition leaves the TOTAL clinical tooth count REDUCED by one?',
            options: [
              { id: 'a', text: 'Fusion of two normal tooth germs', isCorrect: true, rationale: 'Fusion joins two adjacent germs, reducing the total tooth count by 1; gemination splits 1 germ so total count remains normal.' },
              { id: 'b', text: 'Gemination', isCorrect: false, rationale: 'Gemination divides one germ, preserving a normal clinical count.' },
              { id: 'c', text: 'Dilaceration', isCorrect: false, rationale: 'Dilaceration alters crown-root angulation, not tooth count.' },
            ],
          },
          {
            id: 'l16-q2',
            stem: 'Which supernumerary type is typically barrel-shaped, located palatal to maxillary central incisors, rarely erupts, and commonly prevents central incisor eruption?',
            options: [
              { id: 'a', text: 'Tuberculate supernumerary', isCorrect: true, rationale: 'Tuberculate supernumeraries are palatal, multi-cusped/barrel-shaped, and a classic cause of delayed maxillary central eruption.' },
              { id: 'b', text: 'Supplemental lateral incisor', isCorrect: false, rationale: 'Supplemental supernumeraries resemble normal teeth and typically erupt into crowding.' },
              { id: 'c', text: 'Distomolar', isCorrect: false, rationale: 'Distomolars occur distal to third molars.' },
            ],
          },
          {
            id: 'l16-q3',
            stem: 'What radiographic and clinical hallmark defines an ankylosed ("submerged") deciduous molar?',
            options: [
              { id: 'a', text: 'Loss of periodontal ligament space (fusion to bone) with vertical infraocclusion below adjacent occlusal plane', isCorrect: true, rationale: 'Absence of PDL stops alveolar vertical eruption while neighboring teeth continue growing vertically.' },
              { id: 'b', text: 'Hypermobile crown with widened PDL space', isCorrect: false, rationale: 'Ankylosed teeth are immobile and produce a dull/solid percussion note.' },
              { id: 'c', text: 'Cementum fusion occurring exclusively between two third molars', isCorrect: false, rationale: 'Cementum fusion between adjacent roots is concrescence.' },
            ],
          },
        ],
      },
    ],
    references: [
      'Prof. Dr. Yassir Abdulkadhim Yassir — Etiology of Malocclusion: Localized Factors (Year 5 Lecture 16, University of Baghdad).',
    ],
    clinicalReviewNote: 'Radiographic localization is essential before extracting any supernumerary or submerged primary tooth to protect developing permanent germs.',
  },

  // =========================================================================
  // LECTURE 17: CROSSBITE
  // =========================================================================
  {
    id: 'lecture-17',
    number: 17,
    tabLabel: 'Lec 17 · Crossbite',
    title: 'Crossbite Classification, Functional Shifts & Expansion Mechanics',
    pdfFile: 'ortho__17__dc48953c.pdf',
    pdfHeaderNote: 'Year 5 Lecture 17',
    instructor: 'Prof. Dr. Yassir Abdulkadhim Yassir',
    module: 'transverse-vertical',
    moduleLabel: 'Transverse & Vertical',
    objectives: [
      'Classify anterior and posterior crossbites (Dental, Skeletal, Functional; Unilateral/Bilateral; Buccal vs Lingual/Scissor bite).',
      'Diagnose mandibular displacement on closure in unilateral posterior crossbite vs true skeletal asymmetry.',
      'Compare Slow (Jackscrew, Coffin, Quad Helix) vs Rapid Maxillary Expansion (HYRAX, Haas, MARPE, SARPE) and overcorrection/retention rules.',
    ],
    keyConcepts: [
      {
        id: 'l17-c1',
        title: 'Functional Shift Unilateral vs Bilateral Crossbite',
        summary:
          'A mildly narrow maxilla creates cusp-to-cusp interference → patient shifts mandible laterally to get occlusion → unilateral posterior crossbite WITH shift (needs bilateral expansion). True unilateral skeletal needs unilateral mechanics.',
        metrics: ['With Shift = Bilateral Exp.', 'Without Shift = True Unilat.'],
      },
      {
        id: 'l17-c2',
        title: 'Slow vs Rapid Maxillary Expansion Rates',
        summary:
          'Slow (Jackscrew/Quad Helix): 1–2 quarter-turns/week (0.25–0.5 mm/wk), mostly dental. Rapid (HYRAX/Haas/MARPE): 1–2 quarter-turns/day (0.25–0.5 mm/day), opens mid-palatal suture + transient midline diastema.',
        metrics: ['Slow: 0.25–0.5 mm/wk', 'RME: 0.25–0.5 mm/day'],
      },
      {
        id: 'l17-c3',
        title: 'Overcorrection, Palatal Cusp Drop & Retention',
        summary:
          'Overexpand until upper palatal cusps occlude lingual inclines of lower buccal cusps. Watch palatal cusp drop hinging mandible open (counter with buccal root torque/capping). Retain RME fixed 3 months.',
        metrics: ['3-Mo Fixed RME Retention', 'Overcorrect Cusps'],
      },
    ],
    sandboxes3D: [
      {
        id: 'l17-3d-shift',
        title: '3D Functional Mandibular Shift & Bilateral Expansion Rig',
        subtitle: 'Toggle mandibular displacement, adjust palatal expansion, and inspect HYRAX/Quad-Helix mechanics.',
        sceneKind: 'arch-occlusion',
        mode: 'crossbite-shift',
        cameraPreset: { position: [0, 5.2, 6.2], target: [0, 0, -0.2] },
        controls: [
          { type: 'slider', id: 'mandibularShiftMm', label: 'Functional Mandibular Shift', min: -3, max: 3, step: 0.5, unit: 'mm', defaultValue: 2.0 },
          { type: 'slider', id: 'expansionMm', label: 'Maxillary Arch Expansion', min: -2, max: 7, step: 0.5, unit: 'mm', defaultValue: 0 },
          { type: 'toggle', id: 'applianceActive', label: 'Show Palatal Expander', defaultValue: true },
          { type: 'slider', id: 'overjetMm', label: 'Anterior Crossbite Overjet', min: -2, max: 4, step: 0.5, unit: 'mm', defaultValue: 2.5 },
        ],
        presets: [
          { id: 'unilat-shift', label: 'Unilat. Crossbite + Shift', values: { mandibularShiftMm: 2.5, expansionMm: -1.5, applianceActive: true, overjetMm: 2.0 } },
          { id: 'expanded-centered', label: 'Expanded & Centered', values: { mandibularShiftMm: 0, expansionMm: 4.5, applianceActive: true, overjetMm: 2.5 } },
          { id: 'ant-xbite', label: 'Anterior Crossbite', values: { mandibularShiftMm: 0, expansionMm: 0, applianceActive: false, overjetMm: -1.5 } },
        ],
        clinicalNote:
          'Correcting bilateral maxillary constriction with symmetric expansion eliminates the premature occlusal contact and allows the mandible to self-center without a functional shift.',
      },
      {
        id: 'l17-3d-hyrax',
        title: '3D HYRAX Mid-Palatal Split vs Quad Helix & Palatal Cusp Drop',
        subtitle: 'Compare HYRAX skeletal suture split vs Quad Helix and toggle buccal root torque protection.',
        sceneKind: 'biomechanics-force',
        mode: 'expansion-hyrax-quad',
        cameraPreset: { position: [0, 4.2, 5.2], target: [0, 0, 0] },
        controls: [
          {
            type: 'select',
            id: 'expanderType',
            label: 'Expander Design',
            options: [
              { value: 'hyrax', label: 'HYRAX RME (Skeletal Split)' },
              { value: 'quad', label: 'Quad Helix (Slow Dentoalveolar)' },
            ],
            defaultValue: 'hyrax',
          },
          { type: 'slider', id: 'screwTurns', label: 'Expansion Activation (×0.25mm)', min: 0, max: 24, step: 1, unit: 'turns', defaultValue: 12 },
          { type: 'toggle', id: 'buccalTorque', label: 'Add Buccal Root Torque', defaultValue: false },
        ],
        presets: [
          { id: 'hyrax-split', label: 'HYRAX 20 Turns (5mm)', values: { expanderType: 'hyrax', screwTurns: 20, buccalTorque: false } },
          { id: 'quad-torque', label: 'Quad Helix + Torque', values: { expanderType: 'quad', screwTurns: 10, buccalTorque: true } },
        ],
        clinicalNote:
          'Buccal tipping during expansion swings palatal cusps downward, rotating the mandible open and increasing lower facial height; adding buccal root torque minimizes this drop.',
      },
    ],
    sandboxes2D: [
      {
        kind: 'diagram',
        id: 'l17-2d-quad',
        title: 'Anterior & Posterior Crossbite Appliance Mechanics',
        subtitle: 'Explore Quad Helix anterior bridge vs outer arms, Z-spring activation, and scissor-bite cross-elastics.',
        diagramType: 'crossbite-mechanics',
        modes: [
          {
            id: 'quad-arms',
            label: 'Quad Helix Activation',
            visualPreset: 'alt',
            summary: 'Activating the anterior bridge expands the molars; activating the outer arms expands the premolar/canine segments. Particularly useful in cleft palate.',
            metrics: [{ label: 'Ant. Bridge', value: 'Molar Expansion' }, { label: 'Outer Arm', value: 'PM / Canine Exp.' }],
          },
          {
            id: 'ant-zspring',
            label: 'Z-Spring & Bite Plane',
            visualPreset: 'normal',
            summary: 'Single/2-tooth anterior crossbite: removable appliance with Z-spring / recurved Z-spring + posterior bite plane to disengage bite; positive overbite retains result.',
            metrics: [{ label: 'Retention Key', value: 'Positive Overbite' }, { label: 'Bodily Root', value: 'Fixed Appliance' }],
          },
        ],
        hotspots: [
          { id: 'x1', label: 'Ant. Z-Spring', x: 50, y: 24, title: 'Anterior Crossbite Correction', detail: 'Tongue blade (5–10 min) for erupting tip, Z-spring/screw + posterior bite plane for tipping, or fixed appliance when apical root movement is needed.', metric: 'Needs +Overbite' },
          { id: 'x2', label: 'Scissor Bite', x: 24, y: 58, title: 'Lingual Crossbite (Scissor Bite)', detail: 'Upper posterior tooth lies completely buccal to lower counterpart; treat with cross-elastics (upper buccal to lower lingual button) + bite clearance.', metric: 'Cross-Elastic' },
          { id: 'x3', label: 'RME Suture', x: 50, y: 55, title: 'HYRAX / MARPE / SARPE', detail: 'Adolescent midpalatal suture opens with HYRAX/Haas; post-pubertal sutures utilize MARPE (miniscrew-assisted) or SARPE (surgically assisted).', metric: '3-Mo Fixed Ret.' },
        ],
      },
      {
        kind: 'calculator',
        id: 'l17-2d-rate',
        title: 'Slow vs Rapid Expansion Rate & Turn Calculator',
        subtitle: 'Calculate total millimeter expansion and distinguish slow dental vs rapid skeletal regimens.',
        calculatorType: 'screw-expansion-rate',
        description: 'Each quarter-turn equals 0.25 mm; RME turns 1–2×/day vs slow 1–2×/week.',
      },
      {
        kind: 'decision',
        id: 'l17-2d-decision',
        title: 'Crossbite Clinical Management Selector',
        subtitle: 'Select crossbite site, shift, and patient skeletal maturity.',
        groups: [
          {
            id: 'site',
            label: 'Crossbite Presentation',
            choices: [
              { id: 'ant-dental', label: 'Anterior Dental (1–2 Teeth)' },
              { id: 'ant-skeletal', label: 'Anterior Skeletal (Cl III)' },
              { id: 'post-shift', label: 'Unilateral Post. WITH Shift' },
              { id: 'post-noshift', label: 'Unilateral Post. NO Shift' },
              { id: 'scissor', label: 'Single-Tooth Scissor Bite' },
            ],
          },
          {
            id: 'stage',
            label: 'Growth Stage',
            choices: [
              { id: 'growing', label: 'Growing Child / Early Teen' },
              { id: 'adult', label: 'Skeletally Mature Adult' },
            ],
          },
        ],
        rules: [
          {
            match: { site: 'ant-dental', stage: '*' },
            headline: 'Z-Spring / Screw Appliance + Posterior Bite Plane (or Fixed)',
            protocol: 'Ensure adequate space and sufficient post-treatment positive overbite to self-retain the corrected incisor; use fixed appliances if bodily root movement is required.',
            cautions: ['Without positive overbite, labial relapse is rapid'],
            badge: 'Dentoalveolar',
          },
          {
            match: { site: 'ant-skeletal', stage: 'growing' },
            headline: 'Delaire/Petit Protraction Facemask + RME (or Frankel III)',
            protocol: 'Maxillary retrognathism in growing children responds best to protraction facemask combined with RME prior to pubertal spurt.',
            cautions: ['Assess family Class III history and vertical proportions'],
            badge: 'Growth Mod.',
          },
          {
            match: { site: 'ant-skeletal', stage: 'adult' },
            headline: 'Combined Orthodontics & Orthognathic Surgery',
            protocol: 'Skeletal Class III anterior crossbite in adults cannot be corrected skeletally with facemask; evaluate camouflage limits vs surgical LeFort I / BSSO.',
            cautions: ['Avoid irreversible camouflage extractions if surgery is indicated'],
            badge: 'Surgical',
          },
          {
            match: { site: 'post-shift', stage: '*' },
            headline: 'Bilateral Maxillary Expansion (Eliminate Deflection)',
            protocol: 'Grind premature deciduous canine interferences first if localized; otherwise expand symmetrically (Quad Helix, Jackscrew, or RME/MARPE in adults) to eliminate mandibular shift.',
            cautions: ['Overcorrect palatal cusps against lower buccal lingual inclines'],
            badge: 'Bilateral Exp.',
          },
          {
            match: { site: 'post-noshift', stage: '*' },
            headline: 'Unilateral Expansion Mechanics',
            protocol: 'True unilateral crossbite without mandibular displacement reflects asymmetric arch constriction/skeletal base and warrants asymmetric unilateral expansion.',
            cautions: ['Maintain contralateral anchorage to avoid overexpanding normal side'],
            badge: 'Unilateral Exp.',
          },
          {
            match: { site: 'scissor', stage: '*' },
            headline: 'Cross-Elastics (Upper Buccal → Lower Lingual) + Bite Clearance',
            protocol: 'Bond lingual button/cleat on lower tooth and buccal hook on upper tooth; place occlusal bite blocks temporarily to allow cusps to jump clear.',
            cautions: ['Monitor vertical extrusion from cross-elastics in high-angle patients'],
            badge: 'Cross-Elastic',
          },
        ],
        fallbackOutcome: {
          headline: 'Evaluate Skeletal Maturity & Arch Symmetry',
          protocol: 'Assess RME vs MARPE/SARPE depending on midpalatal suture fusion.',
          cautions: [],
          badge: 'Transverse Tx',
        },
      },
      {
        kind: 'quiz',
        id: 'l17-2d-quiz',
        title: 'Crossbite Management Quiz',
        subtitle: 'Check expansion mechanics, RME retention, and functional displacement.',
        questions: [
          {
            id: 'l17-q1',
            stem: 'Which treatment approach is indicated for a unilateral posterior crossbite WITH a lateral mandibular displacement on closure?',
            options: [
              { id: 'a', text: 'Bilateral symmetric maxillary expansion (e.g., Quad Helix or Jackscrew)', isCorrect: true, rationale: 'A functional shift arises from symmetric mild maxillary constriction; bilateral expansion eliminates the cusp interference and re-centers the mandible.' },
              { id: 'b', text: 'Unilateral expansion strictly on the non-crossbite side', isCorrect: false, rationale: 'Non-crossbite side expansion would worsen asymmetry.' },
              { id: 'c', text: 'Immediate BSSO surgery at age 8', isCorrect: false, rationale: 'Growing patients with functional shifts respond simply to expansion.' },
            ],
          },
          {
            id: 'l17-q2',
            stem: 'After completing active RME with a HYRAX appliance, how long should the fixed expander remain in place for suture bone infill?',
            options: [
              { id: 'a', text: '3 months fixed retention (followed by removable/TPA retention)', isCorrect: true, rationale: 'Lecture 17 specifies keeping the RME cemented passively for 3 months to allow bony consolidation across the midpalatal suture.' },
              { id: 'b', text: 'Remove on the exact day active turns stop', isCorrect: false, rationale: 'Immediate removal leads to rapid skeletal rebound across the unossified suture.' },
              { id: 'c', text: '7 days only', isCorrect: false, rationale: '7 days is insufficient for palatal osteogenesis.' },
            ],
          },
          {
            id: 'l17-q3',
            stem: 'On a Quad Helix appliance, which component primarily expands the molar region vs the premolar/canine region?',
            options: [
              { id: 'a', text: 'Anterior bridge expands molars; outer arms expand premolars/canines', isCorrect: true, rationale: 'Plier adjustment of the anterior bridge increases intermolar width, whereas adjusting the outer arms expands anteriorly.' },
              { id: 'b', text: 'Anterior bridge intrudes lower incisors', isCorrect: false, rationale: 'Quad Helix is a palatal maxillary expander.' },
              { id: 'c', text: 'Outer arms split the mandibular symphysis', isCorrect: false, rationale: 'Quad Helix acts on the maxillary arch.' },
            ],
          },
        ],
      },
    ],
    references: [
      'Prof. Dr. Yassir Abdulkadhim Yassir — Crossbite (Year 5 Lecture 17, University of Baghdad).',
    ],
    clinicalReviewNote: 'Verify midpalatal suture maturation before choosing conventional RME vs MARPE/SARPE in late adolescents and adults.',
  },

  // =========================================================================
  // LECTURE 18: DEEP BITE
  // =========================================================================
  {
    id: 'lecture-18',
    number: 18,
    tabLabel: 'Lec 18 · Deep Bite',
    title: 'Vertical Plane Discrepancies: Deep Bite',
    pdfFile: 'ortho__18__7ad660f2.pdf',
    pdfHeaderNote: 'Year 5 Lecture 18',
    instructor: 'Prof. Dr. Ali I. Al-Bustani',
    module: 'transverse-vertical',
    moduleLabel: 'Transverse & Vertical',
    objectives: [
      'Recognize normal overbite (2–4 mm / 1/3–1/2 lower incisor), facial thirds, and forward mandibular growth rotation.',
      'Differentiate deep bite leveling mechanics: Relative intrusion, True incisor intrusion, Molar extrusion, and Incisor proclination.',
      'Protect upper incisor smile display and prescribe nocturnal anterior bite-plane retention through late teens.',
    ],
    keyConcepts: [
      {
        id: 'l18-c1',
        title: 'Forward Growth Rotation & Ceph Features',
        summary:
          'Deep bite presents reduced LAFH, low flat MPA, long ramus, acute gonial angle, deep mentolabial sulcus, prominent pogonion, and an exaggerated Curve of Spee.',
        metrics: ['Normal OB: 2–4 mm', 'Low MPA · Deep Sulcus'],
      },
      {
        id: 'l18-c2',
        title: 'Growing vs Adult Overbite Mechanics',
        summary:
          'Growing patients tolerate posterior extrusion via flat anterior bite plane (FABP) or functional appliances. Adults cannot adapt muscularly to posterior extrusion (high relapse), preferring true incisor intrusion.',
        metrics: ['Growing: Bite Plane OK', 'Adult: Intrude Incisors'],
      },
      {
        id: 'l18-c3',
        title: 'Incisor Display & Retention Pearls',
        summary:
          'Avoid over-intruding upper incisors (causes premature facial aging—reserve upper intrusion only for gummy smiles). Retain with night-time anterior bite-plane retainer until late teens.',
        metrics: ['Protect Smile Display', 'Non-Ext Preferred'],
      },
    ],
    sandboxes3D: [
      {
        id: 'l18-3d-mechanics',
        title: '3D Deep Bite Correction: FABP Molar Extrusion vs Incisor Intrusion',
        subtitle: 'Adjust MMPA, Curve of Spee, upper incisor torque, and toggle Flat Anterior Bite Plane.',
        sceneKind: 'craniofacial-ceph',
        mode: 'deep-bite',
        cameraPreset: { position: [0.6, 0.7, 7.2], target: [1.0, -0.3, 0] },
        controls: [
          { type: 'slider', id: 'mmpaDeg', label: 'Mandibular Plane Angle', min: 16, max: 32, step: 1, unit: '°', defaultValue: 20 },
          { type: 'slider', id: 'curveOfSpeeMm', label: 'Curve of Spee Depth', min: 1, max: 6, step: 0.5, unit: 'mm', defaultValue: 4.5 },
          { type: 'slider', id: 'upperIncAngle', label: 'Upper Incisor Inclination', min: 90, max: 118, step: 1, unit: '°', defaultValue: 96 },
          { type: 'toggle', id: 'bitePlane', label: 'Flat Anterior Bite Plane (FABP)', defaultValue: false },
        ],
        presets: [
          { id: 'deep-lowangle', label: 'Low-Angle Deep Bite', values: { mmpaDeg: 18, curveOfSpeeMm: 5.0, upperIncAngle: 94, bitePlane: false } },
          { id: 'fabp-open', label: 'FABP Posterior Eruption', values: { mmpaDeg: 24, curveOfSpeeMm: 2.0, upperIncAngle: 108, bitePlane: true } },
        ],
        clinicalNote:
          'Bodily retraction/palatal root torque of upper incisors—rather than simple tipping—establishes a proper inter-incisal angle and occlusal stop to resist deep bite relapse.',
      },
      {
        id: 'l18-3d-spee',
        title: '3D Deep Overbite & Arch Perimeter Inter-Incisal Rig',
        subtitle: 'Inspect exaggerated anterior overlap and traumatic palatal impingement on the 3D arch.',
        sceneKind: 'arch-occlusion',
        mode: 'deep-bite-arch',
        cameraPreset: { position: [0, 2.2, 6.2], target: [0, 0, 0] },
        controls: [
          { type: 'slider', id: 'overbiteMm', label: 'Vertical Overbite', min: 2, max: 8, step: 0.5, unit: 'mm', defaultValue: 6.5 },
          { type: 'slider', id: 'overjetMm', label: 'Overjet', min: 1, max: 7, step: 0.5, unit: 'mm', defaultValue: 2.0 },
          { type: 'slider', id: 'crowdingMm', label: 'Anterior Crowding', min: 0, max: 8, step: 0.5, unit: 'mm', defaultValue: 3.5 },
        ],
        presets: [
          { id: 'traumatic-ob', label: 'Traumatic Complete OB', values: { overbiteMm: 7.5, overjetMm: 1.5, crowdingMm: 4.5 } },
          { id: 'normal-ob', label: 'Corrected 2.5 mm OB', values: { overbiteMm: 2.5, overjetMm: 2.5, crowdingMm: 0 } },
        ],
        clinicalNote:
          'Deep bite may be complete onto palatal mucosa or labial lower gingiva (traumatic overbite) and is preferentially treated non-extraction in low-angle patients.',
      },
    ],
    sandboxes2D: [
      {
        kind: 'diagram',
        id: 'l18-2d-thirds',
        title: 'Rule of Facial Thirds & Lower-Lip 1/3–2/3 Proportion Interactive Map',
        subtitle: 'Switch between balanced facial thirds and low-angle forward growth rotation.',
        diagramType: 'facial-thirds',
        modes: [
          {
            id: 'balanced',
            label: 'Ideal Facial Thirds',
            visualPreset: 'normal',
            summary: 'Trichion–Glabella, Glabella–Subnasale, and Subnasale–Menton are equal thirds; within the lower third, upper lip = 1/3 and lower lip+chin = 2/3.',
            metrics: [{ label: 'Normal OB', value: '2–4 mm (1/3–1/2)' }, { label: 'Upper Lip', value: '1/3 Lower Third' }],
          },
          {
            id: 'deep',
            label: 'Deep Bite / Forward Rotation',
            visualPreset: 'deep',
            summary: 'Anticlockwise mandibular growth rotation compresses lower anterior face height, deepens the mentolabial fold, and makes pogonion more prominent.',
            metrics: [{ label: 'Gonial Angle', value: 'Acute / Right' }, { label: 'Ramus Height', value: 'Long' }],
          },
        ],
        hotspots: [
          { id: 'db1', label: 'Lower 1/3', x: 55, y: 74, title: 'Subnasale–Menton Reduced', detail: 'Low flat MPA and reduced lower facial height characterize skeletal deep bite.', metric: 'Low MPA' },
          { id: 'db2', label: 'Incisor Display', x: 64, y: 60, title: 'Protect Upper Incisor Show', detail: 'Over-intruding upper incisors prematurely ages the smile; intrude upper incisors ONLY if gummy smile exists.', metric: 'Smile Esthetics' },
          { id: 'db3', label: 'Night FABP', x: 40, y: 58, title: 'Retention Until Late Teens', detail: 'Continue nocturnal upper removable retainer with flat anterior bite plane to counter ongoing forward mandibular growth.', metric: 'Late-Teens Ret.' },
        ],
      },
      {
        kind: 'calculator',
        id: 'l18-2d-calc',
        title: 'Curve of Spee & Inter-Incisal Angle Leveling Calculator',
        subtitle: 'Quantify space required to level Spee and target inter-incisal angle.',
        calculatorType: 'deepbite-spee-calc',
        description: 'Values matched strictly to Lecture 12 & 18 benchmarks.',
      },
      {
        kind: 'compare',
        id: 'l18-2d-4ways',
        title: '4 Ways to Reduce Deep Bite: Growing vs Adult Comparison',
        subtitle: 'Evaluate stability, vertical effects, and smile-line impact across all 4 mechanics.',
        items: [
          {
            id: 'posterior-extrude',
            label: 'Buccal Extrusion / Relative Intrusion',
            category: 'Growing Patients',
            mechanism: 'Disocclude posterior teeth (FABP / myofunctional) so molars erupt vertically as vertical growth accommodates.',
            indications: ['Growing patients with reduced vertical proportions', 'Flat anterior bite plane + lower fixed appliance'],
            limitations: ['High relapse in adults (pterygomasseteric sling intrudes molars back)', 'Contraindicated in high-angle / gummy smile'],
            metrics: [{ label: 'Best Age', value: 'Growing' }, { label: 'Face Height', value: 'Increases' }],
          },
          {
            id: 'true-intrude',
            label: 'True Incisor Intrusion (TADs / Utility Arch)',
            category: 'Adults & Gummy Smiles',
            mechanism: 'Apically directed intrusive force moves incisors into alveolar bone without extruding molars.',
            indications: ['Non-growing adults', 'Patients with excessive maxillary gingival display (gummy smile)', 'Lower incisor intrusion when upper display is normal'],
            limitations: ['Risk of apical root resorption', 'Continuous wires without TADs extrude molars instead'],
            metrics: [{ label: 'Best Age', value: 'Adults' }, { label: 'Relapse Risk', value: 'Lower in Adults' }],
          },
          {
            id: 'procline',
            label: 'Incisor Proclination',
            category: 'Retroclined Incisors',
            mechanism: 'Labial crown tipping rotates the incisal edge upward/forward, decreasing vertical overlap.',
            indications: ['Retroclined incisors (Class II div 2) or trapped lower incisors'],
            limitations: ['Unstable if lower incisors are pushed beyond neutral soft-tissue balance'],
            metrics: [{ label: 'Inter-Incisal', value: 'Decreases' }, { label: 'Limit', value: 'Neutral Zone' }],
          },
        ],
      },
      {
        kind: 'quiz',
        id: 'l18-2d-quiz',
        title: 'Deep Bite Biomechanics Quiz',
        subtitle: 'Test adult vs growing mechanics, facial thirds, and smile esthetics.',
        questions: [
          {
            id: 'l18-q1',
            stem: 'Why is posterior molar extrusion discouraged as the primary method for deep bite correction in ADULTS?',
            options: [
              { id: 'a', text: 'Adults lack compensatory vertical condylar growth, so masticatory forces cause posterior relapse', isCorrect: true, rationale: 'Lecture 18 notes that adult jaws cannot adapt to molar extrusion, leading to high relapse; incisor intrusion is preferred.' },
              { id: 'b', text: 'Molars cannot erupt once roots are complete under any force', isCorrect: false, rationale: 'Molars can be extruded mechanically, but neuromuscular/occlusal forces drive relapse without growth.' },
              { id: 'c', text: 'Molar extrusion causes excessive gingival show on smiling', isCorrect: false, rationale: 'Upper incisor intrusion—not molar extrusion—reduces upper incisor smile display.' },
            ],
          },
          {
            id: 'l18-q2',
            stem: 'In which deep-bite clinical situation is TRUE intrusion of the UPPER incisors specifically desirable?',
            options: [
              { id: 'a', text: 'Patient presenting with an excessive upper gingival ("gummy") smile', isCorrect: true, rationale: 'Intruding upper incisors in patients with normal/low incisor display ages the smile; reserve it for excessive gingival show.' },
              { id: 'b', text: 'Patient with minimal upper incisor show at rest and smiling', isCorrect: false, rationale: 'Upper intrusion would hide the incisors further and cause premature facial aging.' },
              { id: 'c', text: 'Patient requiring molar uprighting only', isCorrect: false, rationale: 'Does not determine upper incisor intrusion.' },
            ],
          },
          {
            id: 'l18-q3',
            stem: 'Equilibrium theory emphasizes that which property of soft-tissue or occlusal force has the GREATEST impact on vertical tooth position?',
            options: [
              { id: 'a', text: 'Duration of light resting forces (> magnitude)', isCorrect: true, rationale: 'Duration (> ~6 hours/day) governs tooth equilibrium far more than brief heavy biting magnitudes.' },
              { id: 'b', text: 'Peak clenching force in Newtons during meals', isCorrect: false, rationale: 'Chewing forces are short-duration and do not move teeth.' },
              { id: 'c', text: 'Crown width alone', isCorrect: false, rationale: 'Equilibrium depends on resting force duration.' },
            ],
          },
        ],
      },
    ],
    references: [
      'Prof. Dr. Ali I. Al-Bustani — Vertical Plane Discrepancies: Deep Bite (Year 5 Lecture 18, University of Baghdad).',
    ],
    clinicalReviewNote: 'Evaluate resting and smiling upper incisor display before deciding between upper vs lower incisor intrusion.',
  },

  // =========================================================================
  // LECTURE 19: OPEN BITE
  // =========================================================================
  {
    id: 'lecture-19',
    number: 19,
    tabLabel: 'Lec 19 · Open Bite',
    title: 'Vertical Plane Discrepancies: Open Bite',
    pdfFile: 'ortho__19__1af5d1bd.pdf',
    pdfHeaderNote: 'Year 5 Lecture 19',
    instructor: 'Prof. Dr. Ali I. Al-Bustani',
    module: 'transverse-vertical',
    moduleLabel: 'Transverse & Vertical',
    objectives: [
      'Differentiate skeletal (VME, short ramus, downward/backward mandibular rotation, divergent growth) vs habit/dental open bite.',
      'Apply the 1:2 posterior-to-anterior lever ratio in molar intrusion and mandibular autorotation.',
      'Select age-appropriate vertical control: High-pull headgear / intrusion splint / Vertical Activator (child) vs TAD molar intrusion / LeFort I impaction (adult).',
    ],
    keyConcepts: [
      {
        id: 'l19-c1',
        title: 'Adaptive Tongue Thrust vs Primary Cause',
        summary:
          'Most tongue thrusting is adaptive to seal the anterior gap—proven because open bites relapse-free close immediately after surgical maxillary impaction.',
        metrics: ['Adaptive Seal Common', '1 mm Molar = 2 mm Ant.'],
      },
      {
        id: 'l19-c2',
        title: 'Cephalometric High-Angle Signature',
        summary:
          'Steep MPA, short mandibular ramus, marked antegonial notch, obtuse gonial angle, increased saddle angle, and increased anterior lower facial height (ALFH) + lip incompetence.',
        metrics: ['Steep MPA · Antegonial Notch', 'High ALFH'],
      },
      {
        id: 'l19-c3',
        title: 'Vertical Control & Clinical Contraindications',
        summary:
          'Intrude posterior buccal segments (High-pull HG, Vertical Activator, TADs, or posterior LeFort I impaction) to induce forward autorotation. NEVER use Class II/III elastics or extrude molars.',
        metrics: ['Avoid Class II/III Elastics', 'Retain Late Teens/20s'],
      },
    ],
    sandboxes3D: [
      {
        id: 'l19-3d-autorotation',
        title: '3D Mandibular Autorotation & Posterior Molar Intrusion Rig',
        subtitle: 'Compare high-angle open bite vs forward mandibular autorotation from molar intrusion / LeFort I posterior impaction.',
        sceneKind: 'craniofacial-ceph',
        mode: 'open-bite',
        cameraPreset: { position: [0.4, 0.7, 7.4], target: [0.9, -0.3, 0] },
        controls: [
          { type: 'slider', id: 'mmpaDeg', label: 'Mandibular Plane Angle', min: 26, max: 42, step: 1, unit: '°', defaultValue: 37 },
          { type: 'slider', id: 'leFortImpMm', label: 'Posterior Impaction / Molar Intrusion', min: 0, max: 5, step: 0.5, unit: 'mm', defaultValue: 0 },
          {
            type: 'select',
            id: 'headgearMode',
            label: 'Vertical Control Vector',
            options: [
              { value: 'none', label: 'Uncontrolled Vertical' },
              { value: 'high-pull', label: 'High-Pull Headgear / TAD Intrusion' },
            ],
            defaultValue: 'high-pull',
          },
        ],
        presets: [
          { id: 'skeletal-aob', label: 'Skeletal Open Bite (Steep MPA)', values: { mmpaDeg: 39, leFortImpMm: 0, headgearMode: 'none' } },
          { id: 'autorotate-closed', label: 'Post. Impaction Autorotation', values: { mmpaDeg: 35, leFortImpMm: 3.5, headgearMode: 'high-pull' } },
        ],
        clinicalNote:
          'Intruding posterior maxillary molars (TADs or High-pull headgear in growth) or surgically impacting the posterior maxilla rotates the mandible upward and forward, closing the anterior open bite.',
      },
      {
        id: 'l19-3d-habit-arch',
        title: '3D Anterior Open Bite Arch, Narrow Maxilla & Proclined Incisors',
        subtitle: 'Explore digit-sucking asymmetry, constricted upper arch crossbite, and molar extrusion vs intrusion.',
        sceneKind: 'arch-occlusion',
        mode: 'open-bite-arch',
        cameraPreset: { position: [0, 2.0, 6.2], target: [0, 0, 0] },
        controls: [
          { type: 'slider', id: 'overbiteMm', label: 'Anterior Overbite (− = Open Bite)', min: -4, max: 3, step: 0.5, unit: 'mm', defaultValue: -2.5 },
          { type: 'slider', id: 'expansionMm', label: 'Maxillary Width Expansion', min: -2, max: 5, step: 0.5, unit: 'mm', defaultValue: -1.5 },
          { type: 'toggle', id: 'tadsActive', label: 'Posterior Intrusion TADs', defaultValue: true },
        ],
        presets: [
          { id: 'habit-aob', label: 'Digit-Sucking AOB + Narrow Mx', values: { overbiteMm: -3.0, expansionMm: -1.5, tadsActive: false } },
          { id: 'tad-closed', label: 'TAD Intrusion Closed Bite', values: { overbiteMm: 2.0, expansionMm: 2.5, tadsActive: true } },
        ],
        clinicalNote:
          'Avoid extruding molars during crossbite expansion in open-bite patients, and avoid Class II/III elastics which extrude posterior teeth and hinge the mandible downward.',
      },
    ],
    sandboxes2D: [
      {
        kind: 'calculator',
        id: 'l19-2d-lever',
        title: '1:2 Posterior Molar-to-Anterior Overbite Lever Simulator',
        subtitle: 'Visualize how 1 mm posterior supra-eruption or intrusion alters anterior bite by 2 mm.',
        calculatorType: 'openbite-lever',
        description: 'Strict geometric lever relationship from Lecture 19.',
      },
      {
        kind: 'diagram',
        id: 'l19-2d-etiology',
        title: 'Genetic Rotation (Diagrams A–D) & Habit Etiology Pinboard',
        subtitle: 'Inspect skeletal rotation variants, macroglossia, nasal airway, and ankylosis.',
        diagramType: 'openbite-etiology',
        modes: [
          {
            id: 'genetic-abcd',
            label: 'Skeletal Variants A–D',
            visualPreset: 'risk',
            summary: 'Genetic open bite arises from (A) upward anterior maxillary rotation, (B) downward/backward mandibular rotation, (C) divergent jaw rotations, or (D) Vertical Maxillary Excess (VME).',
            metrics: [{ label: 'Soft Tissue', value: 'Lip Incompetence' }, { label: 'VME Sign', value: 'Gummy Smile' }],
          },
          {
            id: 'habit-crib',
            label: 'Habit & Nasal Airway',
            visualPreset: 'normal',
            summary: 'Thumb sucking > several hours/day (duration > magnitude) tilts upper 1s labially, lower 1s lingually, and narrows maxilla. Asymmetric AOB = finger habit; Lateral posterior = cheek/tongue interposition.',
            metrics: [{ label: 'Ant. Habit Tool', value: 'Palatal Crib' }, { label: 'Post. Tool', value: 'Lateral Spikes' }],
          },
        ],
        hotspots: [
          { id: 'ob1', label: 'Ramus / Notch', x: 26, y: 60, title: 'Short Ramus & Antegonial Notch', detail: 'Backward growth rotation develops marked antegonial notching, short ramus, and obtuse gonial angle.', metric: 'Ceph Marker' },
          { id: 'ob2', label: 'Upper Incisor', x: 64, y: 40, title: 'Avoid Unstable Extrusion', detail: 'Extruding anterior teeth to close a skeletal open bite has poor stability (unless blocked by a habit) and causes gummy smile.', metric: 'High Relapse' },
          { id: 'ob3', label: 'Retention', x: 50, y: 74, title: 'Long-Term Vertical Retention', detail: 'Retain until late teens/early 20s with posterior bite blocks or open-bite activator/bionator; check nasal airway.', metric: 'Late Teens/20s' },
        ],
      },
      {
        kind: 'decision',
        id: 'l19-2d-tx',
        title: 'Open Bite Treatment Mechanism Selector',
        subtitle: 'Choose skeletal vs habit etiology and patient age to determine vertical control strategy.',
        groups: [
          {
            id: 'cause',
            label: 'Primary Etiology',
            choices: [
              { id: 'habit', label: 'Active Digit / Tongue Habit' },
              { id: 'skeletal', label: 'Skeletal High-Angle / VME' },
              { id: 'ankylosis', label: 'Dental / Ankylosed Posteriors' },
            ],
          },
          {
            id: 'age',
            label: 'Growth Status',
            choices: [
              { id: 'child', label: 'Growing Child' },
              { id: 'adult', label: 'Adult' },
            ],
          },
        ],
        rules: [
          {
            match: { cause: 'habit', age: 'child' },
            headline: 'Habit Cessation + Palatal Crib (Wait for Spontaneous Closure)',
            protocol: 'Stop habit first with counseling or palatal crib; once mechanical block clears, upper/lower incisors often self-correct in growing children.',
            cautions: ['Use lateral tongue spikes if lateral posterior tongue interposition persists'],
            badge: 'Habit Control',
          },
          {
            match: { cause: 'skeletal', age: 'child' },
            headline: 'Growth Vertical Control: High-Pull Headgear / Intrusion Splint / Vertical Activator',
            protocol: 'Inhibit vertical maxillary posterior eruption with high-pull headgear to molars, posterior bite-block splint, vertical-pull chin cup, or Vertical Activator.',
            cautions: ['Do NOT use cervical-pull headgear or intermaxillary elastics'],
            badge: 'Child Vertical',
          },
          {
            match: { cause: 'skeletal', age: 'adult' },
            headline: 'TAD Posterior Intrusion vs LeFort I Posterior Maxillary Impaction',
            protocol: 'Mild-moderate adult skeletal open bite can be closed via zygomatic/palatal TAD molar intrusion (~1:2 anterior closure); severe VME or divergence requires LeFort I posterior impaction.',
            cautions: ['Prefer 2nd premolar/molar extraction if extractions needed; avoid incisor extrusion'],
            badge: 'TAD / LeFort I',
          },
          {
            match: { cause: 'ankylosis', age: '*' },
            headline: 'Localized Dental Management of Submerged Teeth',
            protocol: 'Ankylosed primary molars or traumatically ankylosed posterior teeth create localized lateral open bite; extract submerged teeth or build prosthetically post-growth.',
            cautions: ['Continuous archwires across an ankylosed tooth will intrude adjacent healthy teeth instead'],
            badge: 'Local Dental',
          },
        ],
        fallbackOutcome: {
          headline: 'Control Posterior Vertical Dimension',
          protocol: 'Prevent posterior molar extrusion throughout alignment.',
          cautions: [],
          badge: 'Vertical Control',
        },
      },
      {
        kind: 'quiz',
        id: 'l19-2d-quiz',
        title: 'Open Bite Biomechanics Quiz',
        subtitle: 'Check vertical etiology, clinical contraindications, and autorotation.',
        questions: [
          {
            id: 'l19-q1',
            stem: 'According to the 1:2 lever principle in Lecture 19, 1.5 mm of unwanted posterior molar extrusion causes how much anterior bite opening?',
            options: [
              { id: 'a', text: 'Approximately 3.0 mm of anterior bite opening', isCorrect: true, rationale: '1 mm of posterior vertical eruption opens the anterior incisors by ~2 mm (1.5 × 2 = 3.0 mm).' },
              { id: 'b', text: '0.5 mm of anterior bite opening', isCorrect: false, rationale: 'Anterior bite change is amplified 2× relative to the molars.' },
              { id: 'c', text: 'Closes the anterior bite by 3.0 mm', isCorrect: false, rationale: 'Extruding molars hinges the mandible downward/backward, opening the anterior bite.' },
            ],
          },
          {
            id: 'l19-q2',
            stem: 'What clinical observation proves that tongue thrusting is usually adaptive rather than the primary cause of skeletal open bite?',
            options: [
              { id: 'a', text: 'Anterior open bites close cleanly and remain stable after surgical maxillary impaction without re-opening from the tongue', isCorrect: true, rationale: 'Once the skeletal gap is closed surgically, adaptive tongue seal disappears.' },
              { id: 'b', text: 'High-pull headgear directly shrinks macroglossia', isCorrect: false, rationale: 'Headgear acts on maxillary dentoalveolar vertical eruption.' },
              { id: 'c', text: 'Extruding upper incisors stabilizes every skeletal open bite', isCorrect: false, rationale: 'Labial extrusion has very high relapse in skeletal open bite.' },
            ],
          },
          {
            id: 'l19-q3',
            stem: 'Which appliance mechanic is CONTRAINDICATED in high-angle skeletal open-bite patients?',
            options: [
              { id: 'a', text: 'Class II/III intermaxillary elastics and cervical headgear (cause molar extrusion)', isCorrect: true, rationale: 'Intermaxillary elastics and cervical-pull headgear extrude posterior molars and worsen open bite.' },
              { id: 'b', text: 'High-pull headgear to maxillary molars', isCorrect: false, rationale: 'High-pull headgear controls vertical molar descent.' },
              { id: 'c', text: 'Posterior bite-plane intrusion splint', isCorrect: false, rationale: 'Posterior bite blocks help intrude/control buccal segments.' },
            ],
          },
        ],
      },
    ],
    references: [
      'Prof. Dr. Ali I. Al-Bustani — Vertical Plane Discrepancies: Open Bite (Year 5 Lecture 19, University of Baghdad).',
    ],
    clinicalReviewNote: 'Screen open-bite patients for nasal airway obstruction and sleep-disordered breathing before orthodontic vertical therapy.',
  },
];
