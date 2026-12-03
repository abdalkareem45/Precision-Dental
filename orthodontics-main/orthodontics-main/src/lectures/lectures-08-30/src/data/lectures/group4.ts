import { LectureDefinition } from '../../types/lecture';

export const LECTURES_GROUP_4: LectureDefinition[] = [
  // =========================================================================
  // LECTURE 26: TREATMENT OF CLASS II DIVISION 2 MALOCCLUSION
  // =========================================================================
  {
    id: 'lecture-26',
    number: 26,
    tabLabel: 'Lec 26 · Class II Div 2',
    title: 'Treatment of Class II Division 2 Malocclusion',
    pdfFile: 'ortho__26__0af06ba3.pdf',
    pdfHeaderNote: 'Fifth Year Lecture No. 3',
    instructor: 'Prof. Dr. Haider Fadhil Saloom',
    module: 'malocclusions',
    moduleLabel: 'Cleft & Malocclusions',
    objectives: [
      'Define Class II Division 2 by BSI criteria and differentiate skeletal, dental, and high-lower-lip etiological factors.',
      'Explain why achieving an inter-incisal angle near 135° and proper edge–centroid relationship prevents overbite relapse.',
      'Compare incisor intrusion, palatal root torque, lower incisor proclination, functional appliances, and non-extraction strategies.',
    ],
    keyConcepts: [
      {
        id: 'l26-c1',
        title: 'BSI Definition & Anterior Growth Rotation',
        summary:
          'Lower incisor edges occlude posterior to upper cingulum plateau with retroclined upper central incisors (~10% Caucasians). Mild skeletal Class II combines with reduced LAFH/MMPA due to forward (anticlockwise) growth rotation, raising the lower lip line (>1/3 coverage) to retrocline upper incisors.',
        metrics: ['Prevalence ~10%', 'High Lower Lip Line'],
      },
      {
        id: 'l26-c2',
        title: 'Two Keys to Deep Bite & Torque Stability',
        summary:
          'Stability requires reducing the inter-incisal angle toward ~135° and placing the lower incisor edge 0–2 mm anterior to the upper incisor root midpoint (centroid) while levelling the deep Curve of Spee. Palatal root torque demands adequate palatal cortical plate thickness.',
        metrics: ['Inter-Incisal ~135°', 'Edge 0–2 mm Ant. Centroid'],
      },
      {
        id: 'l26-c3',
        title: 'Anchorage & Higher Lower Extraction Threshold',
        summary:
          'Lower space closure is slow in low-angle brachyfacial patterns and risks lower incisor retraction, deepening the bite and worsening chin prominence. Avoid lower extractions when possible; if unavoidable, prefer lower second premolars. Permanent bonded retainers + night-time FABP follow treatment.',
        metrics: ['Low-Angle Pattern', 'Bonded + FABP Retainer'],
      },
    ],
    sandboxes3D: [
      {
        id: 'l26-3d-ceph',
        title: '3D Class II Div 2 Lip-Line, Centroid & Inter-Incisal Rig',
        subtitle:
          'Test high lower lip coverage, palatal root torque, edge–centroid alignment, and FABP bite-opening.',
        sceneKind: 'craniofacial-ceph',
        mode: 'class2-div2',
        cameraPreset: { position: [1.8, 0.8, 7.6], target: [1.2, 0.2, 0] },
        controls: [
          { type: 'slider', id: 'upperIncAngle', label: 'Upper Incisor / Mx Plane', min: 85, max: 118, step: 1, unit: '°', defaultValue: 92 },
          { type: 'slider', id: 'lowerIncAngle', label: 'Lower Incisor / Mn Plane', min: 82, max: 105, step: 1, unit: '°', defaultValue: 86 },
          { type: 'slider', id: 'mmpaDeg', label: 'MMPA (Forward Rotation)', min: 18, max: 34, step: 1, unit: '°', defaultValue: 21 },
          { type: 'slider', id: 'curveOfSpeeMm', label: 'Curve of Spee Depth', min: 1, max: 6, step: 0.5, unit: 'mm', defaultValue: 4.5 },
          { type: 'toggle', id: 'highLowerLip', label: 'High Lower Lip Line', defaultValue: true },
          { type: 'toggle', id: 'bitePlane', label: 'Flat Anterior Bite Plane (FABP)', defaultValue: false },
        ],
        presets: [
          {
            id: 'untreated-div2',
            label: 'Untreated Div 2 (Low MMPA)',
            values: { upperIncAngle: 92, lowerIncAngle: 86, mmpaDeg: 21, curveOfSpeeMm: 4.5, highLowerLip: true, bitePlane: false },
          },
          {
            id: 'fabp-leveling',
            label: 'FABP + Lower Arch Leveling',
            values: { upperIncAngle: 100, lowerIncAngle: 92, mmpaDeg: 23, curveOfSpeeMm: 2.5, highLowerLip: false, bitePlane: true },
          },
          {
            id: 'edge-centroid-135',
            label: 'Corrected (~135° Stop)',
            values: { upperIncAngle: 109, lowerIncAngle: 94, mmpaDeg: 23, curveOfSpeeMm: 1.0, highLowerLip: false, bitePlane: false },
          },
        ],
        clinicalNote:
          'When lower incisors lack an occlusal stop on the palatal cingulum plateau, they continue erupting into a traumatic overbite (palatal ulceration or lower labial gingival stripping).',
      },
      {
        id: 'l26-3d-arch',
        title: '3D Class II Div 2 Arch & Deep Overbite Explorer',
        subtitle:
          'Inspect upper lateral incisor flaring/mesiolabial rotation, scissor-bite premolars, and TAD incisor intrusion.',
        sceneKind: 'arch-occlusion',
        mode: 'scissor-bite',
        cameraPreset: { position: [0.4, 5.2, 6.2], target: [0, 0, 0] },
        controls: [
          { type: 'slider', id: 'overbiteMm', label: 'Anterior Overbite', min: 1.5, max: 8.5, step: 0.5, unit: 'mm', defaultValue: 7.0 },
          { type: 'slider', id: 'overjetMm', label: 'Overjet', min: 1.0, max: 6.0, step: 0.5, unit: 'mm', defaultValue: 2.0 },
          { type: 'toggle', id: 'tadsActive', label: 'Anterior TAD True Intrusion', defaultValue: false },
          { type: 'toggle', id: 'crossElastic', label: 'Cross-Elastic (PM Scissor Bite)', defaultValue: false },
        ],
        presets: [
          { id: 'deep-traumatic', label: 'Traumatic Overbite + Scissor Bite', values: { overbiteMm: 7.5, overjetMm: 2.0, tadsActive: false, crossElastic: false } },
          { id: 'tad-intrusion', label: 'TAD Intrusion + Elastic', values: { overbiteMm: 2.5, overjetMm: 2.5, tadsActive: true, crossElastic: true } },
        ],
        clinicalNote:
          'Shorter upper lateral incisors often escape the high lower lip line and appear average or proclined with mesiolabial rotation, while lower first premolar narrowing can create buccal scissor bite.',
      },
    ],
    sandboxes2D: [
      {
        kind: 'diagram',
        id: 'l26-2d-centroid',
        title: 'Edge–Centroid Relationship & 135° Inter-Incisal Diagram',
        subtitle: 'Compare unstable retroclined incisors versus corrected edge–centroid geometry.',
        diagramType: 'edge-centroid',
        modes: [
          {
            id: 'retroclined',
            label: 'Untreated Retroclined (>145°)',
            visualPreset: 'retroclined',
            summary:
              'Lower incisor edge sits posterior to upper root centroid without an occlusal stop, allowing continued eruption and deep traumatic overbite relapse.',
            metrics: [
              { label: 'Inter-Incisal Angle', value: '>145° (Obtuse)', status: 'alert' },
              { label: 'Occlusal Stop', value: 'Absent', status: 'warning' },
            ],
          },
          {
            id: 'corrected',
            label: 'Corrected Edge–Centroid (~135°)',
            visualPreset: 'corrected',
            summary:
              'Palatal root torque (± controlled U1/L1 proclination) positions the lower incisor edge 0–2 mm anterior to the upper incisor root midpoint for long-term stability.',
            metrics: [
              { label: 'Inter-Incisal Angle', value: '~135°', status: 'normal' },
              { label: 'Edge–Centroid', value: '0–2 mm Anterior', status: 'normal' },
            ],
          },
        ],
        hotspots: [
          {
            id: 'c2d-1',
            label: 'Palatal Plate',
            x: 42,
            y: 22,
            title: 'Palatal Cortical Plate Limit',
            detail: 'Large palatal root torque requires sufficient cancellous bone anterior to the palatal cortex and high posterior anchorage.',
            metric: 'Anatomical Envelope',
          },
          {
            id: 'c2d-2',
            label: 'Centroid',
            x: 51,
            y: 28,
            title: 'Upper Incisor Root Midpoint',
            detail: 'Defined at the midpoint of the upper central incisor root axis; key reference for stable overbite reduction.',
            metric: '0–2 mm Ant.',
          },
          {
            id: 'c2d-3',
            label: 'L1 Edge',
            x: 48,
            y: 55,
            title: 'Lower Incisor Cingulum Stop',
            detail: 'Must establish positive palatal contact to prevent post-treatment overbite deepening.',
            metric: 'Occlusal Stop',
          },
        ],
      },
      {
        kind: 'calculator',
        id: 'l26-2d-spee',
        title: 'Curve of Spee & Inter-Incisal Angle Calculator',
        subtitle: 'Quantify arch space required for leveling and stability targets.',
        calculatorType: 'deepbite-spee-calc',
        description: 'Evaluates Curve of Spee space requirement and inter-incisal torque gap for Class II Div 2.',
      },
      {
        kind: 'compare',
        id: 'l26-2d-appliances',
        title: 'Overbite & Sagittal Mechanics Comparison',
        subtitle: 'Compare 4 Class II Division 2 biomechanical approaches side by side.',
        items: [
          {
            id: 'torquing-fixed',
            label: 'Palatal Root Torque (Fixed)',
            category: 'Fixed Mechanics',
            mechanism: 'Rectangular SS wires with active palatal root torque or torquing auxiliaries to reduce inter-incisal angle.',
            indications: ['Thick palatal cortical bone', 'Minimal/average overjet', 'Compliant oral hygiene'],
            limitations: ['High anchorage demand', 'Risk of apical root resorption against palatal cortex'],
            metrics: [
              { label: 'Target Angle', value: '~135°' },
              { label: 'Wire Type', value: 'Rectangular SS' },
            ],
          },
          {
            id: 'procline-convert',
            label: 'Procline U1 → Functional (ELSAA / Twin Block)',
            category: '2-Phase / Growing Patient',
            mechanism: 'Procline upper incisors initially (ELSAA or Twin Block with palatal springs/expansion screw) converting Div 2 to Div 1 before mandibular posture advancement.',
            indications: ['Growing patient with mild-to-moderate skeletal Class II', 'Reduced LAFH needing molar eruption'],
            limitations: ['Requires patient compliance', 'Temporary increase in overjet before Phase 2'],
            metrics: [
              { label: 'Timing', value: 'Pubertal Growth Spurt' },
              { label: 'Retainer', value: 'Night FABP + Bonded' },
            ],
          },
          {
            id: 'tads-intrusion',
            label: 'True Incisor Intrusion (TADs / Utility Arch)',
            category: 'Vertical Control',
            mechanism: 'True apical intrusion of upper/lower incisors without extruding molars.',
            indications: ['Gummy smile / excessive incisor display', 'Adult non-growing low-angle cases'],
            limitations: ['Mini-screw stability', 'Root proximity check needed'],
            metrics: [
              { label: 'Bite Open Mode', value: 'True Intrusion' },
              { label: 'Force Level', value: 'Light Continuous' },
            ],
          },
          {
            id: 'surgery-div2',
            label: 'Pre-Surgical Decompensation + Mandibular Adv.',
            category: 'Adult Severe Skeletal',
            mechanism: 'Procline upper incisors pre-op to create surgical overjet, advance mandible via BSSO, and keep Curve of Spee intact if LAFH increase is desired.',
            indications: ['Adult severe Class II skeletal base', 'Markedly reduced LAFH / chin retrusion'],
            limitations: ['Surgical morbidity & neurosensory risk', 'Requires 3-point occlusal tripod post-op'],
            metrics: [
              { label: 'Curve of Spee', value: 'Maintain for LAFH ↑' },
              { label: 'Procedure', value: 'BSSO Advancement' },
            ],
          },
        ],
      },
      {
        kind: 'quiz',
        id: 'l26-2d-quiz',
        title: 'Class II Division 2 Clinical Assessment',
        subtitle: 'Test diagnostic, anchorage, and retention mastery.',
        questions: [
          {
            id: 'q26-1',
            stem: 'Which inter-incisal angle and edge–centroid relationship provide long-term stability after Class II Division 2 overbite correction?',
            options: [
              { id: 'a', text: 'Inter-incisal angle ~150°; lower edge 3 mm posterior to centroid', isCorrect: false, rationale: 'Obtuse angles without an occlusal stop allow lower incisor re-eruption and deep bite relapse.' },
              { id: 'b', text: 'Inter-incisal angle ~135°; lower edge 0–2 mm anterior to upper root centroid', isCorrect: true, rationale: 'Correct: an inter-incisal angle near 135° with the lower edge 0–2 mm anterior to the upper root centroid establishes a stable cingulum stop.' },
              { id: 'c', text: 'Inter-incisal angle ~115°; lower edge 5 mm anterior to centroid', isCorrect: false, rationale: 'Excessive bimaxillary proclination creates soft-tissue instability and dehiscence risk.' },
            ],
          },
          {
            id: 'q26-2',
            stem: 'Why is there a higher threshold to extract teeth in the lower arch in Class II Division 2?',
            options: [
              { id: 'a', text: 'Lower space closure is slower in low-angle patients and incisor retraction deepens the overbite and worsens facial profile concavity', isCorrect: true, rationale: 'Correct: low-angle brachyfacial musculature slows closure, while lower incisor retraction removes anterior bite support and makes the chin look overly prominent.' },
              { id: 'b', text: 'Lower premolars are always ankylosed in Class II Division 2', isCorrect: false, rationale: 'Ankylosis is not characteristic of Class II Div 2; though palatal canines and peg/absent U2s occur more frequently.' },
              { id: 'c', text: 'Lower arch extractions always cause anterior open bite', isCorrect: false, rationale: 'The reverse happens: lower incisor retraction deepens an already deep overbite.' },
            ],
          },
          {
            id: 'q26-3',
            stem: 'In Class II Division 2 etiology, why are upper lateral incisors often average or proclined while upper centrals are retroclined?',
            options: [
              { id: 'a', text: 'Shorter lateral incisor crowns escape the high lower lip line and tip mesiolabially', isCorrect: true, rationale: 'Correct: with reduced LAFH, a high lower lip retroclines the longer central incisors, whereas shorter lateral incisors sit above the lower lip margin.' },
              { id: 'b', text: 'Lateral incisors erupt before central incisors', isCorrect: false, rationale: 'Central incisors erupt earlier; the anatomical difference in crown length relative to the high lower lip line explains the feature.' },
              { id: 'c', text: 'High tongue posture selectively pushes lateral incisors forward', isCorrect: false, rationale: 'The primary local agent described in the lecture is the high lower lip line coupled with forward mandibular growth rotation.' },
            ],
          },
        ],
      },
    ],
    references: [
      'Lecture 26: Treatment of Class II Division 2 Malocclusion — Prof. Dr. Haider Fadhil Saloom (Fifth Year Lec. No. 3).',
      'BSI Occlusal Classification & Edge–Centroid Stability Principles.',
    ],
    clinicalReviewNote:
      'Educational model only. Palatal root torque limits and lower incisor proclination require CBCT/radiographic cortical plate and gingival biotype evaluation.',
  },

  // =========================================================================
  // LECTURE 27: TREATMENT OF ADULT AND PERIODONTAL PROBLEMS
  // =========================================================================
  {
    id: 'lecture-27',
    number: 27,
    tabLabel: 'Lec 27 · Adult & Perio',
    title: 'Treatment of Adult & Periodontal Orthodontic Problems',
    pdfFile: 'ortho_lec_26__27___a70ac0c0.pdf',
    pdfHeaderNote: 'Lecture 26 (Adult & Periodontal Unit)',
    instructor: 'Prof. Dr. Dheaa Hussein Abd Awn',
    module: 'malocclusions',
    moduleLabel: 'Cleft & Malocclusions',
    objectives: [
      'Contrast adult orthodontic factors (growth cessation, reduced cell turnover, missing/restored teeth, patient attitude) against adolescents.',
      'Explain how alveolar bone loss shifts the Center of Resistance apically and requires lighter forces and increased M/F tip control.',
      'Differentiate adjunctive short-term orthodontics (<6–12 months) from comprehensive adult treatment.',
    ],
    keyConcepts: [
      {
        id: 'l27-c1',
        title: 'Adult Growth Cessation & Age Tiers',
        summary:
          'Growth ceases around age ~18 in females and ~20–21 in males. Adults fall into 18–25 yr (transitioning), 26–35 yr (financially independent aesthetic QoL seekers), and ≥36 yr (perio/restorative adjunctive dental preservation). Overbite reduction requires incisor intrusion rather than relapse-prone molar extrusion.',
        metrics: ['♀ ~18 yr · ♂ 20–21 yr', 'Light Initial Forces'],
      },
      {
        id: 'l27-c2',
        title: 'Periodontal Biomechanics & 5 Core Rules',
        summary:
          'Reduced periodontium is NOT a contraindication once active inflammation and plaque are stabilized. Five rules: (1) Lighter forces, (2) Molar bonds preferred over subgingival bands, (3) Remove excess composite flash, (4) Control tipping because Center of Resistance shifts apically, (5) Permanent bonded retention.',
        metrics: ['CR Shifts Apically', 'Bonds > Bands'],
      },
      {
        id: 'l27-c3',
        title: 'Adjunctive vs Comprehensive Orthodontics',
        summary:
          'Adjunctive (<6–12 mo, sectional appliances) targets molar uprighting for prosthetics, space redistribution for implants, opposing molar intrusion, or fractured crown extrusion within crown-to-root limits. Never use adjunctive orthodontics to treat primary TMD or resolve >3–4 mm crowding.',
        metrics: ['Adjunctive <6–12 mo', 'Restorations After Ortho'],
      },
    ],
    sandboxes3D: [
      {
        id: 'l27-3d-perio-cr',
        title: '3D Periodontal Bone Loss & Apical Center of Resistance Shift',
        subtitle:
          'Observe how horizontal bone loss lowers the alveolar crest, shifts CR apically, and amplifies tipping unless M/F increases.',
        sceneKind: 'biomechanics-force',
        mode: 'perio-bone-loss',
        cameraPreset: { position: [4.0, 1.2, 4.6], target: [0, 0.2, 0] },
        controls: [
          { type: 'slider', id: 'boneLossMm', label: 'Alveolar Bone Loss', min: 0, max: 6, step: 0.5, unit: 'mm', defaultValue: 3.0 },
          { type: 'slider', id: 'forceGrams', label: 'Applied Force', min: 15, max: 180, step: 5, unit: 'g', defaultValue: 45 },
          { type: 'slider', id: 'mfRatio', label: 'Counter-Moment / Force (M/F)', min: 2, max: 13, step: 0.5, unit: 'mm', defaultValue: 10 },
          { type: 'slider', id: 'extrudeMm', label: 'Fractured Crown Extrusion', min: 0, max: 3, step: 0.5, unit: 'mm', defaultValue: 0 },
        ],
        presets: [
          { id: 'healthy-crest', label: 'Healthy Crest (Normal CR)', values: { boneLossMm: 0, forceGrams: 70, mfRatio: 9.5, extrudeMm: 0 } },
          { id: 'perio-tip-hazard', label: 'Bone Loss + Heavy Tip Force (Hazard)', values: { boneLossMm: 4.5, forceGrams: 140, mfRatio: 4.0, extrudeMm: 0 } },
          { id: 'perio-controlled', label: 'Bone Loss + Light High-M/F Force', values: { boneLossMm: 4.5, forceGrams: 35, mfRatio: 11.5, extrudeMm: 0 } },
          { id: 'crown-extrude', label: 'Restorative Margin Extrusion', values: { boneLossMm: 0.5, forceGrams: 40, mfRatio: 9.5, extrudeMm: 2.5 } },
        ],
        clinicalNote:
          'With alveolar bone loss, the reduced PDL area receives higher stress per gram of force and the increased distance from bracket to apically shifted Center of Resistance increases tipping moment unless M/F ratio is raised.',
      },
      {
        id: 'l27-3d-adult-arch',
        title: '3D Adult Periodontal Flaring, TAD Anchorage & Restorative Setup',
        subtitle:
          'Visualize periodontal labial flaring under reduced bone support and discreet aesthetic TAD mechanics.',
        sceneKind: 'arch-occlusion',
        mode: 'adult-perio',
        cameraPreset: { position: [0.2, 5.2, 6.2], target: [0, 0, 0] },
        controls: [
          { type: 'slider', id: 'boneLossMm', label: 'Periodontal Support Loss', min: 0, max: 5, step: 0.5, unit: 'mm', defaultValue: 2.5 },
          { type: 'slider', id: 'overjetMm', label: 'Pathologic Labial Flaring (OJ)', min: 2.0, max: 8.5, step: 0.5, unit: 'mm', defaultValue: 6.0 },
          { type: 'toggle', id: 'tadsActive', label: 'TAD Mini-Implant (Replace Headgear)', defaultValue: true },
        ],
        presets: [
          { id: 'pathologic-flare', label: 'Pathologic Anterior Flaring', values: { boneLossMm: 3.5, overjetMm: 7.5, tadsActive: false } },
          { id: 'tad-retraction', label: 'TAD En-Masse Retraction', values: { boneLossMm: 3.5, overjetMm: 2.5, tadsActive: true } },
        ],
        clinicalNote:
          'Loss of posterior occlusal support and periodontal bone allows normal resting tongue pressure to overpower labial lip balance, causing progressive anterior spacing and flaring.',
      },
    ],
    sandboxes2D: [
      {
        kind: 'calculator',
        id: 'l27-2d-perio-calc',
        title: 'Periodontal Force Reduction & Readiness Calculator',
        subtitle: 'Adjust alveolar bone loss and inflammatory status for force scaling and contraindication screening.',
        calculatorType: 'perio-force-guide',
        description: 'Demonstrates force attenuation, apical CR warning, and mandatory pre-orthodontic inflammation control.',
      },
      {
        kind: 'diagram',
        id: 'l27-2d-diagram',
        title: 'Tongue–Lip Equilibrium & Adult Perio Rules Diagram',
        subtitle: 'Inspect labial flaring equilibrium breakdown and molar bond hygiene geometry.',
        diagramType: 'adult-perio-balance',
        modes: [
          {
            id: 'flaring',
            label: 'Periodontal Labial Flaring',
            visualPreset: 'severe',
            summary:
              'When alveolar bone loss and posterior bite collapse occur, resting tongue force exceeds weakened PDL and lip resistance, fanning incisors labially with progressive diastemata.',
            metrics: [
              { label: 'Pre-Ortho Priority', value: 'Stabilize Plaque & Pockets', status: 'alert' },
              { label: 'Retention Plan', value: 'Permanent Bonded Splint', status: 'warning' },
            ],
          },
          {
            id: 'stabilized',
            label: 'Stabilized Light-Force Mechanics',
            visualPreset: 'active',
            summary:
              'Bonded molar tubes, minimal composite flash, lighter continuous forces, higher M/F ratios, and permanent fixed retention restore occlusion safely.',
            metrics: [
              { label: 'Molar Attachment', value: 'Bond > Band', status: 'normal' },
              { label: 'Restoration Timing', value: 'Definitive Tx AFTER Ortho', status: 'normal' },
            ],
          },
        ],
        hotspots: [
          {
            id: 'ap-1',
            label: 'Molar Bond',
            x: 78,
            y: 44,
            title: 'Bonds Over Bands',
            detail: 'Subgingival molar bands trap plaque and worsen attachment loss; bonded tubes allow cleaner gingival margins.',
            metric: 'Periodontal Hygiene',
          },
          {
            id: 'ap-2',
            label: 'CR Shift',
            x: 50,
            y: 54,
            title: 'Apical Center of Resistance',
            detail: 'Bone loss drops CR apically, magnifying uncontrolled tipping moments at the bracket.',
            metric: 'Increase M/F',
          },
          {
            id: 'ap-3',
            label: 'Restorative',
            x: 24,
            y: 44,
            title: 'Sequenced Final Restorations',
            detail: 'Perform temporary composite builds before alignment and postpone definitive gold/porcelain crowns or implants until after orthodontic settling.',
            metric: 'Post-Ortho Timing',
          },
        ],
      },
      {
        kind: 'decision',
        id: 'l27-2d-decision',
        title: 'Adult Adjunctive vs Comprehensive Case Triage',
        subtitle: 'Determine treatment scope, contraindications, and aesthetic appliance fit.',
        groups: [
          {
            id: 'goal',
            label: 'Primary Clinical Request',
            choices: [
              { id: 'upright', label: 'Abutment Uprighting / Implant Space (<6–12 mo)' },
              { id: 'extrude', label: 'Subgingival Crown Fracture Extrusion' },
              { id: 'skeletal', label: 'Adult Skeletal Discrepancy / Full Arch' },
              { id: 'tmd-only', label: 'Primary TMD Pain Relief Only' },
            ],
          },
          {
            id: 'perioState',
            label: 'Periodontal Health',
            choices: [
              { id: 'stable', label: 'Controlled Plaque & No Active Pockets' },
              { id: 'active', label: 'Active Bleeding / Untreated Periodontitis' },
            ],
          },
        ],
        rules: [
          {
            match: { perioState: 'active' },
            headline: 'Defer All Tooth Movement — Periodontal Stabilization First',
            badge: 'Contraindicated Now',
            protocol: 'Orthodontic forces superimposed on active plaque-induced inflammation accelerate irreversible vertical bone destruction.',
            cautions: ['Refer for scaling/root planing & OHI first', 'Re-evaluate pocket depths prior to bonding'],
          },
          {
            match: { goal: 'tmd-only', perioState: 'stable' },
            headline: 'Do NOT Prescribe Adjunctive Orthodontics for TMD Alone',
            badge: 'Not Indicated',
            protocol: 'Lecture 27 explicitly states TMD should not be managed via adjunctive orthodontic tooth movement.',
            cautions: ['Use conservative reversible TMD diagnostics/splint therapy instead'],
          },
          {
            match: { goal: 'upright', perioState: 'stable' },
            headline: 'Adjunctive Sectional Mechanics (<6–12 Months)',
            badge: 'Adjunctive',
            protocol: 'Use bonded tubes, light forces, and sectional wires or TADs to upright tilted molars or open implant site, followed by final prosthesis AFTER alignment.',
            cautions: ['Monitor occlusal interferences during uprighting', 'Remember missing-tooth alveolar ridge "necking" slows movement'],
          },
          {
            match: { goal: 'extrude', perioState: 'stable' },
            headline: 'Controlled Orthodontic Extrusion + Possible Gingival/Osseous Recontouring',
            badge: 'Restorative Adjunct',
            protocol: 'Extrude root within favorable crown-to-root ratio to expose sound ferrule margins; avoid excessive extrusion on perio-compromised lower incisors (crown height reduction preferred).',
            cautions: ['Verify adequate remaining root length before extruding'],
          },
        ],
        fallbackOutcome: {
          headline: 'Comprehensive Adult Camouflage or Orthognathic Plan (>1 Year)',
          badge: 'Comprehensive',
          protocol: 'With growth complete, address skeletal/arch discrepancies via full fixed (ceramic/lingual/aligners), incisor intrusion for deep bite, or combined orthognathic surgery + permanent retention.',
          cautions: ['Reduce initial activation forces due to slower adult cellular turnover', 'Adults commonly reject headgear; consider TAD anchorage'],
        },
      },
      {
        kind: 'quiz',
        id: 'l27-2d-quiz',
        title: 'Adult & Periodontal Orthodontics Quiz',
        subtitle: 'Check adult biomechanics, contraindications, and restorative sequencing.',
        questions: [
          {
            id: 'q27-1',
            stem: 'Is a reduced height of healthy periodontal bone support an absolute contraindication to orthodontic tooth movement?',
            options: [
              { id: 'a', text: 'Yes — orthodontics always requires 100% intact alveolar crest height', isCorrect: false, rationale: 'Reduced healthy periodontium can be safely moved using lighter forces, plaque control, and bonded retention.' },
              { id: 'b', text: 'No — provided active periodontal disease is treated first, plaque is controlled, lighter forces are used, and permanent retention is placed', isCorrect: true, rationale: 'Correct: active inflammation is the true contraindication; stable reduced periodontium responds predictably with light forces and apical CR tip control.' },
              { id: 'c', text: 'Only when molars are banded subgingivally', isCorrect: false, rationale: 'Bands are actually discouraged compared to bonded attachments because bands accumulate plaque.' },
            ],
          },
          {
            id: 'q27-2',
            stem: 'How should adult definitive gold or porcelain restorations generally be timed relative to comprehensive orthodontics?',
            options: [
              { id: 'a', text: 'Place final porcelain crowns before brackets to improve aesthetics during treatment', isCorrect: false, rationale: 'Bonding to porcelain risks glaze damage and occlusion shifts during alignment.' },
              { id: 'b', text: 'Use provisional restorations during movement and delay definitive gold/porcelain restorations until AFTER orthodontics', isCorrect: true, rationale: 'Correct: brackets bond poorly to porcelain/gold and occlusal/aesthetic goals finish cleanly when definitive restorations follow orthodontics.' },
              { id: 'c', text: 'Replace all crowns mid-treatment at every archwire change', isCorrect: false, rationale: 'Repeated definitive restorations are unnecessary and clinically unsound.' },
            ],
          },
          {
            id: 'q27-3',
            stem: 'How does periodontal alveolar bone loss alter orthodontic tooth biomechanics?',
            options: [
              { id: 'a', text: 'The Center of Resistance shifts apically, increasing tipping tendency and requiring lighter forces with greater M/F control', isCorrect: true, rationale: 'Correct: longer clinical leverage arm from bracket to apical CR increases the tipping moment per unit force.' },
              { id: 'b', text: 'The Center of Resistance shifts coronally, preventing all tipping', isCorrect: false, rationale: 'Loss of alveolar crest moves CR further apically down the root, never coronally.' },
              { id: 'c', text: 'Cell turnover accelerates so heavier forces must be applied immediately', isCorrect: false, rationale: 'Adult bone displays reduced vascularity and slower initial cellular turnover, demanding lighter initial forces.' },
            ],
          },
        ],
      },
    ],
    references: [
      'Lecture 26 (Adult & Periodontal Unit): Treatment of Adult and Periodontal Problems — Prof. Dr. Dheaa Hussein Abd Awn.',
    ],
    clinicalReviewNote:
      'Educational guide only. Adult periodontal movement mandates periodontist clearance, ongoing hygiene recall, and permanent fixed retention planning.',
  },

  // =========================================================================
  // LECTURE 28: ORTHOGNATHIC SURGERY
  // =========================================================================
  {
    id: 'lecture-28',
    number: 28,
    tabLabel: 'Lec 28 · Orthognathic',
    title: 'Orthognathic Surgery: Planning, Osteotomies & Timing',
    pdfFile: 'ortho__28__ebaab0e0.pdf',
    pdfHeaderNote: 'Year 5 Orthognathic Surgery Lecture',
    instructor: 'Prof. Dr. Dheaa Hussein Abd Awn',
    module: 'advanced-digital',
    moduleLabel: 'Digital, Surgery & Canine',
    objectives: [
      'Diagnose anteroposterior, vertical (VME/apertognathia), transverse, and chin (macro/micro vs ante/retrogenia) skeletal deformities.',
      'Select proper diagnostic records (NHP photos, OPG 6 months prior to third molar osteotomy line clearance, submentovertex view, prediction tracing).',
      'Match LeFort I, segmental maxillary, BSSO, ramus osteotomies, genioplasty, and distraction osteogenesis to pre- and post-surgical orthodontic phases.',
    ],
    keyConcepts: [
      {
        id: 'l28-c1',
        title: 'Anomalies & Systematic Surgical Workup',
        summary:
          'Evaluates maxillary/mandibular prognathism or retrognathism, VME ("long face"), apertognathia, asymmetry (hemimandibular hyperplasia/hypertrophy), and macrogenia/antegenia vs microgenia/retrogenia. Screen out acromegaly/pituitary growth, check TMJ, extract 3rd molars 6 months pre-op if in osteotomy line, and use submentovertex view for ramus flare.',
        metrics: ['3rd Molars 6 mo Prior', 'NHP + Model Surgery'],
      },
      {
        id: 'l28-c2',
        title: 'Osteotomy Repertoire & Stability',
        summary:
          'Maxilla: LeFort I downfracture (advancement limited by vascular pedicle/soft tissue; posterior impaction triggers mandibular upward/forward autorotation for apertognathia; inferior repositioning is less stable and requires bone/HA grafts) or Wassmund/Wunderer/Cupar anterior segmental retraction. Mandible: BSSO (preferred intraoral), Inverted-L/C-osteotomy, subapical, setback; plus 3D Genioplasty & Distraction Osteogenesis for syndromes.',
        metrics: ['LeFort I + Autorotation', 'BSSO Intraoral'],
      },
      {
        id: 'l28-c3',
        title: 'Three-Phase Ortho-Surgical Sequencing',
        summary:
          'Pre-surgical orthodontics (up to 12 months): decompensate teeth to jaw bases, flatten Spee relative to planned face height, and coordinate arches. Rigid surgical fixation enables finishing elastics/wires starting 2–4 weeks post-op.',
        metrics: ['Pre-Op ~12 mo', 'Post-Op Ortho 2–4 wks'],
      },
    ],
    sandboxes3D: [
      {
        id: 'l28-3d-ceph-surg',
        title: '3D Orthognathic Prediction & Autorotation Rig',
        subtitle:
          'Simulate LeFort I advancement, posterior impaction (autorotation), BSSO setback/advancement, and sliding genioplasty.',
        sceneKind: 'craniofacial-ceph',
        mode: 'orthognathic',
        cameraPreset: { position: [1.8, 0.8, 7.8], target: [1.1, 0.2, 0] },
        controls: [
          { type: 'slider', id: 'leFortAdvMm', label: 'LeFort I Advancement', min: -3, max: 8, step: 0.5, unit: 'mm', defaultValue: 0 },
          { type: 'slider', id: 'leFortImpMm', label: 'LeFort I Post. Impaction', min: -3, max: 6, step: 0.5, unit: 'mm', defaultValue: 0 },
          { type: 'slider', id: 'bssoMm', label: 'BSSO Advance(+) / Setback(-)', min: -9, max: 9, step: 0.5, unit: 'mm', defaultValue: 0 },
          { type: 'slider', id: 'genioMm', label: 'Sliding Genioplasty AP', min: -6, max: 8, step: 0.5, unit: 'mm', defaultValue: 0 },
          { type: 'slider', id: 'anbDeg', label: 'Initial Skeletal ANB', min: -6, max: 9, step: 0.5, unit: '°', defaultValue: -4.5 },
        ],
        presets: [
          {
            id: 'class3-bimax',
            label: 'Skeletal Class III Bimax (LeFort + Setback)',
            values: { anbDeg: -5.0, leFortAdvMm: 5.0, leFortImpMm: 0, bssoMm: -4.0, genioMm: 0 },
          },
          {
            id: 'vme-openbite',
            label: 'VME Apertognathia (LeFort Impact + Genio)',
            values: { anbDeg: 5.5, leFortAdvMm: 1.5, leFortImpMm: 4.5, bssoMm: 0, genioMm: 4.0 },
          },
          {
            id: 'class2-bsso',
            label: 'Mandibular Retrognathism (BSSO + Genio)',
            values: { anbDeg: 7.0, leFortAdvMm: 0, leFortImpMm: 0, bssoMm: 6.5, genioMm: 3.0 },
          },
        ],
        clinicalNote:
          'Posterior maxillary impaction via LeFort I allows counterclockwise mandibular autorotation upward and forward, closing anterior open bite and projecting the chin naturally.',
      },
      {
        id: 'l28-3d-decompensation',
        title: '3D Pre-Surgical Arch Coordination & Decompensation',
        subtitle:
          'Visualize transverse arch coordination and decompensation prior to surgical splint placement.',
        sceneKind: 'arch-occlusion',
        mode: 'orthognathic-arch',
        cameraPreset: { position: [0.3, 5.2, 6.2], target: [0, 0, 0] },
        controls: [
          { type: 'slider', id: 'expansionMm', label: 'Maxillary Transverse Coord.', min: -2, max: 5, step: 0.5, unit: 'mm', defaultValue: 2.0 },
          { type: 'slider', id: 'overjetMm', label: 'Pre-Op Surgical Overjet', min: -4, max: 10, step: 0.5, unit: 'mm', defaultValue: -3.5 },
          { type: 'select', id: 'extraction', label: 'Decompensation Extraction', options: [{ value: 'none', label: 'Non-Extraction' }, { value: 'U4', label: 'Upper 4s (Retract Flared U1 in Cl III)' }, { value: 'B4', label: '4-Premolar Plan' }], defaultValue: 'none' },
        ],
        presets: [
          { id: 'cl3-decomp', label: 'Class III Decompensated (Neg. OJ)', values: { expansionMm: 2.5, overjetMm: -4.0, extraction: 'U4' } },
          { id: 'cl2-decomp', label: 'Class II Ready for BSSO', values: { expansionMm: 2.0, overjetMm: 8.0, extraction: 'none' } },
        ],
        clinicalNote:
          'Pre-surgical orthodontics deliberately reverses natural dentoalveolar compensation (temporarily worsening facial appearance) so full skeletal correction can occur at surgery.',
      },
    ],
    sandboxes2D: [
      {
        kind: 'diagram',
        id: 'l28-2d-osteotomy',
        title: 'Maxillofacial Osteotomy Cut Lines Diagram',
        subtitle: 'Toggle LeFort I, BSSO, and Sliding Genioplasty surgical planes and anatomical pins.',
        diagramType: 'osteotomy-cuts',
        modes: [
          {
            id: 'lefort1',
            label: 'LeFort I Downfracture',
            visualPreset: 'lefort1',
            summary:
              'Separates maxilla horizontally above tooth apices; supports advancement (within soft-tissue/vascular pedicle limits) or superior/posterior impaction.',
            metrics: [
              { label: 'Inferior Reposition', value: 'Low Stability → Bone/HA Graft', status: 'warning' },
              { label: 'Vascularity', value: 'Palatal Pedicle Limit', status: 'normal' },
            ],
          },
          {
            id: 'bsso',
            label: 'Bilateral Sagittal Split (BSSO)',
            visualPreset: 'bsso',
            summary:
              'Most popular intraoral mandibular osteotomy splitting the ramus–body sagittally for advancement or setback with rigid internal fixation.',
            metrics: [
              { label: 'Approach', value: 'Intraoral (No Ext. Scar)', status: 'normal' },
              { label: '3rd Molars', value: 'Extract 6 Mo Pre-Op', status: 'warning' },
            ],
          },
          {
            id: 'genioplasty',
            label: 'Sliding Genioplasty',
            visualPreset: 'genioplasty',
            summary:
              'Versatile 3-plane bony chin osteotomy advancing, setting back, lengthening, or shortening chin; avoids chin implant bone resorption.',
            metrics: [
              { label: 'Planes', value: 'AP · Vertical · Transverse', status: 'normal' },
              { label: 'Rhinoplasty', value: 'Perform AFTER Jaw Surgery', status: 'normal' },
            ],
          },
        ],
        hotspots: [
          { id: 'os1', label: 'SMV View', x: 32, y: 42, title: 'Submentovertex & Ramus Flare', detail: 'Assesses ramus flare prior to intraoral vertical ramus osteotomy; OPG maps inferior dental canal.', metric: 'Imaging Check' },
          { id: 'os2', label: '3rd Molars', x: 38, y: 60, title: '6-Month Pre-Op Extraction', detail: 'Impacted wisdom teeth lying inside the planned osteotomy line are removed at least 6 months prior to allow bony healing.', metric: '≥6 Months Prior' },
          { id: 'os3', label: 'Splints', x: 64, y: 50, title: 'Acrylic Surgical Wafers', detail: 'Two sets of study models permit articulated mock surgery and fabrication of intermediate/final occlusal splints.', metric: 'Model Surgery' },
        ],
      },
      {
        kind: 'calculator',
        id: 'l28-2d-surg-calc',
        title: 'Surgical Envelope & Prediction Triage Calculator',
        subtitle: 'Assess skeletal ANB discrepancy and incisor compensation limits for surgery.',
        calculatorType: 'surgical-prediction',
        description: 'Demonstrates skeletal discrepancy vs compensation index for orthognathic planning.',
      },
      {
        kind: 'sequence',
        id: 'l28-2d-sequence',
        title: 'Ortho–Surgical Care Pathway Timeline',
        subtitle: 'Step through diagnosis, pre-op decompensation, rigid fixation, and post-op finishing.',
        tracks: [
          {
            id: 'standard-surg',
            label: 'Standard 3-Phase Orthognathic Pathway',
            steps: [
              {
                id: 's28-1',
                stepLabel: 'Phase 1',
                title: 'Diagnosis, Socio-Psych & Wisdom Tooth Clearance',
                timing: '≥6 Mo Before Surgery',
                description: 'Confirm cessation of growth (rule out acromegaly/condylar hyperplasia), check TMJ/psycho-social stability, collect NHP photos/ceph/2 model sets, extract osteotomy-line 3rd molars 6 mo early.',
                clinicalPearl: 'Adjunctive rhinoplasty must wait until AFTER maxillary osteotomy because nasal tip inclination changes with LeFort I.',
                keyMetrics: ['NHP Records', '3rd Molars 6 mo Prior'],
              },
              {
                id: 's28-2',
                stepLabel: 'Phase 2',
                title: 'Pre-Surgical Orthodontic Decompensation',
                timing: 'Up to ~12 Months',
                description: 'Align and coordinate arches, establish ideal AP incisor position to basal bone, level Curve of Spee per vertical plan, and run prediction tracing + articulated mock surgery splints.',
                clinicalPearl: 'Decompensation temporarily accentuates the malocclusion prior to surgery.',
                keyMetrics: ['Arch Coordination', 'Acetate Tracing'],
              },
              {
                id: 's28-3',
                stepLabel: 'Phase 3',
                title: 'Osteotomy & Rigid Internal Fixation',
                timing: 'Day 0 Surgery',
                description: 'Execute LeFort I, BSSO, segmental cuts, or distraction (reserved mainly for craniofacial syndromes due to imprecise final tooth positioning).',
                clinicalPearl: 'Inferior maxillary repositioning has low stability and requires interpositional bone or hydroxyapatite grafts.',
                keyMetrics: ['Rigid Fixation', 'Intermediate Splint'],
              },
              {
                id: 's28-4',
                stepLabel: 'Phase 4',
                title: 'Post-Surgical Orthodontic Finishing & Retention',
                timing: 'Starts 2–4 Wks Post-Op',
                description: 'With rigid fixation, begin guiding intermaxillary elastics and finishing archwires at 2–4 weeks post-op to refine interdigitation, then place retainers.',
                clinicalPearl: 'Early post-op elastic guidance takes advantage of rapid regional acceleratory healing.',
                keyMetrics: ['2–4 Wks Post-Op', '3–6 Mo Finishing'],
              },
            ],
          },
        ],
      },
      {
        kind: 'quiz',
        id: 'l28-2d-quiz',
        title: 'Orthognathic Surgery Check',
        subtitle: 'Verify surgical timing, procedures, and stability rules.',
        questions: [
          {
            id: 'q28-1',
            stem: 'How long before mandibular BSSO surgery should impacted third molars lying in the osteotomy line ideally be extracted?',
            options: [
              { id: 'a', text: '1 week prior', isCorrect: false, rationale: 'Insufficient time for cortical bone healing across the split site.' },
              { id: 'b', text: 'At least 6 months prior to surgery', isCorrect: true, rationale: 'Correct: removing impacted 3rd molars 6 months ahead allows solid bone fill before performing sagittal split osteotomy.' },
              { id: 'c', text: '2–4 weeks post-operatively', isCorrect: false, rationale: 'Impacted teeth inside the split line interfere directly with surgical osteotomy and fixation.' },
            ],
          },
          {
            id: 'q28-2',
            stem: 'When rigid internal fixation is used, how soon after orthognathic surgery does post-surgical orthodontic finishing typically begin?',
            options: [
              { id: 'a', text: '2–4 weeks post-operatively', isCorrect: true, rationale: 'Correct: rigid fixation allows safe intermaxillary elastic guidance and wire finishing as early as 2–4 weeks post-op.' },
              { id: 'b', text: 'Immediately during intermaxillary wire immobilization at 6 months', isCorrect: false, rationale: 'Rigid fixation eliminates prolonged wire IMF and permits finishing at 2–4 weeks.' },
              { id: 'c', text: 'After 12 months of splint retention', isCorrect: false, rationale: 'Waiting 12 months misses optimal occlusal settling and rapid bone turnover.' },
            ],
          },
          {
            id: 'q28-3',
            stem: 'Why is distraction osteogenesis primarily reserved for craniofacial syndromes despite enabling larger and earlier movements?',
            options: [
              { id: 'a', text: 'It achieves less precise final positioning of teeth and jaws than conventional osteotomy', isCorrect: true, rationale: 'Correct: lack of exact 3D occlusal precision limits routine non-syndromic use compared with LeFort I / BSSO.' },
              { id: 'b', text: 'It cannot be used in young children', isCorrect: false, rationale: 'Early age capability is actually an advantage of distraction.' },
              { id: 'c', text: 'It requires no soft-tissue adaptation', isCorrect: false, rationale: 'Gradual distraction actually helps soft tissues adapt along with the bone.' },
            ],
          },
        ],
      },
    ],
    references: [
      'Lecture 28: Orthognathic Surgery — Prof. Dr. Dheaa Hussein Abd Awn.',
    ],
    clinicalReviewNote:
      'Educational overview only. Surgical indications, nerve risk counseling, and fixation require multidisciplinary OMFS–Orthodontic assessment.',
  },

  // =========================================================================
  // LECTURE 29: DIGITAL ORTHODONTICS
  // =========================================================================
  {
    id: 'lecture-29',
    number: 29,
    tabLabel: 'Lec 29 · Digital Ortho',
    title: 'Digital Orthodontics: IOS, Clear Aligners & CAD/CAM Brackets',
    pdfFile: 'ortho_28__29__e1e8e360.pdf',
    pdfHeaderNote: 'Lecture 28 (Digital Orthodontics)',
    instructor: 'Prof. Dr. Ali Albustani',
    module: 'advanced-digital',
    moduleLabel: 'Digital, Surgery & Canine',
    objectives: [
      'Evaluate intraoral optical scanning (IOS) versus laser-scanned impressions and stone casts, including lip/cheek retraction and PVS stability.',
      'Explain the Clear Aligner Therapy (ClinCheck) digital workflow, doctor customization, posterior open bite side effect, and causes of poor tracking.',
      'Describe the CAD/CAM custom-milled bracket and archwire workflow (Insignia) including vertical smile display considerations.',
    ],
    keyConcepts: [
      {
        id: 'l29-c1',
        title: 'Digital Casts, Scanning Paths & Facial Box Proportions',
        summary:
          'Digital study models come from (1) laser scanning an impression, (2) scanning a poured cast, or (3) direct intraoral optical scanning (preferred for repeated scans without impression distortion). Pour alginate promptly or use PVS for delayed lab scans; retract lips/cheeks to show full tooth inclination. Macro-lens DSLR facial analysis relates lip commissures/philtrum and nose width/interocular width.',
        metrics: ['IOS Preferred', 'PVS for Delayed Scans'],
      },
      {
        id: 'l29-c2',
        title: 'Clear Aligner Therapy (ClinCheck & Tracking)',
        summary:
          'Launched commercially in 1997 (Align Technology). IOS/PVS + MIP bite creates segmented tooth/gingival virtual setups (ClinCheck). Automated AI setups suit simple cases only—clinicians must customize attachment shapes, IPR, velocity, and auxiliaries. Watch compliance dependence, crown morphology alterations breaking tray fit, and posterior open bite.',
        metrics: ['Since 1997', 'Check Posterior Open Bite'],
      },
      {
        id: 'l29-c3',
        title: 'CAD/CAM Custom Brackets & Wires (Insignia)',
        summary:
          'Custom-milled bracket slots (in/out, tip, torque) plus custom archwires and transfer bonding jigs deliver an individualized straight-wire prescription ("zero wire bends"), optionally integrating CBCT roots ("build-up"). Note: vertical bracket placement controls incisor display on smile beyond slot torque alone.',
        metrics: ['Custom Slots + Jigs', 'Vertical Smile Control'],
      },
    ],
    sandboxes3D: [
      {
        id: 'l29-3d-aligner',
        title: '3D Clear Aligner Stage Progression & ClinCheck Setup',
        subtitle:
          'Scrub stage %, inspect clear aligner shell fit, and test anterior rotation/crowding resolution.',
        sceneKind: 'arch-occlusion',
        mode: 'clear-aligner',
        cameraPreset: { position: [0.4, 5.2, 6.0], target: [0, 0, 0] },
        controls: [
          { type: 'slider', id: 'alignerStage', label: 'ClinCheck Stage Progress', min: 0, max: 100, step: 5, unit: '%', defaultValue: 35 },
          { type: 'slider', id: 'crowdingMm', label: 'Initial Crowding', min: 0, max: 8, step: 0.5, unit: 'mm', defaultValue: 5.0 },
          { type: 'slider', id: 'rotationDeg', label: 'Central Rotation Error', min: -30, max: 30, step: 5, unit: '°', defaultValue: 20 },
          { type: 'toggle', id: 'showAligner', label: 'Thermoformed Clear Aligner Tray', defaultValue: true },
        ],
        presets: [
          { id: 'stage-0', label: 'Stage 0% (Baseline Scan)', values: { alignerStage: 0, crowdingMm: 5.5, rotationDeg: 25, showAligner: true } },
          { id: 'mid-stage', label: 'Stage 50% (Active Derotation)', values: { alignerStage: 50, crowdingMm: 5.5, rotationDeg: 25, showAligner: true } },
          { id: 'finish-100', label: 'Stage 100% (Virtual Goal)', values: { alignerStage: 100, crowdingMm: 5.5, rotationDeg: 25, showAligner: true } },
        ],
        clinicalNote:
          'Rounded teeth (e.g., canines/premolars) and large rotations lose aligner tracking easily without custom bonded composite attachments and verified IPR space.',
      },
      {
        id: 'l29-3d-insignia',
        title: '3D CAD/CAM Custom Bracket Torque & Indirect Jig View',
        subtitle:
          'Compare customized Insignia slot torque prescriptions and debonding adhesive evaluation.',
        sceneKind: 'bracket-indices',
        mode: 'treatment-indices',
        cameraPreset: { position: [2.4, 0.8, 3.8], target: [0, 0, 0] },
        controls: [
          { type: 'slider', id: 'bracketTorqueDeg', label: 'CAD/CAM Custom Slot Torque', min: -5, max: 24, step: 1, unit: '°', defaultValue: 14 },
          { type: 'slider', id: 'ariScore', label: 'ARI Composite Score (Post-Debond)', min: 0, max: 3, step: 1, unit: 'score', defaultValue: 1 },
          { type: 'toggle', id: 'debonded', label: 'Remove Jig / Simulate Debond', defaultValue: false },
        ],
        presets: [
          { id: 'high-torque', label: 'High-Torque Custom Slot (+20°)', values: { bracketTorqueDeg: 20, ariScore: 1, debonded: false } },
          { id: 'upright-custom', label: 'Upright Div 2 Custom (+10°)', values: { bracketTorqueDeg: 10, ariScore: 2, debonded: false } },
          { id: 'post-debond', label: 'Debond Check (ARI 2)', values: { bracketTorqueDeg: 14, ariScore: 2, debonded: true } },
        ],
        clinicalNote:
          'When CBCT root imaging is omitted in CAD/CAM systems, software estimates root position inside cancellous bone; clinician verification of vertical bracket placement remains vital for smile aesthetics.',
      },
    ],
    sandboxes2D: [
      {
        kind: 'calculator',
        id: 'l29-2d-tracking',
        title: 'Clear Aligner Wear & Midcourse Tracking Predictor',
        subtitle: 'Evaluate tray count, daily compliance hours, and risk of poor tracking.',
        calculatorType: 'aligner-tracking-rate',
        description: 'Demonstrates aligner wear-time thresholds and triggers for midcourse refinement scans.',
      },
      {
        kind: 'diagram',
        id: 'l29-2d-workflow',
        title: 'Digital Orthodontics Capture & Fabrication Pipeline',
        subtitle: 'Compare IOS vs PVS capture pathways and clinical trouble spots.',
        diagramType: 'digital-workflow',
        modes: [
          {
            id: 'ios-aligner',
            label: 'Direct IOS → ClinCheck → Thermoformed Trays',
            visualPreset: 'active',
            summary:
              'Direct intraoral scan + MIP bite feeds virtual segmentation and doctor-modified ClinCheck setup before 3D printing stage models and vacuum-forming clear plastic trays.',
            metrics: [
              { label: 'Scan Stability', value: 'Repeated Scans OK (No Distort)', status: 'normal' },
              { label: 'Key Side Effect', value: 'Posterior Open Bite', status: 'warning' },
            ],
          },
          {
            id: 'impression-risk',
            label: 'Traditional Impression Risks & Poor Fit',
            visualPreset: 'risk',
            summary:
              'Alginate shrinks if mailing to lab is delayed (use PVS instead); altering tooth crown morphology via new restorations mid-treatment breaks existing aligner tray adaptation.',
            metrics: [
              { label: 'Delayed Lab Mail', value: 'PVS Mandatory', status: 'warning' },
              { label: 'Tracking Failure', value: 'New Rescan Needed', status: 'alert' },
            ],
          },
        ],
        hotspots: [
          { id: 'dw1', label: 'ClinCheck AI', x: 26, y: 42, title: 'Default AI Limitations', detail: 'Automated software setups work only for simple cases; complex malocclusions require manual attachment, velocity, and IPR customization.', metric: 'Doctor Review Req.' },
          { id: 'dw2', label: 'Smile Boxes', x: 50, y: 26, title: 'Proportional Macro Photography', detail: 'DSLR macro-lens/flash frames align lip commissures, central philtrum, nose width, and interocular width.', metric: 'Esthetic Calibration' },
          { id: 'dw3', label: 'Post. Open Bite', x: 74, y: 58, title: 'Dual-Layer Plastic Bite Effect', detail: 'Interocclusal tray thickness plus clenching commonly intrudes posterior teeth, creating posterior open bite.', metric: 'Monitor Occlusion' },
        ],
      },
      {
        kind: 'compare',
        id: 'l29-2d-compare',
        title: 'Plaster Casts vs Clear Aligners vs CAD/CAM Brackets',
        subtitle: 'Compare indications, biomechanical strengths, and clinical limitations.',
        items: [
          {
            id: 'digital-cast',
            label: 'Digital Models vs Plaster Casts',
            category: 'Diagnostics',
            mechanism: 'Instant cloud transfer, virtual tooth-size/space analysis, and serial treatment superimposition.',
            indications: ['Zero physical storage', 'Rapid setup communication'],
            limitations: ['Initial hardware cost & learning curve', 'Loss of tactile model feel; occasional repeat scans'],
            metrics: [
              { label: 'Preferred Capture', value: 'Direct IOS' },
              { label: 'Base Shape', value: 'Symmetric (Spot Asym.)' },
            ],
          },
          {
            id: 'clear-aligners',
            label: 'Clear Aligner Therapy (Invisalign / In-Office)',
            category: 'Removable Digital Appliance',
            mechanism: 'Sequential thermoformed polyurethane/PETG trays moving teeth in ~0.25 mm / stage increments using composite attachments.',
            indications: ['Aesthetic adult cases', 'Mild–moderate alignment & controlled expansion'],
            limitations: ['Heavy compliance dependence', 'Posterior open bite & difficult root torque/extrusion', 'Broken fit if crowns/fillings change'],
            metrics: [
              { label: 'Tracking Culprits', value: 'Wear / IPR / Attachment' },
              { label: 'Fix Poor Fit', value: 'Midcourse Rescan' },
            ],
          },
          {
            id: 'insignia',
            label: 'Insignia CAD/CAM Custom Brackets & Wires',
            category: 'Fixed Digital Appliance',
            mechanism: 'Individualized milled bracket slots, custom archwires, and indirect transfer bonding jigs.',
            indications: ['High-precision fixed finishing without wire-bending', 'Complex root movement'],
            limitations: ['Higher lab cost', 'Does not account for vertical lip–incisor smile display automatically'],
            metrics: [
              { label: 'Optional Input', value: 'CBCT Root Build-Up' },
              { label: 'Bonding', value: 'Indirect Transfer Jigs' },
            ],
          },
        ],
      },
      {
        kind: 'quiz',
        id: 'l29-2d-quiz',
        title: 'Digital Orthodontics Clinical Quiz',
        subtitle: 'Test impression materials, ClinCheck control, and CAD/CAM brackets.',
        questions: [
          {
            id: 'q29-1',
            stem: 'Which four causes of poor aligner tracking are highlighted in Lecture 29?',
            options: [
              { id: 'a', text: 'Insufficient wear time, insufficient IPR, short crown/wrong attachment design, or biologically impossible programmed speed', isCorrect: true, rationale: 'Correct: all four cause teeth to lag behind the sequential aligner tray prescription.' },
              { id: 'b', text: 'Excessive enamel fluorosis and missing wisdom teeth only', isCorrect: false, rationale: 'Neither fluorosis nor 3rd molar absence explains sequential tray tracking lag.' },
              { id: 'c', text: 'Using PVS impressions instead of alginate for lab mailing', isCorrect: false, rationale: 'PVS is actually required when mailing impressions to a distant aligner lab because it resists distortion.' },
            ],
          },
          {
            id: 'q29-2',
            stem: 'What occlusal side effect is commonly seen during Clear Aligner Therapy?',
            options: [
              { id: 'a', text: 'Posterior open bite', isCorrect: true, rationale: 'Correct: the double thickness of thermoformed plastic over the occlusal tables frequently induces mild posterior intrusion / open bite.' },
              { id: 'b', text: 'Complete ankylosis of central incisors', isCorrect: false, rationale: 'Ankylosis is not caused by clear aligners.' },
              { id: 'c', text: 'Immediate spontaneous Class III skeletal growth', isCorrect: false, rationale: 'Clear aligners do not induce Class III skeletal growth.' },
            ],
          },
          {
            id: 'q29-3',
            stem: 'Which impression material is recommended when impressions must be sent to an external laboratory for delayed scanning?',
            options: [
              { id: 'a', text: 'Polyvinyl siloxane (PVS)', isCorrect: true, rationale: 'Correct: alginate distorts unless poured promptly, whereas PVS remains dimensionally stable.' },
              { id: 'b', text: 'Unpoured standard alginate kept in air', isCorrect: false, rationale: 'Alginate loses moisture and distorts rapidly when not poured immediately.' },
              { id: 'c', text: 'Impression compound alone', isCorrect: false, rationale: 'Rigid compound cannot capture bracket/gingival undercuts accurately for aligner setups.' },
            ],
          },
        ],
      },
    ],
    references: [
      'Lecture 28 (Digital Orthodontics): Digital Impressions, Clear Aligner Therapy & CAD/CAM Appliances — Prof. Dr. Ali Albustani.',
    ],
    clinicalReviewNote:
      'Educational tool only. Software-generated ClinCheck and CAD/CAM setups require qualified clinician modification before manufacturing.',
  },

  // =========================================================================
  // LECTURE 30: ABERRANT POSITION OF CANINE
  // =========================================================================
  {
    id: 'lecture-30',
    number: 30,
    tabLabel: 'Lec 30 · Ectopic Canine',
    title: 'Aberrant Position of the Maxillary Canine: Localization & Management',
    pdfFile: 'ortho_lec_21__30__5f0d7512.pdf',
    pdfHeaderNote: 'Lecture 21 (Impacted / Ectopic Canine)',
    instructor: 'Prof. Dr. Dheaa Hussein Abd Awn',
    module: 'advanced-digital',
    moduleLabel: 'Digital, Surgery & Canine',
    objectives: [
      'Recall maxillary canine calcification (6–7 yrs), palpation milestone (labial sulcus by age 10–11), eruption (11–12 yrs), and epidemiology.',
      'Localize impacted canines clinically and radiographically using Horizontal and Vertical Parallax (SLOB Rule) and CBCT when justified.',
      'Grade traction prognosis across overlap, vertical height, midline angle, and apex position, and select interceptive C extraction, open/closed exposure, removal, or transplantation.',
    ],
    keyConcepts: [
      {
        id: 'l30-c1',
        title: 'Development, Epidemiology & Etiology',
        summary:
          'Forms 4–5 mo high in maxilla, calcifies 6–7 yrs, palpate by age 10–11 in labial sulcus, erupts 11–12 yrs (lower 10–11 yrs). Impaction 1–2% upper (8% bilateral), 0.7% upper incisor root resorption (F > M). Buccal impaction (~85%) links to crowding; palatal (~83% sufficient space) links 2.4× higher with absent/short U2 roots.',
        metrics: ['Palpate ≥Age 10', 'Buccal 85% Crowded'],
      },
      {
        id: 'l30-c2',
        title: 'Parallax Localization (SLOB Rule)',
        summary:
          'Horizontal parallax (two periapicals) or Vertical parallax (OPT + upper anterior occlusal at steeper 70–75° tube angle vs standard 60–65°): Same Lingual, Opposite Buccal (SLOB). The tooth furthest from the X-ray tube (palatal) moves in the SAME direction as the tube shift.',
        metrics: ['SLOB: Same = Lingual', 'Occlusal Angle 70–75°'],
      },
      {
        id: 'l30-c3',
        title: 'Management Spectrum & Traction Prognosis',
        summary:
          'Interceptive primary C extraction succeeds best at ages 10–13 when space exists and overlap/angle are mild. Prognosis degrades if crown overlaps >1/2 of U1 root, angle >30°, or apex lies distal to 2nd premolar. Closed eruption vs open window depends on mucogingival junction (MGJ); autotransplantation needs 2/3–3/4 root + 6-wk non-rigid splinting.',
        metrics: ['Prognosis: 4 Factors', 'Flap Above MGJ = Closed/Apical'],
      },
    ],
    sandboxes3D: [
      {
        id: 'l30-3d-slob',
        title: '3D SLOB Radiographic Parallax Localization Rig',
        subtitle:
          'Shift the X-ray tube horizontally or vertically and watch the projected canine shadow move relative to the lateral incisor.',
        sceneKind: 'imaging-tomography',
        mode: 'parallax-slob',
        cameraPreset: { position: [3.2, 2.2, 6.2], target: [0, 0, -0.4] },
        controls: [
          { type: 'slider', id: 'tubeShiftX', label: 'Horizontal Tube Shift (X)', min: -2.0, max: 2.0, step: 0.2, unit: 'u', defaultValue: 1.4 },
          { type: 'slider', id: 'canineDepthZ', label: 'Canine Depth (-Palatal / +Buccal)', min: -1.1, max: 1.1, step: 0.1, unit: 'u', defaultValue: -0.9 },
          { type: 'slider', id: 'tubeAngleDeg', label: 'Vertical Occlusal Tube Angle', min: 55, max: 80, step: 5, unit: '°', defaultValue: 75 },
        ],
        presets: [
          { id: 'palatal-right', label: 'Palatal + Tube Right (Moves Same)', values: { tubeShiftX: 1.6, canineDepthZ: -0.95, tubeAngleDeg: 75 } },
          { id: 'buccal-right', label: 'Buccal + Tube Right (Moves Opposite)', values: { tubeShiftX: 1.6, canineDepthZ: 0.95, tubeAngleDeg: 65 } },
          { id: 'vertical-parallax', label: 'Steep Vertical Occlusal (75°)', values: { tubeShiftX: 0, canineDepthZ: -0.85, tubeAngleDeg: 75 } },
        ],
        clinicalNote:
          'By geometric projection, objects closer to the film (palatal) shift in the SAME direction as the X-ray cone, whereas objects closer to the cone (buccal) shift in the OPPOSITE direction.',
      },
      {
        id: 'l30-3d-traction',
        title: '3D Ectopic Canine Disimpaction & Gold-Chain Traction',
        subtitle:
          'Scrub palatal vs buccal displacement and simulate space opening plus surgical exposure traction.',
        sceneKind: 'arch-occlusion',
        mode: 'ectopic-canine',
        cameraPreset: { position: [1.5, 4.6, 5.8], target: [0, 0.2, 0] },
        controls: [
          { type: 'slider', id: 'canineDisplace', label: 'Displace (-1 Palatal · +1 Buccal)', min: -1, max: 1, step: 0.2, unit: 'dir', defaultValue: -0.9 },
          { type: 'slider', id: 'tractionProgress', label: 'Gold-Chain Traction Progress', min: 0, max: 100, step: 5, unit: '%', defaultValue: 20 },
          { type: 'select', id: 'extraction', label: 'Missing / Extracted U2 or PM', options: [{ value: 'none', label: 'Intact U2 (Normal Guidance)' }, { value: 'U2-agenesis', label: 'Missing/Peg U2 (2.4× Palatal Risk)' }, { value: 'U4', label: 'Severe Impaction Alt (Keep 1st PM)' }], defaultValue: 'none' },
        ],
        presets: [
          { id: 'palatal-chain', label: 'Palatal Exposure + Traction', values: { canineDisplace: -0.9, tractionProgress: 35, extraction: 'none' } },
          { id: 'peg-u2-risk', label: 'Missing U2 Palatal Ectopia', values: { canineDisplace: -1.0, tractionProgress: 0, extraction: 'U2-agenesis' } },
          { id: 'guided-arch', label: 'Fully Aligned into Arch', values: { canineDisplace: -0.8, tractionProgress: 100, extraction: 'none' } },
        ],
        clinicalNote:
          'Sequence: Create sufficient arch space first → surgical exposure (leave 2–3 months to erupt if open palatal window) → apply light traction along long-axis vector without damaging U2 root.',
      },
    ],
    sandboxes2D: [
      {
        kind: 'calculator',
        id: 'l30-2d-prognosis',
        title: 'Impacted Canine Traction Prognosis Scorer (Fig. 10)',
        subtitle: 'Score overlap, height, midline angulation, and root apex position across Green/Yellow/Red zones.',
        calculatorType: 'canine-prognosis-scorer',
        description: 'Interactive rubric evaluating horizontal overlap, vertical height, angulation, and apex position.',
      },
      {
        kind: 'diagram',
        id: 'l30-2d-parallax-diagram',
        title: 'SLOB Parallax Optical Ray Diagram',
        subtitle: 'Switch tube direction and buccal vs palatal canine location to test projected film shadow shift.',
        diagramType: 'parallax-slob',
        modes: [
          {
            id: 'palatal-right',
            label: 'Palatal Canine · Tube Right',
            visualPreset: 'tube-right',
            summary:
              'Canine lies closer to the palatal sensor; shifting the X-ray tube distally/right moves the canine image SAME direction (distally/right) relative to the lateral incisor.',
            metrics: [
              { label: 'Rule Applied', value: 'S = Same Lingual/Palatal', status: 'normal' },
              { label: 'Prevalence', value: '~83% Have Adequate Space', status: 'normal' },
            ],
          },
          {
            id: 'palatal-left',
            label: 'Palatal Canine · Tube Left',
            visualPreset: 'tube-left',
            summary:
              'Shifting tube mesially/left shifts the palatal canine image mesially/left along with the beam source.',
            metrics: [
              { label: 'Rule Applied', value: 'S = Same Lingual/Palatal', status: 'normal' },
              { label: 'U2 Association', value: '2.4× ↑ if U2 Absent', status: 'warning' },
            ],
          },
          {
            id: 'buccal-shift',
            label: 'Buccal Canine · Tube Right',
            visualPreset: 'buccal',
            summary:
              'Canine lies labial/buccal (closer to the tube head); shifting tube right throws its shadow OPPOSITE (left) across the sensor.',
            metrics: [
              { label: 'Rule Applied', value: 'OB = Opposite Buccal', status: 'normal' },
              { label: 'Crowding Link', value: '85% Associated w/ Crowding', status: 'warning' },
            ],
          },
        ],
        hotspots: [
          { id: 'px1', label: 'Tube Angle', x: 60, y: 18, title: 'Steeper Occlusal Cone (70–75°)', detail: 'For vertical parallax with an OPT, elevate the anterior occlusal tube to 70–75° (vs routine 60–65°).', metric: 'Vertical Parallax' },
          { id: 'px2', label: 'U2 Root', x: 50, y: 48, title: '0.7% Incisor Resorption Risk', detail: 'Around 2/3 of lateral incisors near ectopic canines show root resorption signs (10–13 yrs, F > M); justify CBCT if root integrity is unclear.', metric: 'CBCT When Justified' },
          { id: 'px3', label: 'MGJ Line', x: 25, y: 78, title: 'Buccal Flap Management', detail: 'Below mucogingival junction → open window; above MGJ → apically repositioned flap or closed replaced flap with chain.', metric: 'Gingival Attachment' },
        ],
      },
      {
        kind: 'decision',
        id: 'l30-2d-decision',
        title: 'Impacted Maxillary Canine Treatment Decision Engine',
        subtitle: 'Select age, space availability, and anatomical position to identify optimal management.',
        groups: [
          {
            id: 'age',
            label: 'Patient Age',
            choices: [
              { id: 'young', label: '10–13 Years (Interceptive Window)' },
              { id: 'older', label: '≥14 Years / Adult' },
            ],
          },
          {
            id: 'position',
            label: 'Position & Prognosis',
            choices: [
              { id: 'mild-palatal', label: 'Mild Palatal Overlap (Adequate Space)' },
              { id: 'buccal-crowded', label: 'Buccal Displacement + Crowding' },
              { id: 'severe-red', label: 'Severe Horizontal (>30° / >1/2 U1 / Apex >5)' },
            ],
          },
        ],
        rules: [
          {
            match: { age: 'young', position: 'mild-palatal' },
            headline: 'Interceptive Primary Canine (C) Extraction + Follow-Up',
            badge: 'Interceptive',
            protocol: 'Extracting primary C between ages 10–13 when arch space is adequate gives high spontaneous correction rates; monitor radiographically at 6–12 months.',
            cautions: ['If no improvement within ~12 months, proceed to surgical exposure + traction'],
          },
          {
            match: { position: 'buccal-crowded' },
            headline: 'Create Arch Space (± Extraction) & Assess MGJ Flap Position',
            badge: 'Space + Exposure',
            protocol: 'Relieve crowding first to allow spontaneous buccal eruption. If surgical exposure is needed: open window below MGJ; apically repositioned/closed flap above MGJ.',
            cautions: ['Beware keratinized gingiva loss if cutting through alveolar mucosa'],
          },
          {
            match: { position: 'severe-red' },
            headline: 'Surgical Removal, Leave Under Surveillance, or Autotransplant',
            badge: 'Poor Traction Zone',
            protocol: 'Where traction exceeds biomechanical limits or risks adjacent root resorption: extract canine (closing space with U4 or keeping primary C temporarily), monitor biannually in situ, or autotransplant (if root 2/3–3/4 formed; non-rigid 6-week splint).',
            cautions: ['Warn patient of primary C resorption/prosthesis need or transplantation ankylosis/pulpal resorption'],
          },
        ],
        fallbackOutcome: {
          headline: 'Surgical Exposure + Bonded Gold Chain Traction',
          badge: 'Expose & Align',
          protocol: 'Open sufficient arch space first, perform palatal open or closed exposure (or allow 2–3 months autonomous eruption), then guide with light orthodontic traction.',
          cautions: ['Screen lateral incisor roots periodically for resorption'],
        },
      },
      {
        kind: 'quiz',
        id: 'l30-2d-quiz',
        title: 'Aberrant Canine Localization & Management Quiz',
        subtitle: 'Check SLOB optics, eruption milestones, and prognosis thresholds.',
        questions: [
          {
            id: 'q30-1',
            stem: 'During horizontal parallax with two periapical films, the X-ray tube shifts distally and the impacted canine moves mesially relative to the lateral incisor root. Where is the canine located?',
            options: [
              { id: 'a', text: 'Buccal (labial) to the lateral incisor root', isCorrect: true, rationale: 'Correct: Opposite movement = Buccal (OB of SLOB).' },
              { id: 'b', text: 'Palatal to the lateral incisor root', isCorrect: false, rationale: 'A palatal object would move in the SAME (distal) direction as the tube shift.' },
              { id: 'c', text: 'Directly within the incisive canal', isCorrect: false, rationale: 'Opposite shift unambiguously localizes objects buccal to the reference plane.' },
            ],
          },
          {
            id: 'q30-2',
            stem: 'Which interceptive extraction is classically indicated at ages 10–13 years for a mildly displaced palatal canine when adequate arch space exists?',
            options: [
              { id: 'a', text: 'Maxillary lateral incisor', isCorrect: false, rationale: 'Lateral incisors should be preserved unless severely resorbed beyond salvation.' },
              { id: 'b', text: 'Deciduous maxillary canine (C)', isCorrect: true, rationale: 'Correct: timely primary canine extraction between 10–13 yrs promotes spontaneous self-correction of mildly ectopic palatal canines.' },
              { id: 'c', text: 'Maxillary first permanent molar', isCorrect: false, rationale: 'First molar extraction is unrelated to interceptive palatal canine guidance.' },
            ],
          },
          {
            id: 'q30-3',
            stem: 'For buccal surgical exposure of an ectopic canine located ABOVE the mucogingival junction (in mobile alveolar mucosa), which approach preserves attached gingiva?',
            options: [
              { id: 'a', text: 'Simple open window excision through unattached mucosa', isCorrect: false, rationale: 'Excising alveolar mucosa leaves a poor periodontal collar lacking attached gingiva.' },
              { id: 'b', text: 'Apically repositioned flap or closed replaced flap with bonded gold chain', isCorrect: true, rationale: 'Correct: above the MGJ, apically repositioning or replacing the flap preserves keratinized attached gingiva.' },
              { id: 'c', text: 'Wait until age 18 before diagnosing', isCorrect: false, rationale: 'Canines should be palpated routinely from age 10–11 to avoid late resorption complications.' },
            ],
          },
        ],
      },
    ],
    references: [
      'Lecture 21 (Aberrant Canine Unit): Aberrant Position of Canine — Prof. Dr. Dheaa Hussein Abd Awn.',
    ],
    clinicalReviewNote:
      'Educational synthesis only. Suspect resorption of adjacent incisor roots warrants justified CBCT imaging and multidisciplinary surgical planning.',
  },
];
