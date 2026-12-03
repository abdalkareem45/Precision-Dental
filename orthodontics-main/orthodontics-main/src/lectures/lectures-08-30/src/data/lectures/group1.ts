import { LectureDefinition } from '../../types/lecture';

export const LECTURES_GROUP_1: LectureDefinition[] = [
  // =========================================================================
  // LECTURE 8: PHOTOGRAPHY & THREE DIMENSIONAL IMAGING
  // =========================================================================
  {
    id: 'lecture-8',
    number: 8,
    tabLabel: 'Lec 8 · 3D Imaging',
    title: 'Photography and Three Dimensional Imaging',
    pdfFile: 'ortho_8__22__f7d9a53e.pdf',
    pdfHeaderNote: 'Year 5 Lecture 8',
    instructor: 'Prof. Dr. Dheaa Hussein Abd Awn',
    module: 'diagnostics',
    moduleLabel: 'Diagnostics & Planning',
    objectives: [
      'Apply standardized extra-oral and intra-oral orthodontic photography views in Natural Head Position (NHP).',
      'Compare CT, CBCT, MRI, stereo-photogrammetry, laser scanning, and 3D mandibular motion tracking.',
      'Evaluate effective radiation doses (µSv) and orthodontic indications for small vs large FOV CBCT.',
    ],
    keyConcepts: [
      {
        id: 'l8-c1',
        title: 'Standardized Extra-Oral & ABO Views',
        summary:
          'Routine views capture frontal relaxed, profile relaxed, 3/4 smiling, and frontal smiling in NHP with ears exposed and no eyeglasses. ABO 1993 defines 10 extra-oral and 5 intra-oral uses.',
        metrics: ['4 Standard Views', 'NHP Required'],
      },
      {
        id: 'l8-c2',
        title: 'CBCT Z-Axis Tomography & Indications',
        summary:
          'Cone-beam CT adds Z-axis voxel depth for impacted canines, root resorption, alveolar bone height, roll/yaw asymmetry, syndromes, and virtual orthognathic planning.',
        metrics: ['Small FOV: 10–67 µSv', 'Large FOV: 30–1100 µSv'],
      },
      {
        id: 'l8-c3',
        title: 'Zero-Radiation MRI & Optical Scans',
        summary:
          'MRI images hydrogen nuclei without ionizing radiation for TMJ disc dynamics and functional appliance remodeling; stereo photogrammetry triangulates 3D facial soft tissue.',
        metrics: ['MRI Dose: 0 µSv', 'Intraoral Scan ~1 min'],
      },
    ],
    sandboxes3D: [
      {
        id: 'l8-3d-cbct',
        title: '3D CBCT Tomographic Slicing & NHP Explorer',
        subtitle: 'Slide axial and sagittal Z-slices, switch CBCT FOV, and test NHP roll orientation.',
        sceneKind: 'imaging-tomography',
        mode: 'cbct-slice',
        cameraPreset: { position: [5.5, 2.8, 6.2], target: [0, 0, 0] },
        controls: [
          { type: 'slider', id: 'axialSliceY', label: 'Axial Slice Level (Z-Axis)', min: -1.6, max: 1.6, step: 0.1, unit: 'u', defaultValue: 0 },
          { type: 'slider', id: 'sagittalSliceX', label: 'Sagittal Slice Plane', min: -1.6, max: 1.6, step: 0.1, unit: 'u', defaultValue: 0 },
          {
            type: 'select',
            id: 'fovMode',
            label: 'Field of View (FOV)',
            options: [
              { value: 'small', label: 'Small Dentoalveolar (10–67 µSv)' },
              { value: 'large', label: 'Large Craniofacial (30–1100 µSv)' },
            ],
            defaultValue: 'small',
          },
          { type: 'slider', id: 'nhpRollDeg', label: 'Head Roll Asymmetry', min: -15, max: 15, step: 1, unit: '°', defaultValue: 0 },
        ],
        presets: [
          { id: 'small-impacted', label: 'Small FOV Impaction', values: { fovMode: 'small', axialSliceY: 0.2, sagittalSliceX: 0.4, nhpRollDeg: 0 } },
          { id: 'large-ceph', label: 'Large FOV Surgery', values: { fovMode: 'large', axialSliceY: 0, sagittalSliceX: 0, nhpRollDeg: -6 } },
        ],
        clinicalNote:
          'CBCT should only be ordered when lower-dose 2D radiographs cannot answer the diagnostic question, selecting the smallest FOV compatible with the clinical region.',
      },
      {
        id: 'l8-3d-mri-tmj',
        title: '3D MRI TMJ Disc & Condylar Motion Rig',
        subtitle: 'Explore condylar translation and articular disc dynamics from closed to open mouth.',
        sceneKind: 'imaging-tomography',
        mode: 'mri-tmj',
        cameraPreset: { position: [0.5, 1.2, 5.4], target: [0.4, 0.3, 0] },
        controls: [
          { type: 'slider', id: 'mouthOpeningMm', label: 'Mandibular Opening', min: 0, max: 45, step: 1, unit: 'mm', defaultValue: 12 },
          { type: 'toggle', id: 'discDisplacement', label: 'Anterior Disc Displacement', defaultValue: false },
        ],
        presets: [
          { id: 'closed-normal', label: 'Closed Normal', values: { mouthOpeningMm: 0, discDisplacement: false } },
          { id: 'open-normal', label: 'Max Opening Normal', values: { mouthOpeningMm: 42, discDisplacement: false } },
          { id: 'ant-displaced', label: 'Ant. Disc Displacement', values: { mouthOpeningMm: 5, discDisplacement: true } },
        ],
        clinicalNote:
          'MRI uses no ionizing radiation and excels at visualizing soft tissues including the TMJ articular disc, posterior attachments, and joint effusion.',
      },
    ],
    sandboxes2D: [
      {
        kind: 'diagram',
        id: 'l8-2d-nhp',
        title: 'Extra-Oral NHP & Stereo Photogrammetry Setup',
        subtitle: 'Inspect positioning rules, optical scanning, and ultrasound jaw tracking.',
        diagramType: 'extraoral-nhp',
        modes: [
          {
            id: 'nhp-standard',
            label: '4 Standard NHP Views',
            visualPreset: 'normal',
            summary: 'Patient sits or stands in Natural Head Position looking into distant horizon; ears visible for FH landmark verification; eyeglasses removed.',
            metrics: [
              { label: 'Views', value: 'Frontal, Profile, 3/4 Smile, Frontal Smile' },
              { label: 'ABO Standard', value: '10 Extra · 5 Intra' },
            ],
          },
          {
            id: 'stereo-optical',
            label: 'Stereo & Laser Scanning',
            visualPreset: 'alt',
            summary: 'Stereo photogrammetry triangulates two camera pairs for photorealistic 3D skin surface; Class II optical laser scans capture facial contours with CCD sensors.',
            metrics: [
              { label: 'Intraoral Laser', value: '~1 min Stitching' },
              { label: 'Jaw Tracking', value: 'Ultrasound Emitters' },
            ],
          },
        ],
        hotspots: [
          { id: 'p1', label: 'FH Plane', x: 32, y: 38, title: 'Exposed Ears & FH Reference', detail: 'Retract hair behind both ears so Frankfort horizontal orientation can be verified without head tilt.', metric: 'NHP Calibration' },
          { id: 'p2', label: 'Interpupillary', x: 50, y: 28, title: 'Roll & Yaw Control', detail: '3D facial capture reveals coronal roll and axial yaw asymmetries missed on single 2D profile views.', metric: '6-DOF Pose' },
          { id: 'p3', label: 'Jaw Emitters', x: 68, y: 60, title: '3D Mandibular Tracking', detail: 'Ultrasound transmitters track hinge axis, condylar path inclination, and lateral Bennett side shifts.', metric: 'Dynamic TMJ' },
        ],
      },
      {
        kind: 'calculator',
        id: 'l8-2d-dose',
        title: 'Radiographic Effective Dose Comparator (µSv)',
        subtitle: 'Compare UK Health Protection Agency effective doses across orthodontic modalities.',
        calculatorType: 'radiation-dose',
        description: 'Effective dose values sourced strictly from Lecture 8 HPA table.',
      },
      {
        kind: 'compare',
        id: 'l8-2d-modalities',
        title: '3D Imaging Modality Selector: CBCT vs MRI vs Optical Scan',
        subtitle: 'Contrast tissue specificity, radiation burden, artifacts, and limitations.',
        items: [
          {
            id: 'cbct',
            label: 'Cone-Beam CT (CBCT)',
            category: 'Ionizing Hard-Tissue 3D',
            mechanism: 'Cone-shaped X-ray beam rotates once around head reconstructing isotropic 3D voxels.',
            indications: ['Impacted teeth & incisor root resorption', 'Alveolar bone volume & cleft defects', 'Orthognathic virtual planning & syndromes'],
            limitations: ['Ionizing radiation (10–1100 µSv by FOV)', 'Streak artifacts from metal brackets/restorations'],
            metrics: [{ label: 'Small FOV', value: '10–67 µSv' }, { label: 'Large FOV', value: '30–1100 µSv' }],
          },
          {
            id: 'mri',
            label: 'Magnetic Resonance Imaging (MRI)',
            category: 'Non-Ionizing Soft-Tissue 3D',
            mechanism: 'Strong magnetic field aligns hydrogen nuclei to image water-rich soft tissues.',
            indications: ['TMJ articular disc open vs closed position', 'Ligaments & inflammatory joint changes', 'Research on functional appliance growth'],
            limitations: ['High cost and long scan times', 'Claustrophobia & magnetic susceptibility artifacts from steel brackets'],
            metrics: [{ label: 'Radiation', value: '0 µSv' }, { label: 'Primary Target', value: 'TMJ Disc & Soft Tissue' }],
          },
          {
            id: 'photogrammetry',
            label: 'Stereo Photogrammetry & Optical Laser',
            category: 'Surface 3D Capture',
            mechanism: 'Synchronized multi-camera triangulation or Class II optical laser stripe + CCD.',
            indications: ['Non-invasive longitudinal soft-tissue facial change', 'Digital study models via intraoral scanner (~1 min)'],
            limitations: ['Surface topography only — no underlying skeletal roots', 'Hair/eyelashes can scatter optical capture'],
            metrics: [{ label: 'Radiation', value: '0 µSv' }, { label: 'Intraoral Stitch', value: '~1 minute' }],
          },
        ],
      },
      {
        kind: 'quiz',
        id: 'l8-2d-quiz',
        title: '3D Imaging & Photography Check',
        subtitle: 'Verify clinical radiation choices and extra-oral photography rules.',
        questions: [
          {
            id: 'l8-q1',
            stem: 'Which imaging modality delivers zero ionizing radiation while best visualizing TMJ disc position in closed vs open mouth?',
            options: [
              { id: 'a', text: 'Large-FOV CBCT', isCorrect: false, rationale: 'Large-FOV CBCT delivers 30–1100 µSv and images hard bone rather than the fibrocartilaginous disc.' },
              { id: 'b', text: 'Magnetic Resonance Imaging (MRI)', isCorrect: true, rationale: 'MRI uses hydrogen-nucleus alignment with zero ionizing radiation and directly resolves the TMJ articular disc.' },
              { id: 'c', text: 'Medical CT Mandible', isCorrect: false, rationale: 'Medical CT mandible imparts 350–1200 µSv and poor disc contrast.' },
            ],
          },
          {
            id: 'l8-q2',
            stem: 'According to ABO (1993) orthodontic photography standards, what must be verified during extra-oral frontal and profile capture?',
            options: [
              { id: 'a', text: 'Natural Head Position with ears visible and eyewear removed', isCorrect: true, rationale: 'Exposing ears confirms Frankfort plane orientation and Natural Head Position without distortion from glasses.' },
              { id: 'b', text: 'Maximum wide smile in all four routine extra-oral views', isCorrect: false, rationale: 'Frontal and profile baseline views require relaxed lips; only frontal smiling and 3/4 views capture smile.' },
              { id: 'c', text: 'Tilting chin upward 15° to align occlusion', isCorrect: false, rationale: 'Artificial chin tilting invalidates facial vertical and anteroposterior diagnosis.' },
            ],
          },
          {
            id: 'l8-q3',
            stem: 'What is the effective radiation dose range for a Small-FOV CBCT in the UK HPA table?',
            options: [
              { id: 'a', text: '10–67 µSv', isCorrect: true, rationale: 'Small-FOV dentoalveolar CBCT ranges from 10 to 67 µSv, compared with 30–1100 µSv for large-FOV CBCT.' },
              { id: 'b', text: '350–1200 µSv', isCorrect: false, rationale: '350–1200 µSv corresponds to medical CT of the mandible.' },
              { id: 'c', text: '2–5.6 µSv', isCorrect: false, rationale: '2–5.6 µSv corresponds to a single lateral cephalogram.' },
            ],
          },
        ],
      },
    ],
    references: [
      'Prof. Dr. Dheaa Hussein Abd Awn — Year 5 Orthodontics Lecture 8: Photography and Three Dimensional Imaging (University of Baghdad).',
    ],
    clinicalReviewNote: 'Radiation ranges are educational HPA benchmarks reproduced from Lecture 8; local radiology guidelines govern clinical referrals.',
  },

  // =========================================================================
  // LECTURE 9: TREATMENT PLANNING
  // =========================================================================
  {
    id: 'lecture-9',
    number: 9,
    tabLabel: 'Lec 9 · Treatment Plan',
    title: 'Orthodontic Treatment Planning',
    pdfFile: 'ortho__9__961a28d4.pdf',
    pdfHeaderNote: 'Year 5 Lecture 1 (Module Lec 9)',
    instructor: 'Prof. Dr. Haider Fadhil Saloom',
    module: 'diagnostics',
    moduleLabel: 'Diagnostics & Planning',
    objectives: [
      'Formulate a structured Problem List separating pathological disease from developmental malocclusion.',
      'Apply the four pillars of orthodontic treatment: Aesthetics, Oral Health, Function, and Stability.',
      'Distinguish Preventive, Interceptive, and Corrective orthodontics with lower labial segment stability rules.',
    ],
    keyConcepts: [
      {
        id: 'l9-c1',
        title: 'Four Pillars & Lower Labial Segment Rule',
        summary:
          'Treatment rests on Aesthetics, Oral Health, Function, and Stability. The lower labial segment AP position is preserved due to high relapse unless 1 of 4 specific exceptions applies.',
        metrics: ['4 Pillars', 'Lower 1s Anchor Arch'],
      },
      {
        id: 'l9-c2',
        title: 'Skeletal Management Hierarchy',
        summary:
          'Anteroposterior discrepancies are most amenable to camouflage, vertical less so, and transverse skeletal discrepancies are least amenable to dental camouflage.',
        metrics: ['AP > Vertical > Transverse'],
      },
      {
        id: 'l9-c3',
        title: 'Informed Consent (≥16 yrs Competence)',
        summary:
          'Covers malocclusion severity, treatment options/non-treatment, commitment & duration, benefits vs risks (resorption/WSL/relapse), and retention expectations.',
        metrics: ['5 Consent Elements', 'Age ≥16 Standard'],
      },
    ],
    sandboxes3D: [
      {
        id: 'l9-3d-skeletal',
        title: '3D Skeletal Option Selector: Camouflage vs Growth vs Surgery',
        subtitle: 'Adjust ANB, MMPA vertical angle, and lower incisor inclination to inspect the stability envelope.',
        sceneKind: 'craniofacial-ceph',
        mode: 'treatment-planning',
        cameraPreset: { position: [0.4, 0.8, 7.6], target: [0.9, -0.2, 0] },
        controls: [
          { type: 'slider', id: 'anbDeg', label: 'Skeletal ANB Angle', min: -5, max: 9, step: 0.5, unit: '°', defaultValue: 3 },
          { type: 'slider', id: 'mmpaDeg', label: 'Vertical MMPA', min: 18, max: 40, step: 1, unit: '°', defaultValue: 27 },
          { type: 'slider', id: 'lowerIncAngle', label: 'Lower Incisor Angle', min: 78, max: 110, step: 1, unit: '°', defaultValue: 93 },
          {
            type: 'select',
            id: 'headgearMode',
            label: 'Growth / Anchorage Force',
            options: [
              { value: 'none', label: 'Camouflage / Neutral' },
              { value: 'cervical', label: 'Cervical Headgear' },
              { value: 'high-pull', label: 'High-Pull Headgear' },
              { value: 'protraction', label: 'Class III Protraction' },
            ],
            defaultValue: 'none',
          },
        ],
        presets: [
          { id: 'ideal', label: 'Class I Norm', values: { anbDeg: 3, mmpaDeg: 27, lowerIncAngle: 93, headgearMode: 'none' } },
          { id: 'cl2-growth', label: 'Class II Growth Mod', values: { anbDeg: 6.5, mmpaDeg: 25, lowerIncAngle: 95, headgearMode: 'cervical' } },
          { id: 'cl3-surg', label: 'Severe Class III', values: { anbDeg: -4.5, mmpaDeg: 32, lowerIncAngle: 80, headgearMode: 'none' } },
        ],
        clinicalNote:
          'Lower labial segment proclination is generally unstable except in: mild crowding, deep bite/Class II div 2, digit-sucking retroclination, or large overjet profile preservation.',
      },
      {
        id: 'l9-3d-buccal',
        title: '3D Single-Arch Extraction & Canine Class I Secret',
        subtitle: 'Visualize how upper premolar extraction finishes Class I canines while leaving Class II molars.',
        sceneKind: 'arch-occlusion',
        mode: 'planning-buccal',
        cameraPreset: { position: [5.4, 3.2, 5.2], target: [0, 0, 0] },
        controls: [
          {
            type: 'select',
            id: 'extraction',
            label: 'Extraction Strategy',
            options: [
              { value: 'none', label: 'Non-Extraction (Class I)' },
              { value: 'U4', label: 'Upper 1st PMs (Class II Molar Finish)' },
              { value: 'B4', label: 'All 4 First PMs (Class I Finish)' },
              { value: 'L4', label: 'Lower 1st PMs (Class III Molar Finish)' },
            ],
            defaultValue: 'U4',
          },
          { type: 'slider', id: 'overjetMm', label: 'Residual Overjet', min: 1, max: 8, step: 0.5, unit: 'mm', defaultValue: 2.5 },
          { type: 'toggle', id: 'tadsActive', label: 'Reinforce Anchorage (TADs)', defaultValue: false },
        ],
        presets: [
          { id: 'u4-cl2', label: 'Upper 4s (Cl II Molar)', values: { extraction: 'U4', overjetMm: 2.5, tadsActive: true } },
          { id: 'b4-cl1', label: '4×4s (Cl I Molar)', values: { extraction: 'B4', overjetMm: 2.5, tadsActive: false } },
        ],
        clinicalNote:
          'The secret of arch coordination is establishing a Class I canine relationship; single-arch upper extraction yields a Class II molar finish while lower-only yields Class III molars.',
      },
    ],
    sandboxes2D: [
      {
        kind: 'diagram',
        id: 'l9-2d-pillars',
        title: 'Proffit Problem-Priority & 6-Section Diagnostic Map',
        subtitle: 'Explore the 6-part developmental problem list and Proffit prioritization hierarchy.',
        diagramType: 'treatment-pillars',
        modes: [
          {
            id: 'problem-list',
            label: '6 Problem Domains',
            visualPreset: 'normal',
            summary: 'Pathological issues (caries/perio) are treated BEFORE orthodontic appliances. Developmental problems follow 6 domains: patient concerns, aesthetics, alignment, transverse, AP, vertical.',
            metrics: [{ label: 'First Step', value: 'Pathology Control' }, { label: 'Goal', value: 'Class I Canines' }],
          },
          {
            id: 'lower-incisor-exceptions',
            label: '4 Lower Incisor Exceptions',
            visualPreset: 'alt',
            summary: 'Although lower incisor AP position must normally be maintained, 4 documented exceptions permit planned proclination or 2 scenarios permit retroclination.',
            metrics: [{ label: 'Procline Excep.', value: '4 Conditions' }, { label: 'Retrocline', value: 'Cl III / Bimax' }],
          },
        ],
        hotspots: [
          { id: 'h1', label: 'Pathology', x: 25, y: 30, title: 'Pathological Problems First', detail: 'Active caries, periodontal disease, and mucosal pathology must be controlled prior to appliance bonding.', metric: 'Priority 1' },
          { id: 'h2', label: 'Lower 1s', x: 50, y: 70, title: 'Lower Labial Segment Anchor', detail: 'Proclining lower incisors risks relapse unless mild crowding, deep bite/II-2, digit habit retroclination, or large OJ profile preservation applies.', metric: 'Stability Key' },
          { id: 'h3', label: 'Consent', x: 75, y: 35, title: 'Informed Consent Competence', detail: 'Patients ≥16 yrs (or competent minors with parental involvement) must understand options, commitment, risks, and lifelong retention.', metric: 'Age ≥16' },
        ],
      },
      {
        kind: 'sequence',
        id: 'l9-2d-phases',
        title: 'Preventive vs Interceptive vs Corrective Orthodontics',
        subtitle: 'Step through measures in each clinical phase from Lecture 9.',
        tracks: [
          {
            id: 'preventive',
            label: 'Preventive (11 Measures)',
            steps: [
              { id: 'p1', stepLabel: 'Measure 1–3', title: 'Education, Physiologic Nipple & Oral Health', description: 'Counsel expectant parents on breast/physiologic nipple feeding, control caries, and maintain deciduous arch integrity.', timing: 'Infancy–Early Childhood', clinicalPearl: 'Restoring interproximal caries on deciduous molars prevents space loss.' },
              { id: 'p2', stepLabel: 'Measure 4–6', title: 'Shedding Check & Locked First Permanent Molar', description: 'Follow shedding timetable and perform proximal stripping of 2nd primary molar when 1st permanent molar is locked under distal bulge.', timing: 'Age 6–7 yrs', clinicalPearl: 'Watch for ectopic eruption of permanent first molars.' },
              { id: 'p3', stepLabel: 'Measure 7–11', title: 'Prematurities, Frenum & Space Maintainers', description: 'Eliminate occlusal prematurities causing pseudo-Class III mandibular shift, manage abnormal frena, and place space maintainers upon premature primary molar loss.', timing: 'Primary / Early Mixed', clinicalPearl: 'Simple premature contact grinding prevents functional shift becoming skeletal.' },
            ],
          },
          {
            id: 'interceptive',
            label: 'Interceptive (8 Measures)',
            steps: [
              { id: 'i1', stepLabel: 'Measure 1–3', title: 'Serial Extraction, Crossbite & Habits', description: 'Initiate serial extraction in severe Class I crowding, intercept developing anterior/posterior crossbites, and break digit habits with appliances.', timing: 'Early Mixed Dentition', clinicalPearl: 'Interception reduces severity of complex corrective mechanics later.' },
              { id: 'i2', stepLabel: 'Measure 4–6', title: 'Stripping, Space Regaining & Muscle Exercises', description: 'Proximal stripping, uprighting tipped first molars to regain space, and lip/tongue exercises.', timing: 'Mixed Dentition', clinicalPearl: 'Space regaining recovers lost leeway/molar perimeter.' },
              { id: 'i3', stepLabel: 'Measure 7–8', title: 'Supernumerary & Surgical Barrier Excision', description: 'Remove supernumeraries or fibrous tissue barrier blocking incisor eruption and place cement surgical dressing for ~2 weeks to maintain path.', timing: 'Age 7–9 yrs', clinicalPearl: 'Maintain surgical window open with 2-week periodontal pack dressing.' },
            ],
          },
        ],
      },
      {
        kind: 'calculator',
        id: 'l9-2d-calc',
        title: 'Arch Space Discrepancy & Phase Triage Calculator',
        subtitle: 'Classify crowding severity to align Preventive, Interceptive, or Corrective pathways.',
        calculatorType: 'extraction-threshold',
        description: 'Maps discrepancy ranges to Lecture 9 & 14 management tiers.',
      },
      {
        kind: 'quiz',
        id: 'l9-2d-quiz',
        title: 'Treatment Planning Knowledge Check',
        subtitle: 'Test Problem List prioritization, skeletal hierarchy, and consent rules.',
        questions: [
          {
            id: 'l9-q1',
            stem: 'Which skeletal discrepancy dimension is MOST amenable to orthodontic dental camouflage?',
            options: [
              { id: 'a', text: 'Anteroposterior (AP)', isCorrect: true, rationale: 'Lecture 9 ranks camouflage feasibility as: AP > Vertical > Transverse.' },
              { id: 'b', text: 'Transverse', isCorrect: false, rationale: 'Transverse skeletal discrepancies are the least amenable to dental camouflage alone.' },
              { id: 'c', text: 'Vertical skeletal excess', isCorrect: false, rationale: 'Vertical skeletal discrepancies are more restricted than AP discrepancies.' },
            ],
          },
          {
            id: 'l9-q2',
            stem: 'If extractions are performed only in the UPPER arch of a Class II patient to retract canines into Class I, what is the planned molar occlusion?',
            options: [
              { id: 'a', text: 'Class II molar relationship', isCorrect: true, rationale: 'Upper-only premolar extractions finish with Class I canines and Class II molars.' },
              { id: 'b', text: 'Class I molar relationship', isCorrect: false, rationale: 'Class I molars would require extractions in both arches or upper molar distalization.' },
              { id: 'c', text: 'Class III molar relationship', isCorrect: false, rationale: 'Class III molars occur when extractions are carried out in the lower arch only.' },
            ],
          },
          {
            id: 'l9-q3',
            stem: 'After excising a dense soft-tissue/bony barrier blocking an unerupted tooth, how long is the surgical cement dressing retained?',
            options: [
              { id: 'a', text: 'Approximately 2 weeks', isCorrect: true, rationale: 'Lecture 9 specifies placing a cement dressing for ~2 weeks so soft tissue does not heal back over the crown.' },
              { id: 'b', text: '24 hours only', isCorrect: false, rationale: '24 hours is insufficient to preserve the mucosal eruption window.' },
              { id: 'c', text: '6 months', isCorrect: false, rationale: 'Surgical cement packs are not retained for 6 months.' },
            ],
          },
        ],
      },
    ],
    references: [
      'Prof. Dr. Haider Fadhil Saloom — Orthodontics Treatment Planning (Year 5 Lecture 1 / Curriculum Lecture 9).',
    ],
    clinicalReviewNote: 'Clinical decisions depend on complete patient examination, radiographs, and specialist supervision.',
  },

  // =========================================================================
  // LECTURE 10: MEDICALLY COMPROMISED PATIENTS
  // =========================================================================
  {
    id: 'lecture-10',
    number: 10,
    tabLabel: 'Lec 10 · Medically Compromised',
    title: 'Orthodontic Treatment for Medically Compromised Patients',
    pdfFile: 'ortho__10__d9dd0dd0.pdf',
    pdfHeaderNote: 'Year 5 Lecture 2 (Module Lec 10)',
    instructor: 'Prof. Dr. Haider Fadhil Saloom',
    module: 'diagnostics',
    moduleLabel: 'Diagnostics & Planning',
    objectives: [
      'Identify orthodontic procedures requiring Infective Endocarditis prophylaxis per AHA recommendations.',
      'Adapt appliance design, force magnitude, and scheduling for bleeding, metabolic, bone, and neurological disorders.',
      'Recognize craniofacial manifestations and root resorption risks in JIA, Thalassemia, Hypothyroidism, and Rickets.',
    ],
    keyConcepts: [
      {
        id: 'l10-c1',
        title: 'Endocarditis & Bleeding Safeguards',
        summary:
          'AHA requires prophylaxis for bands, separators, TADs, IPR, and impressions in high-risk IE, NOT routine bracket adjustments. Hemophilia prefers fixed self-ligating appliances and avoids aspirin/NSAIDs.',
        metrics: ['INR < 3.5 (1–2 Ext)', 'No Aspirin/NSAIDs'],
      },
      {
        id: 'l10-c2',
        title: 'Bone & Endocrine Modifications',
        summary:
          'JIA causes TMJ condylar resorption (45%, steep MPA, open bite, antegonial notching) — avoid heavy Class II elastics. High-dose IV bisphosphonates contraindicate ortho; hypothyroidism and rickets increase root resorption risk.',
        metrics: ['JIA TMJ ~45%', 'Light Forces Key'],
      },
      {
        id: 'l10-c3',
        title: 'Epilepsy, Asthma, Diabetes & Renal Care',
        summary:
          'Epilepsy hyperplasia warrants low-profile brackets (avoid chains/coils/elastics); Diabetes requires morning meals + light forces; CRF is treated the day after dialysis once heparin clears.',
        metrics: ['HBV 7d Surface Survival', 'Post-Dialysis Window'],
      },
    ],
    sandboxes3D: [
      {
        id: 'l10-3d-jia',
        title: '3D JIA Condylar Resorption & Vertical Pattern Simulator',
        subtitle: 'Inspect TMJ condylar erosion (<16 yr, 45% TMJ) producing retrognathia, steep MPA, and anterior open bite.',
        sceneKind: 'craniofacial-ceph',
        mode: 'med-jia',
        cameraPreset: { position: [0.4, 0.7, 7.5], target: [0.8, -0.2, 0] },
        controls: [
          { type: 'slider', id: 'mmpaDeg', label: 'Steepness of Mandibular Plane', min: 25, max: 42, step: 1, unit: '°', defaultValue: 37 },
          { type: 'slider', id: 'anbDeg', label: 'Secondary Retrognathia (ANB)', min: 2, max: 9, step: 0.5, unit: '°', defaultValue: 7 },
          {
            type: 'select',
            id: 'headgearMode',
            label: 'Force Protocol',
            options: [
              { value: 'high-pull', label: 'Safe Distraction / Vertical Control' },
              { value: 'none', label: 'Observation Only' },
            ],
            defaultValue: 'high-pull',
          },
        ],
        presets: [
          { id: 'jia-severe', label: 'JIA Condylar Resorption', values: { mmpaDeg: 39, anbDeg: 8, headgearMode: 'high-pull' } },
          { id: 'normal-ref', label: 'Healthy TMJ Reference', values: { mmpaDeg: 27, anbDeg: 3, headgearMode: 'none' } },
        ],
        clinicalNote:
          'In JIA (<16 yrs, female > male), NEVER use heavy Class II intermaxillary elastics that overload the fragile resorbing condyle; consider distraction or post-growth orthognathic surgery.',
      },
      {
        id: 'l10-3d-resorption',
        title: '3D Appliance Design & Root Resorption Risk Model',
        subtitle: 'Compare low-profile hygiene-friendly bonding vs heavy forces in hypothyroidism, rickets, and epilepsy.',
        sceneKind: 'bracket-indices',
        mode: 'med-apical',
        cameraPreset: { position: [2.4, 0.8, 3.8], target: [0, 0.2, 0] },
        controls: [
          { type: 'slider', id: 'malmgrenGrade', label: 'Root Resorption Risk (Rickets/Hypo-T4)', min: 0, max: 4, step: 1, unit: 'gr', defaultValue: 2 },
          { type: 'slider', id: 'wslScore', label: 'Steroid/Xerostomia Enamel Rim', min: 0, max: 3, step: 1, unit: 'gr', defaultValue: 1 },
          { type: 'toggle', id: 'debonded', label: 'Inspect Bond Surface', defaultValue: false },
        ],
        presets: [
          { id: 'hypothyroid', label: 'Hypothyroid/Rickets Risk', values: { malmgrenGrade: 3, wslScore: 1, debonded: false } },
          { id: 'asthma-steroid', label: 'Inhaled Steroid Care', values: { malmgrenGrade: 0, wslScore: 2, debonded: false } },
        ],
        clinicalNote:
          'Hypothyroidism and Vitamin-D resistant rickets carry high internal/apical root resorption risks; use minimal orthodontic forces and regular periapical radiographs.',
      },
    ],
    sandboxes2D: [
      {
        kind: 'decision',
        id: 'l10-2d-triage',
        title: 'Medical Condition & Orthodontic Procedure Triage Engine',
        subtitle: 'Select the patient systemic condition to inspect contraindications, timing, and appliance adaptations.',
        groups: [
          {
            id: 'condition',
            label: 'Systemic / Medical Condition',
            choices: [
              { id: 'ie', label: 'High-Risk IE / Prosthetic Joint' },
              { id: 'thalassemia', label: 'β-Thalassemia Major' },
              { id: 'hemophilia', label: 'Hemophilia / Anticoagulant' },
              { id: 'epilepsy', label: 'Epilepsy (Gingival Hyperplasia)' },
              { id: 'renal', label: 'Chronic Renal Failure (Dialysis)' },
              { id: 'osteoporosis', label: 'IV vs Oral Bisphosphonates' },
              { id: 'leukemia', label: 'Leukemia / Post-BMT' },
            ],
          },
        ],
        rules: [
          {
            match: { condition: 'ie' },
            headline: 'AHA Prophylaxis Only for Bleeding Procedures',
            protocol: 'Give single prophylactic antibiotic dose 30 min–2h BEFORE bands, separators, TADs, IPR, or impressions. Routine adjustments and direct bonding require NO prophylaxis. Avoid fixed acrylic Nance/RME.',
            cautions: ['Never cement bands without prophylaxis coverage', 'Monitor oral hygiene closely to prevent gingival bleeding'],
            badge: 'AHA Protocol',
          },
          {
            match: { condition: 'thalassemia' },
            headline: 'Lighter Forces, Short Intervals & Extraction Prophylaxis',
            protocol: 'Thin cortical plates and maxillary hyperplasia ("chipmunk face") respond to lighter forces with shorter activation intervals. For extractions: penicillin IV 2000 mg or erythromycin 1000 mg 30 min–2h pre-op then 500 mg q6h × 8 doses (verify with physician).',
            cautions: ['Correct increased overjet & spacing gently', 'Check splenic/cardiac status prior to intervention'],
            badge: 'Hematologic',
          },
          {
            match: { condition: 'hemophilia' },
            headline: 'Fixed Self-Ligating Brackets & INR Control',
            protocol: 'Consult hematologist (screen HBV/HIV). Fixed self-ligating brackets are preferred over removable plates. Maintain INR < 3.5 for 1–2 extractions. Avoid aspirin, NSAIDs, and drugs interacting with Warfarin.',
            cautions: ['Prevent wire-end mucosal lacerations', 'Avoid IM nerve blocks without factor replacement'],
            badge: 'Coagulation',
          },
          {
            match: { condition: 'epilepsy' },
            headline: 'Low-Profile Brackets & Avoid Auxiliaries',
            protocol: 'Drug-induced gingival hyperplasia demands small low-profile brackets. AVOID open coil springs, power chains, elastics, molar bands, and bonded retainers. Use high-impact acrylic if removable; relieve Essix retainers around gingiva.',
            cautions: ['Never use fragile appliances prone to fracture during seizures'],
            badge: 'Neurological',
          },
          {
            match: { condition: 'renal' },
            headline: 'Treat Day After Dialysis & Reduce Forces',
            protocol: 'Schedule procedures on non-dialysis day (day after dialysis once heparin clears). Reduce force due to secondary hyperparathyroidism bone fragility. Double corticosteroids on day of oral surgery; gingivectomy if hyperplasia present.',
            cautions: ['Manage ammonia breath, xerostomia, and calculus accumulation'],
            badge: 'Renal Care',
          },
          {
            match: { condition: 'osteoporosis' },
            headline: 'Contraindicated with High-Dose IV Bisphosphonates',
            protocol: 'High-dose IV bisphosphonates contraindicate orthodontic tooth movement (MRONJ & arrested bone turnover). Low-dose oral bisphosphonates: monitor closely, discontinue if teeth fail to move, and avoid extractions/TADs.',
            cautions: ['Estrogen therapy slows orthodontic movement'],
            badge: 'Bone Metabolism',
          },
          {
            match: { condition: 'leukemia' },
            headline: 'Defer Until Post-Chemo + ≥2 Years Event-Free BMT Survival',
            protocol: 'Postpone active orthodontics until chemotherapy completes and ≥2 years event-free survival after Bone Marrow Transplant. Use simple light mechanics, maxilla-only compromise if needed, and clear aligners or ceramic/nickel-free brackets for MRI compatibility.',
            cautions: ['Prevent mucositis & opportunistic oral infections'],
            badge: 'Oncology',
          },
        ],
        fallbackOutcome: {
          headline: 'Consult Physician & Minimize Tissue Trauma',
          protocol: 'Coordinate medical clearance before initiating mechanics.',
          cautions: [],
          badge: 'Medical Review',
        },
      },
      {
        kind: 'calculator',
        id: 'l10-2d-prophylaxis',
        title: 'Infective Endocarditis Prophylaxis Checker',
        subtitle: 'Evaluate AHA prophylaxis triggers across routine vs invasive orthodontic appointments.',
        calculatorType: 'medical-prophylaxis-calc',
        description: 'Follows AHA guidance cited in Lecture 10.',
      },
      {
        kind: 'compare',
        id: 'l10-2d-endocrine',
        title: 'Endocrine & Metabolic Contrasts: Thyroid vs Diabetes vs Asthma',
        subtitle: 'Compare scheduling, oral manifestations, and force modifications.',
        items: [
          {
            id: 'thyroid',
            label: 'Hyperthyroidism vs Hypothyroidism',
            category: 'Endocrine',
            mechanism: 'Thyroid hormones directly regulate osteoclastic bone remodeling and tooth eruption.',
            indications: ['Hyperthyroid: increased bone turnover & faster movement (needs cautious monitoring)', 'Hypothyroid: delayed eruption, macroglossia, open bite'],
            limitations: ['Hypothyroidism carries HIGH root resorption risk', 'Avoid aspirin and NSAIDs where contraindicated'],
            metrics: [{ label: 'Hyper Rate', value: 'Accelerated' }, { label: 'Hypo Risk', value: 'Root Resorption' }],
          },
          {
            id: 'diabetes',
            label: 'Controlled Diabetes Mellitus',
            category: 'Metabolic',
            mechanism: 'Microangiopathy alters gingival healing and periodontal resistance to plaque.',
            indications: ['Schedule morning appointments after normal breakfast & insulin', 'Use light forces and co-manage periodontal health'],
            limitations: ['Keep glucose source on hand for hypoglycemia', 'Uncontrolled diabetes contraindicates active orthodontics'],
            metrics: [{ label: 'Appt Window', value: 'Morning Post-Meal' }, { label: 'Forces', value: 'Light' }],
          },
          {
            id: 'asthma',
            label: 'Asthma & Inhaled Corticosteroids',
            category: 'Respiratory',
            mechanism: 'Inhaled steroids predispose to oral candidiasis, xerostomia, and gingivitis.',
            indications: ['Schedule late morning or afternoon appointments', 'Keep rescue inhaler nearby; apply low orthodontic forces'],
            limitations: ['Advise water rinsing immediately after inhaler puffs', 'Minimize stress that may precipitate bronchospasm'],
            metrics: [{ label: 'Appt Window', value: 'Late Morning+' }, { label: 'Oral Risk', value: 'Candidiasis' }],
          },
        ],
      },
      {
        kind: 'quiz',
        id: 'l10-2d-quiz',
        title: 'Medically Compromised Patients Quiz',
        subtitle: 'Verify clinical protocols across systemic conditions.',
        questions: [
          {
            id: 'l10-q1',
            stem: 'In a patient with high-risk cardiac history, which orthodontic procedure DOES require antibiotic prophylaxis?',
            options: [
              { id: 'a', text: 'Routine elastomeric tie and archwire adjustment', isCorrect: false, rationale: 'Routine adjustments and bracket bonding without bleeding do not require AHA prophylaxis.' },
              { id: 'b', text: 'Placement of molar bands, separators, or TAD miniscrews', isCorrect: true, rationale: 'Bands, separators, IPR, TADs, and impressions can disrupt mucosa/gingiva and require single-dose prophylaxis 30 min–2h prior.' },
              { id: 'c', text: 'Direct bracket bonding on clean dry enamel', isCorrect: false, rationale: 'Direct bonding does not require prophylaxis.' },
            ],
          },
          {
            id: 'l10-q2',
            stem: 'On which day should dental/orthodontic care be scheduled for a Chronic Renal Failure patient undergoing hemodialysis?',
            options: [
              { id: 'a', text: 'The day AFTER dialysis (non-dialysis day)', isCorrect: true, rationale: 'Treating on the day after dialysis ensures systemic heparin from the dialysis session has cleared.' },
              { id: 'b', text: 'Immediately 1 hour before dialysis', isCorrect: false, rationale: 'Pre-dialysis patients may be fluid-overloaded/uremic, and intra-dialysis heparin elevates bleeding.' },
              { id: 'c', text: 'Simultaneously during dialysis', isCorrect: false, rationale: 'Heparinization prevents safe bleeding control during dialysis.' },
            ],
          },
          {
            id: 'l10-q3',
            stem: 'Which appliance feature must be AVOIDED in a patient with epilepsy and phenytoin/drug-induced gingival hyperplasia?',
            options: [
              { id: 'a', text: 'Open coil springs, power chains, molar bands, and bonded retainers', isCorrect: true, rationale: 'Lecture 10 specifies small low-profile brackets while avoiding coil springs, power chains, elastics, bands, and bonded retainers that trap plaque and worsen overgrowth.' },
              { id: 'b', text: 'Low-profile brackets with careful hygiene reinforcement', isCorrect: false, rationale: 'Low-profile brackets are recommended when fixed appliances are used.' },
              { id: 'c', text: 'Relieved Essix retainer away from hyperplastic papillae', isCorrect: false, rationale: 'Relieved Essix retainers are advised for retention.' },
            ],
          },
        ],
      },
    ],
    references: [
      'Prof. Dr. Haider Fadhil Saloom — Orthodontic Treatment for Medically Compromised Patients (Year 5 Lecture 2 / Curriculum Lecture 10).',
    ],
    clinicalReviewNote: 'Medical doses and prophylaxis regimens cited in Lecture 10 must always be verified with the patient’s physician, cardiologist, or hematologist before treatment.',
  },

  // =========================================================================
  // LECTURE 11: ORTHODONTIC INDICES
  // =========================================================================
  {
    id: 'lecture-11',
    number: 11,
    tabLabel: 'Lec 11 · Indices',
    title: 'Orthodontic Indices (IOTN, PAR, ICON & Treatment Effects)',
    pdfFile: 'ortho__11__9d877041.pdf',
    pdfHeaderNote: 'Year 5 Lecture 11',
    instructor: 'Prof. Dr. Yassir Abdulkadhim Yassir',
    module: 'diagnostics',
    moduleLabel: 'Diagnostics & Planning',
    objectives: [
      'Classify orthodontic indices into Diagnostic, Complexity, Need (IOTN), Outcome (PAR/CR-EVAL), Multi-purpose (ICON), and Treatment-Effect indices.',
      'Apply the hierarchical MOCDO scale in IOTN Dental Health Component and weighted scoring in PAR and ICON.',
      'Score Malmgren Root Resorption (0–4), Artun & Bergland ARI (0–3), and Gorelick White Spot Lesions (0–3).',
    ],
    keyConcepts: [
      {
        id: 'l11-c1',
        title: 'Four Requirements of an Ideal Index',
        summary:
          'An orthodontic index must demonstrate Validity (measures what it intends), Reliability (reproducible intra/inter-examiner), Patient/Professional Acceptability, and Simplicity/Low Cost.',
        metrics: ['Validity · Reliability', 'Acceptability · Simplicity'],
      },
      {
        id: 'l11-c2',
        title: 'IOTN (DHC & AC) and PAR Outcome Weightings',
        summary:
          'IOTN grades need 1–5 (DHC MOCDO hierarchy: Missing, Overjet, Crossbite, Displacement, Overbite) plus AC 1–10. PAR weights Overjet ×6, Centerlines ×4, Overbite ×2, Crowding ×1, Buccal ×1.',
        metrics: ['PAR >70% High Std', '≥22 pts Greatly Imp.'],
      },
      {
        id: 'l11-c3',
        title: 'Iatrogenic & Debonding Indices',
        summary:
          'Malmgren grades root resorption 0–4; Artun & Bergland ARI grades adhesive remaining on enamel 0–3; Gorelick grades WSL 0–3.',
        metrics: ['Malmgren 0–4', 'ARI 0–3 · Gorelick 0–3'],
      },
    ],
    sandboxes3D: [
      {
        id: 'l11-3d-littles',
        title: "3D Lower Anterior Cast: Little's Irregularity & PAR Inspector",
        subtitle: 'Manipulate contact displacements, overjet, and centerline mismatch on a 3D study cast.',
        sceneKind: 'bracket-indices',
        mode: 'littles-par-cast',
        cameraPreset: { position: [0, 3.8, 3.6], target: [0, 0, -0.2] },
        controls: [
          { type: 'slider', id: 'littlesSumMm', label: "Little's 5-Contact Sum", min: 0, max: 14, step: 0.5, unit: 'mm', defaultValue: 6.5 },
          { type: 'slider', id: 'overjetMm', label: 'Overjet Severity', min: 1, max: 10, step: 0.5, unit: 'mm', defaultValue: 5.5 },
          { type: 'slider', id: 'centerlineMm', label: 'Centerline Deviation', min: 0, max: 4, step: 0.5, unit: 'mm', defaultValue: 1.5 },
        ],
        presets: [
          { id: 'ideal-post', label: 'Post-Tx Ideal Cast', values: { littlesSumMm: 0.5, overjetMm: 2.5, centerlineMm: 0 } },
          { id: 'severe-pre', label: 'Severe Pre-Tx Cast', values: { littlesSumMm: 11.5, overjetMm: 8.0, centerlineMm: 2.5 } },
        ],
        clinicalNote:
          "Little's Irregularity Index sums the 5 horizontal contact displacements of mandibular incisors/canines; PAR heavily weights Overjet (×6) and Centerline (×4).",
      },
      {
        id: 'l11-3d-effects',
        title: '3D Malmgren Resorption, Gorelick WSL & ARI Debonding Tooth',
        subtitle: 'Toggle bracket debonding and inspect root resorption grades 0–4, WSL 0–3, and ARI 0–3.',
        sceneKind: 'bracket-indices',
        mode: 'treatment-indices',
        cameraPreset: { position: [2.2, 0.8, 3.8], target: [0, 0.2, 0] },
        controls: [
          { type: 'slider', id: 'malmgrenGrade', label: 'Malmgren Root Resorption', min: 0, max: 4, step: 1, unit: 'gr', defaultValue: 1 },
          { type: 'slider', id: 'wslScore', label: 'Gorelick White Spot Lesion', min: 0, max: 3, step: 1, unit: 'gr', defaultValue: 1 },
          { type: 'slider', id: 'ariScore', label: 'Adhesive Remnant (ARI)', min: 0, max: 3, step: 1, unit: 'gr', defaultValue: 2 },
          { type: 'toggle', id: 'debonded', label: 'Debond Bracket', defaultValue: true },
        ],
        presets: [
          { id: 'clean-finish', label: 'Ideal Debond', values: { malmgrenGrade: 0, wslScore: 0, ariScore: 2, debonded: true } },
          { id: 'severe-iatrogenic', label: 'Severe Resorption + WSL', values: { malmgrenGrade: 4, wslScore: 3, ariScore: 0, debonded: true } },
        ],
        clinicalNote:
          'Malmgren Grade 4 represents >1/3 root length loss; ARI 0 means 0% adhesive left on enamel (bond failure at enamel-adhesive interface); Gorelick 3 represents frank cavitation.',
      },
    ],
    sandboxes2D: [
      {
        kind: 'calculator',
        id: 'l11-2d-par',
        title: 'PAR Weighted Outcome Scorer (Pre vs Post)',
        subtitle: 'Compute weighted PAR score and percentage improvement category.',
        calculatorType: 'par-score',
        description: 'Weights strictly from Lecture 11: Anterior ×1, Buccal ×1, Overjet ×6, Overbite ×2, Centerline ×4.',
      },
      {
        kind: 'calculator',
        id: 'l11-2d-icon',
        title: 'ICON Multi-Purpose Weighted Scorer',
        subtitle: 'Calculate Index of Complexity, Outcome, and Need score (Cutoff >43).',
        calculatorType: 'icon-score',
        description: 'Weights strictly from Lecture 11: AC×7, Crossbite×5, Upper Crowding×5, Buccal AP×3, Vertical×4.',
      },
      {
        kind: 'diagram',
        id: 'l11-2d-mocdo',
        title: 'IOTN DHC Hierarchical Scale (MOCDO) & Treatment Effects',
        subtitle: 'Switch between MOCDO grading hierarchy and Grade 0–4 apical/enamel indices.',
        diagramType: 'root-resorption-wsl',
        modes: [
          {
            id: 'mocdo',
            label: 'IOTN DHC (MOCDO Order)',
            visualPreset: 'normal',
            summary: 'Only the single worst occlusal trait is recorded using hierarchy: Missing (hypodontia/impaction) > Overjet > Crossbite > Displacement > Overbite.',
            metrics: [{ label: 'Grade 1–2', value: 'None / Little Need' }, { label: 'Grade 4–5', value: 'Great / Very Great Need' }],
          },
          {
            id: 'cr-eval',
            label: 'ABO CR-EVAL 8 Criteria',
            visualPreset: 'alt',
            summary: 'Scores alignment, marginal ridges, buccolingual inclination, occlusal contacts, occlusal relationship, overjet, interproximal contacts, and root angulation (0/1/2).',
            metrics: [{ label: '< 20 pts', value: 'Satisfactory Finish' }, { label: '> 30 pts', value: 'Unacceptable' }],
          },
        ],
        hotspots: [
          { id: 'i1', label: 'MOCDO M', x: 24, y: 30, title: 'M — Missing / Impacted', detail: '5i impeded eruption, 5h extensive hypodontia (>1 tooth/quadrant), 5s submerged deciduous.', metric: 'Grade 5' },
          { id: 'i2', label: 'MOCDO O', x: 52, y: 28, title: 'O — Overjet', detail: '5a overjet >9 mm; 5m reverse overjet >3.5 mm with masticatory/speech difficulty.', metric: 'Grade 5' },
          { id: 'i3', label: 'IOTN AC', x: 74, y: 68, title: 'IOTN Aesthetic Component (1–10)', detail: '1–2: No need; 3–4: Slight; 5–7: Moderate/Borderline; 8–10: Definite need.', metric: 'AC 1–10' },
        ],
      },
      {
        kind: 'quiz',
        id: 'l11-2d-quiz',
        title: 'Orthodontic Indices Knowledge Check',
        subtitle: 'Test weights, thresholds, and grading criteria.',
        questions: [
          {
            id: 'l11-q1',
            stem: 'Which component carries the HIGHEST weighting in the PAR Index?',
            options: [
              { id: 'a', text: 'Overjet (×6)', isCorrect: true, rationale: 'PAR weights Overjet ×6, Centerlines ×4, Overbite ×2, Anterior ×1, Buccal ×1.' },
              { id: 'b', text: 'Centerlines (×4)', isCorrect: false, rationale: 'Centerlines are weighted ×4, second to Overjet.' },
              { id: 'c', text: 'Anterior crowding (×1)', isCorrect: false, rationale: 'Anterior contact displacements are weighted ×1.' },
            ],
          },
          {
            id: 'l11-q2',
            stem: 'Under the Artun & Bergland Adhesive Remnant Index (ARI), what does Score 3 represent?',
            options: [
              { id: 'a', text: 'All (100%) adhesive left on the tooth surface with distinct mesh impression', isCorrect: true, rationale: 'ARI 0 = 0%, ARI 1 = <50%, ARI 2 = >50%, ARI 3 = 100% adhesive left on enamel.' },
              { id: 'b', text: 'No adhesive left on the tooth', isCorrect: false, rationale: '0% remaining is ARI Score 0.' },
              { id: 'c', text: 'Less than 50% adhesive remaining', isCorrect: false, rationale: '<50% remaining is ARI Score 1.' },
            ],
          },
          {
            id: 'l11-q3',
            stem: 'In the ICON index, what score threshold indicates definite orthodontic treatment need?',
            options: [
              { id: 'a', text: 'ICON score > 43', isCorrect: true, rationale: 'An ICON score >43 indicates need for treatment; post-tx <31 is acceptable.' },
              { id: 'b', text: 'ICON score > 20', isCorrect: false, rationale: '20 is the ABO CR-EVAL satisfactory cutoff, not ICON.' },
              { id: 'c', text: 'ICON score > 77', isCorrect: false, rationale: '>77 is ICON Very Difficult complexity tier.' },
            ],
          },
        ],
      },
    ],
    references: [
      'Prof. Dr. Yassir Abdulkadhim Yassir — Orthodontic Indices (Year 5 Lecture 11, University of Baghdad).',
    ],
    clinicalReviewNote: 'Index classifications support audit, triage, and epidemiological scoring and never replace individualized clinical diagnosis.',
  },

  // =========================================================================
  // LECTURE 12: SPACE ANALYSIS
  // =========================================================================
  {
    id: 'lecture-12',
    number: 12,
    tabLabel: 'Lec 12 · Space Analysis',
    title: 'Space Analysis (Mixed & Permanent Dentition)',
    pdfFile: 'ortho__12__254f0995.pdf',
    pdfHeaderNote: 'Year 5 Lecture 12',
    instructor: 'Prof. Dr. Yassir Abdulkadhim Yassir',
    module: 'planning-space',
    moduleLabel: 'Space & Extractions',
    objectives: [
      'Quantify the 7 components modifying arch space (crowding, incisor AP 2:1, Curve of Spee, expansion 0.6×, torque, growth, reshaping).',
      'Apply Moyers 75%, Tanaka–Johnston, and Radiographic Enlargement formulas in mixed dentition.',
      'Calculate Carey’s discrepancy and Bolton Overall (91.3%) and Anterior (77.2%) tooth-size ratios.',
    ],
    keyConcepts: [
      {
        id: 'l12-c1',
        title: 'Incisor AP, Spee & Expansion Space Rules',
        summary:
          'Every 1 mm upper incisor retraction needs 2 mm space (proclination gains 2 mm). Leveling Curve of Spee needs 1 mm (≤3mm), 1.5 mm (4mm), or 2 mm (≥5mm). 1 mm upper intermolar expansion creates 0.6 mm space.',
        metrics: ['AP = 2:1', 'Expansion = 0.6×'],
      },
      {
        id: 'l12-c2',
        title: 'Tanaka–Johnston & Radiographic Formula',
        summary:
          'Tanaka–Johnston predicts unilateral C+P1+P2 width as (Lower 4 Incisors / 2) + 10.5 mm (lower) or + 11.0 mm (upper). Enlargement formula: U_true / U_radio = D_true / D_radio.',
        metrics: ['+10.5 Mand / +11.0 Max', 'No Tables Needed'],
      },
      {
        id: 'l12-c3',
        title: "Carey's & Bolton's Permanent Analyses",
        summary:
          'Carey discrepancy: 0–2.5 mm IPR, 2.5–5 mm 2nd PM extraction, >5 mm 1st PM extraction. Bolton norms: Overall 91.3%, Anterior 77.2% (< norm = maxillary excess, > norm = mandibular excess).',
        metrics: ['Bolton Overall 91.3%', 'Anterior 77.2%'],
      },
    ],
    sandboxes3D: [
      {
        id: 'l12-3d-spee',
        title: '3D Incisor AP, Torque & Curve of Spee Space Modeler',
        subtitle: 'Observe how leveling Curve of Spee, upper incisor torque (10° = 2mm), and AP movement change arch space.',
        sceneKind: 'craniofacial-ceph',
        mode: 'space-spee',
        cameraPreset: { position: [0.5, 0.5, 7.2], target: [1.0, -0.3, 0] },
        controls: [
          { type: 'slider', id: 'curveOfSpeeMm', label: 'Curve of Spee Depth', min: 1, max: 6, step: 0.5, unit: 'mm', defaultValue: 4 },
          { type: 'slider', id: 'upperIncAngle', label: 'Upper Incisor Torque/Tip', min: 95, max: 125, step: 1, unit: '°', defaultValue: 112 },
          { type: 'slider', id: 'anbDeg', label: 'Incisor Retraction Load', min: 0, max: 8, step: 0.5, unit: '°', defaultValue: 4 },
        ],
        presets: [
          { id: 'deep-spee', label: '5mm Spee + Procline', values: { curveOfSpeeMm: 5.0, upperIncAngle: 120, anbDeg: 6 } },
          { id: 'leveled', label: 'Leveled Ideal', values: { curveOfSpeeMm: 1.5, upperIncAngle: 109, anbDeg: 3 } },
        ],
        clinicalNote:
          'Adding 10° of palatal root torque to 4 upper incisors with unchanged overjet consumes 2 mm of arch space; leveling a ≥5 mm Curve of Spee costs 2 mm.',
      },
      {
        id: 'l12-3d-expansion',
        title: '3D Arch Perimeter, Crowding & Expansion Gain Rig',
        subtitle: 'Visualize crowding severity and test how intermolar expansion (0.6×) relieves crowding.',
        sceneKind: 'arch-occlusion',
        mode: 'space-arch',
        cameraPreset: { position: [0, 7.2, 3.8], target: [0, 0, -0.3] },
        controls: [
          { type: 'slider', id: 'crowdingMm', label: 'Initial Crowding Discrepancy', min: 0, max: 10, step: 0.5, unit: 'mm', defaultValue: 5.5 },
          { type: 'slider', id: 'expansionMm', label: 'Intermolar Expansion', min: 0, max: 5, step: 0.5, unit: 'mm', defaultValue: 2.5 },
          {
            type: 'select',
            id: 'extraction',
            label: "Carey's Extraction Choice",
            options: [
              { value: 'none', label: 'No Extraction (0–2.5 mm IPR)' },
              { value: 'U5', label: '2nd Premolar (2.5–5 mm)' },
              { value: 'B4', label: '1st Premolars (>5 mm)' },
            ],
            defaultValue: 'none',
          },
        ],
        presets: [
          { id: 'mod-expand', label: '5mm Expansion (+3mm Space)', values: { crowdingMm: 4.0, expansionMm: 5.0, extraction: 'none' } },
          { id: 'carey-4s', label: "Carey >5mm (1st PMs)", values: { crowdingMm: 8.5, expansionMm: 0, extraction: 'B4' } },
        ],
        clinicalNote:
          'Every 1 mm of upper intermolar expansion creates 0.6 mm of arch space (so 5 mm expansion gains ~3.0 mm); transverse stability remains limited outside crossbites.',
      },
    ],
    sandboxes2D: [
      {
        kind: 'calculator',
        id: 'l12-2d-tj',
        title: 'Mixed & Permanent Space Budget Simulator (Tanaka–Johnston)',
        subtitle: 'Predict unerupted C+P1+P2 widths and combine Incisor AP, Spee, and Expansion adjustments.',
        calculatorType: 'space-analysis',
        description: 'Tanaka–Johnston: (Lower 4 incisors / 2) + 10.5 mm (mand) / + 11.0 mm (max).',
      },
      {
        kind: 'calculator',
        id: 'l12-2d-bolton',
        title: "Bolton's Overall & Anterior Tooth-Size Ratio Lab",
        subtitle: 'Detect maxillary vs mandibular tooth material excess against 91.3% and 77.2% norms.',
        calculatorType: 'bolton-ratio',
        description: 'Bolton ratios identify inter-arch tooth size discrepancies prior to detailing.',
      },
      {
        kind: 'diagram',
        id: 'l12-2d-rules',
        title: '7 Determinants of Space Analysis & Moyers 75% Reference',
        subtitle: 'Inspect radiographic enlargement correction and Moyers percentile landmarks.',
        diagramType: 'space-factors',
        modes: [
          {
            id: 'mixed-radiograph',
            label: 'Radiographic & Moyers 75%',
            visualPreset: 'normal',
            summary: 'Radiographic magnification is removed via cross-multiplication against true vs radiographic deciduous molar width. Moyers 75% correlates lower incisor sum (19.5–24 mm) to C+4+5.',
            metrics: [{ label: '22 mm Incisors → Max', value: '21.9 mm (Moyers)' }, { label: '22 mm → Mand', value: '21.4 mm (Moyers)' }],
          },
          {
            id: 'torque-crowding',
            label: 'Crowding & Torque Rules',
            visualPreset: 'alt',
            summary: 'Crowding tiers: Mild <4 mm, Moderate 4–8 mm, Severe >8 mm. 10° palatal root torque on 4 upper incisors uses 2 mm space if overjet is unchanged.',
            metrics: [{ label: '10° Root Torque', value: '2 mm Space Used' }, { label: 'Aim Overjet', value: '2 mm Target' }],
          },
        ],
        hotspots: [
          { id: 's1', label: 'AP Incisors', x: 50, y: 26, title: 'Aim 2 mm Overjet Rule', detail: '1 mm upper incisor retraction requires 2 mm space; 1 mm proclination yields 2 mm space.', metric: '2:1 Ratio' },
          { id: 's2', label: 'Spee Depth', x: 35, y: 55, title: 'Curve of Spee Step Allowance', detail: '≤3 mm curve requires 1 mm space; 4 mm requires 1.5 mm; ≥5 mm requires 2 mm.', metric: '1–2 mm Cost' },
          { id: 's3', label: 'Intermolar', x: 74, y: 60, title: 'Upper Intermolar Expansion', detail: '1 mm expansion creates 0.6 mm arch perimeter space (5 mm expansion → 3.0 mm space).', metric: '0.6× Multiplier' },
        ],
      },
      {
        kind: 'quiz',
        id: 'l12-2d-quiz',
        title: 'Space Analysis Calculations Quiz',
        subtitle: 'Apply formulas and thresholds accurately.',
        questions: [
          {
            id: 'l12-q1',
            stem: 'Using Tanaka–Johnston, if the sum of the 4 mandibular incisors is 22.0 mm, what is the predicted unilateral width of the MAXILLARY canine and premolars?',
            options: [
              { id: 'a', text: '22.0 mm (22/2 + 11.0)', isCorrect: true, rationale: 'Maxillary Tanaka–Johnston = (Sum of 4 lower incisors / 2) + 11.0 = 11.0 + 11.0 = 22.0 mm.' },
              { id: 'b', text: '21.5 mm', isCorrect: false, rationale: '21.5 mm (22/2 + 10.5) is the mandibular prediction.' },
              { id: 'c', text: '24.0 mm', isCorrect: false, rationale: 'This exceeds the +11.0 mm Tanaka–Johnston constant.' },
            ],
          },
          {
            id: 'l12-q2',
            stem: 'If a Bolton Anterior (6-tooth) ratio calculates to 83.0% (normal 77.2%), where is the tooth-size excess?',
            options: [
              { id: 'a', text: 'Mandibular anterior excess', isCorrect: true, rationale: 'Because Mandibular sum is in the numerator, a ratio >77.2% indicates mandibular excess (or maxillary deficiency).' },
              { id: 'b', text: 'Maxillary anterior excess', isCorrect: false, rationale: 'Maxillary excess lowers the ratio below 77.2%.' },
              { id: 'c', text: 'Balanced Bolton ratio', isCorrect: false, rationale: 'Normal anterior ratio is 77.2%.' },
            ],
          },
          {
            id: 'l12-q3',
            stem: 'According to Carey’s Analysis, a mandibular arch discrepancy of 3.5 mm indicates extraction of which teeth?',
            options: [
              { id: 'a', text: 'Second premolars (2.5–5.0 mm range)', isCorrect: true, rationale: 'Carey guidelines: 0–2.5 mm IPR, 2.5–5.0 mm 2nd premolars, >5.0 mm 1st premolars.' },
              { id: 'b', text: 'First premolars', isCorrect: false, rationale: 'First premolars are recommended when discrepancy exceeds 5.0 mm.' },
              { id: 'c', text: 'Central incisors', isCorrect: false, rationale: 'Carey guidelines select premolars for >2.5 mm discrepancies.' },
            ],
          },
        ],
      },
    ],
    references: [
      'Prof. Dr. Yassir Abdulkadhim Yassir — Space Analysis (Year 5 Lecture 12, University of Baghdad).',
    ],
    clinicalReviewNote: 'Space predictions estimate arch needs and must be integrated with soft-tissue profile, growth, and radiographic root confirmation.',
  },

  // =========================================================================
  // LECTURE 13: SERIAL EXTRACTION
  // =========================================================================
  {
    id: 'lecture-13',
    number: 13,
    tabLabel: 'Lec 13 · Serial Extraction',
    title: 'Serial Extraction (Guided Eruption)',
    pdfFile: 'ortho__13__630a6307.pdf',
    pdfHeaderNote: 'Year 5 Lecture 13',
    instructor: 'Prof. Dr. Mushriq Fawzi',
    module: 'planning-space',
    moduleLabel: 'Space & Extractions',
    objectives: [
      'Identify strict Class I indications (≥10 mm crowding) and contraindications for serial extraction.',
      'Differentiate Dewel’s (C → D → 4), Tweed & Nance’s (D → 4+C), and Grewe’s three clinical sequences.',
      'Recognize root calcification timing milestones and sequelae such as bite deepening and lingual incisor tipping.',
    ],
    keyConcepts: [
      {
        id: 'l13-c1',
        title: 'Strict Selection Criteria (≥10 mm)',
        summary:
          'Indicated in Class I / mesial-step arches with ≥10 mm crowding, minimal overjet/overbite, and orthognathic/slightly protrusive profile. Contraindicated in Class II/III, deep bite, open bite, or mild crowding.',
        metrics: ['≥10 mm Discrepancy', 'Class I / Mesial Step'],
      },
      {
        id: 'l13-c2',
        title: 'Dewel vs Tweed–Nance vs Grewe Sequences',
        summary:
          'Dewel removes C (8–9y), then D (9–10y at 1/2 1st PM root), then 4 (canine >1/2 root). Tweed–Nance removes D at 8y, then 4 + C simultaneously. Grewe handles lower canines erupting ahead of 1st PMs.',
        metrics: ['Dewel: C → D → 4', 'Tweed: D → 4+C'],
      },
      {
        id: 'l13-c3',
        title: 'Side Effects & Fixed Appliance Need',
        summary:
          'Watch for increased overbite, lingual incisor inclination, flattened profile/chin prominence, and residual diastemas—almost always requiring fixed finishing later.',
        metrics: ['Deepens Bite', 'Fixed Phase Follows'],
      },
    ],
    sandboxes3D: [
      {
        id: 'l13-3d-sequence',
        title: '3D Mixed Dentition Serial Extraction Eruption Simulator',
        subtitle: 'Scrub child age (7.5–12 yrs) across Dewel, Tweed–Nance, and Grewe extraction sequences.',
        sceneKind: 'embryology-eruption',
        mode: 'serial-extraction',
        cameraPreset: { position: [0.4, 2.2, 6.2], target: [0.2, -0.2, 0] },
        controls: [
          {
            type: 'select',
            id: 'serialMethod',
            label: 'Extraction Protocol',
            options: [
              { value: 'dewel', label: 'Dewel (C → D → 4)' },
              { value: 'tweed', label: 'Tweed & Nance (D → 4 + C)' },
              { value: 'grewe', label: 'Grewe (D → E + Lingual Bar)' },
            ],
            defaultValue: 'dewel',
          },
          { type: 'slider', id: 'patientAge', label: 'Child Developmental Age', min: 7.5, max: 12.0, step: 0.25, unit: 'yrs', defaultValue: 8.5 },
        ],
        presets: [
          { id: 'dewel-c', label: 'Dewel Step 1 (Age 8.5)', values: { serialMethod: 'dewel', patientAge: 8.5 } },
          { id: 'tweed-8', label: 'Tweed Step 1 (Age 8.0)', values: { serialMethod: 'tweed', patientAge: 8.0 } },
          { id: 'complete-11', label: 'Canine Seated (Age 11.5)', values: { serialMethod: 'dewel', patientAge: 11.5 } },
        ],
        clinicalNote:
          'Nance (1940s, "father of serial extraction") and Tweed extracted D first (~8 yr) to accelerate 1st premolar eruption while delaying C extraction to avoid premature bite deepening.',
      },
      {
        id: 'l13-3d-crowding',
        title: '3D Arch Effects: ≥10 mm Crowding & Premolar Extraction',
        subtitle: 'Observe spontaneous incisor alignment vs lingual tipping and bite deepening.',
        sceneKind: 'arch-occlusion',
        mode: 'serial-arch',
        cameraPreset: { position: [0, 6.8, 4.2], target: [0, 0, -0.2] },
        controls: [
          { type: 'slider', id: 'crowdingMm', label: 'Arch Length Discrepancy', min: 4, max: 12, step: 0.5, unit: 'mm', defaultValue: 10 },
          {
            type: 'select',
            id: 'extraction',
            label: '1st Premolar Extraction Status',
            options: [
              { value: 'none', label: 'Pre-Extraction Crowded' },
              { value: 'B4', label: 'All 4 First PMs Extracted' },
            ],
            defaultValue: 'B4',
          },
          { type: 'slider', id: 'overbiteMm', label: 'Secondary Deepening of Bite', min: 1.5, max: 6, step: 0.5, unit: 'mm', defaultValue: 4.0 },
        ],
        presets: [
          { id: 'pre-10mm', label: 'Severe ≥10mm Before Ext', values: { crowdingMm: 10.5, extraction: 'none', overbiteMm: 2.0 } },
          { id: 'post-ext-deep', label: 'Post-Ext Deepened Bite', values: { crowdingMm: 2.0, extraction: 'B4', overbiteMm: 4.5 } },
        ],
        clinicalNote:
          'Serial extraction simplifies later fixed appliance therapy but increases overbite and causes lingual tipping of incisors if not carefully timed and finished.',
      },
    ],
    sandboxes2D: [
      {
        kind: 'sequence',
        id: 'l13-2d-methods',
        title: 'Serial Extraction Sequence Stepper: Dewel vs Tweed vs Grewe',
        subtitle: 'Compare step timing, tooth extracted, and biological root triggers.',
        tracks: [
          {
            id: 'dewel',
            label: "Dewel's Method (C → D → 4)",
            steps: [
              { id: 'd1', stepLabel: 'Step 1 (Age 8–9y)', title: 'Extract Deciduous Canines (C)', description: 'Creates space for spontaneous alignment of crowded permanent incisors.', timing: '8–9 years', clinicalPearl: 'Watch for slight lingual incisor tipping & bite deepening.' },
              { id: 'd2', stepLabel: 'Step 2 (Age 9–10y)', title: 'Extract 1st Primary Molars (D)', description: 'Performed when 1st premolar root is 1/2 formed to accelerate its eruption ahead of the permanent canine.', timing: '9–10 years', clinicalPearl: 'Verify 1st PM root ≥1/2 radiographically.' },
              { id: 'd3', stepLabel: 'Step 3', title: 'Extract 1st Premolars (4)', description: 'Removed once permanent canines have >1/2 root development, allowing unimpeded canine eruption into the arch.', timing: 'Late Mixed Dentition', clinicalPearl: 'Often followed by fixed detailing.' },
            ],
          },
          {
            id: 'tweed-nance',
            label: 'Tweed & Nance (D → 4+C)',
            steps: [
              { id: 't1', stepLabel: 'Step 1 (Age ~8y)', title: 'Extract 1st Primary Molars (D) First', description: 'Accelerates 1st premolars while keeping deciduous canines intact temporarily to maintain arch perimeter and overbite.', timing: '~8 years', clinicalPearl: 'Prevents premature lingual collapse of incisors.' },
              { id: 't2', stepLabel: 'Step 2', title: 'Simultaneous Extraction of 4 and C', description: 'Performed ~4–6 months before permanent canine eruption once 1st premolar reaches the alveolar crest.', timing: 'Age 9.5–10.5 years', clinicalPearl: 'Reduces lingual tipping compared with early C removal.' },
            ],
          },
          {
            id: 'grewe',
            label: "Grewe's Lower Canine Rule",
            steps: [
              { id: 'g1', stepLabel: 'Scenario A', title: '1st PM Enucleation Risk Warning', description: 'Enucleating unerupted 4 during D extraction risks severe alveolar bone defect and is generally avoided.', timing: '8–9 years', clinicalPearl: 'Only surgical option if severely locked—high bone defect risk.' },
              { id: 'g2', stepLabel: 'Scenario B/C', title: 'Retain C + Extract D, or Extract D then E + Lingual Bar', description: 'If lower canine threatens to erupt ahead of 1st PM, retain C while extracting D (so canine tips distally away from lateral) OR extract D then E with a lingual holding arch.', timing: '8–10 years', clinicalPearl: 'Lingual arch preserves leeway space and stops mesial drift of 6.' },
            ],
          },
        ],
      },
      {
        kind: 'calculator',
        id: 'l13-2d-timing',
        title: 'Root Calcification & Eruption Timing Guide',
        subtitle: 'Check child age and 1st premolar root percentage against Dewel/Tweed timing triggers.',
        calculatorType: 'serial-root-timing',
        description: 'Root development milestones per Lecture 13.',
      },
      {
        kind: 'diagram',
        id: 'l13-2d-indications',
        title: 'Indications vs Contraindications Checklist Map',
        subtitle: 'Inspect the 4 mandatory indications and 6 contraindications before serial extraction.',
        diagramType: 'serial-extraction-arch',
        modes: [
          {
            id: 'indications',
            label: '4 Strict Indications',
            visualPreset: 'normal',
            summary: 'Requires Class I / mesial step tending to Class I, ≥10 mm discrepancy, minimal overjet/overbite, and orthognathic or mild bimaxillary profile.',
            metrics: [{ label: 'Crowding Cutoff', value: '≥10 mm' }, { label: 'Overbite', value: 'Minimal / Normal' }],
          },
          {
            id: 'contra',
            label: '6 Contraindications',
            visualPreset: 'risk',
            summary: 'Avoid in Class II or Class III skeletal patterns, congenital tooth absence, mild crowding (<5 mm), deep overbite, open bite, or diastemas/clefts.',
            metrics: [{ label: 'Deep Overbite', value: 'Contraindicated' }, { label: 'Class II / III', value: 'Contraindicated' }],
          },
        ],
        hotspots: [
          { id: 'se1', label: 'Discrepancy', x: 50, y: 25, title: '≥10 mm Arch Discrepancy', detail: 'True arch length deficiency must reach ≥10 mm; mild crowding (<5 mm) is contraindicated.', metric: '≥10 mm' },
          { id: 'se2', label: 'Molar Step', x: 78, y: 65, title: 'Class I / Mesial Step', detail: 'Developing occlusion must be Class I; sagittal Class II/III patterns require different mechanics.', metric: 'Class I' },
          { id: 'se3', label: 'Deep Bite', x: 50, y: 74, title: 'Deep Bite Contraindication', detail: 'Extracting lower C causes lingual tipping of incisors and deepens an already deep overbite.', metric: 'Avoid if Deep OB' },
        ],
      },
      {
        kind: 'quiz',
        id: 'l13-2d-quiz',
        title: 'Serial Extraction Quiz',
        subtitle: 'Verify sequences, history, and clinical contraindications.',
        questions: [
          {
            id: 'l13-q1',
            stem: 'Which extraction sequence defines Dewel’s Method of serial extraction?',
            options: [
              { id: 'a', text: 'Deciduous canine (C) → 1st deciduous molar (D) → 1st premolar (4)', isCorrect: true, rationale: 'Dewel’s classic C → D → 4 sequence aligns incisors first, accelerates 4, then extracts 4.' },
              { id: 'b', text: 'D first → 4 and C simultaneously', isCorrect: false, rationale: 'D followed by 4+C is Tweed & Nance’s sequence.' },
              { id: 'c', text: 'E first → C → 5', isCorrect: false, rationale: 'E is not extracted first in Dewel’s sequence.' },
            ],
          },
          {
            id: 'l13-q2',
            stem: 'Who is recognized as the "father of serial extraction" (1940s)?',
            options: [
              { id: 'a', text: 'Hays Nance', isCorrect: true, rationale: 'Lecture 13 credits Nance (1940s) as the father of serial extraction (Bunon 1743 described early principles, Kjellgren 1929 coined the term, Hotz 1970 termed guidance of eruption).' },
              { id: 'b', text: 'Edward Angle', isCorrect: false, rationale: 'Angle advocated non-extraction expansion.' },
              { id: 'c', text: 'Hotz (1970)', isCorrect: false, rationale: 'Hotz (1970) proposed the term "guidance of eruption."' },
            ],
          },
          {
            id: 'l13-q3',
            stem: 'Which clinical presentation is a strict CONTRAINDICATION to serial extraction?',
            options: [
              { id: 'a', text: 'Deep overbite with Class II skeletal pattern', isCorrect: true, rationale: 'Serial extraction worsens overbite and flattens profile; deep bite and Class II/III malocclusions are contraindications.' },
              { id: 'b', text: 'Class I arch with ≥10 mm crowding and minimal overbite', isCorrect: false, rationale: 'This is the classic ideal indication for serial extraction.' },
              { id: 'c', text: 'Slight bimaxillary protrusion with severe crowding', isCorrect: false, rationale: 'Slight protrusion with ≥10 mm crowding is an accepted indication.' },
            ],
          },
        ],
      },
    ],
    references: [
      'Prof. Dr. Mushriq Fawzi — Serial Extraction (Year 5 Lecture 13, University of Baghdad).',
    ],
    clinicalReviewNote: 'Serial extraction commits the patient to irreversible premolar extraction; radiographic verification of all permanent tooth buds is mandatory before starting.',
  },
];
