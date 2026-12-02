import type { LectureMeta, QuizQuestion } from '../types/lecture';

export const LECTURES: LectureMeta[] = [
  {
    id: 'lecture-1',
    number: 1,
    shortTitle: 'Dentine Hypersensitivity',
    title: 'Dentine Hypersensitivity: Mechanisms, Diagnosis & Management',
    instructor: 'Prof. Hadeel Mazin Akram',
    courseLabel: '5th Class Periodontology · 2024/2025',
    objectives: [
      'Understand the definition and key exclusion features of Dentine Hypersensitivity (DH).',
      'Explore epidemiology (10–30% adults, peak 30–40 yrs, canines & 1st premolars, 90% buccal cervical).',
      'Examine etiology and pathogenesis: gingival recession, tooth wear (attrition, abrasion, erosion), bleaching, and periodontal therapy.',
      'Compare the three mechanistic theories: Direct Innervation, Odontoblast Receptor, and Brännström Hydrodynamic Theory.',
      'Apply diagnostic tests (air burst, dentine scratch) and pain scales (VAS 0–10, Schiff 0–3).',
      'Formulate at-home and in-office therapeutic strategies and tailored clinical management plans.',
    ],
    summary:
      'Dentine hypersensitivity is a short, sharp pain arising from exposed dentine in response to thermal, evaporative, tactile, osmotic, or chemical stimuli that cannot be ascribed to any other dental defect or pathology. Brännström’s hydrodynamic theory—centrifugal fluid movement inside widely open dentinal tubules—is the most accepted mechanism.',
    referencesNote:
      'Source: Lecture 01 — Dentine Hypersensitivity (Prof. Hadeel Mazin Akram, 5th Class Periodontology). Educational visualization only; clinical management requires individualized patient assessment.',
  },
  {
    id: 'lecture-2',
    number: 2,
    shortTitle: 'Gingival Crevicular Fluid',
    title: 'Gingival Crevicular Fluid (GCF): Physiology, Collection & Biomarkers',
    instructor: 'Prof. Hadeel Mazin Akram',
    courseLabel: '5th Class Periodontology · 2024/2025',
    objectives: [
      'Distinguish GCF as a physiological serum transudate in health vs. an inflammatory exudate in disease.',
      'Understand Pashley’s (1976) osmotic and hydrostatic fluid flow model and lymphatic drainage capacity.',
      'Compare intra-crevicular (Loe & Holm-Pederson vs. Brill), extra-crevicular, crevicular washing, and micropipette collection methods.',
      'Quantify GCF using Ninhydrin staining and Periotron capacitance readings mapped to Gingival Index (0–3).',
      'Identify cellular, inorganic, organic, bacterial, and enzymatic biomarkers (MMP-8, AST, Lactoferrin, CRP, Substance-P, miRNAs).',
      'Recognize circadian periodicity (6 AM–10 PM), hormonal/smoking influences, systemic disease changes, and antibiotic excretion (Tetracyclines 2–10× serum).',
    ],
    summary:
      'GCF originates from gingival blood vessels, exits through permeable sulcular epithelium, and shifts from a minimal osmotic transudate in health to an abundant inflammatory exudate when biofilm-driven vascular permeability exceeds lymphatic drainage. Daily collectible volume ranges from 0.5–2.4 µl and serves as a rich diagnostic medium.',
    referencesNote:
      'Source: Lecture 02 — Gingival Crevicular Fluid (Sulcular Fluid) (Prof. Hadeel Mazin Akram, 5th Class Periodontology). Educational model only.',
  },
  {
    id: 'lecture-3',
    number: 3,
    shortTitle: 'Controlled-Release Antimicrobials',
    title: 'Locally Delivered, Controlled-Release Antimicrobials in Periodontitis',
    instructor: 'Asst. Prof. Hadeel Mazin Akram',
    courseLabel: '5th Class Periodontology · 2023/2024',
    objectives: [
      'Understand the rationale for controlled-release intra-pocket delivery to overcome GCF washout and biofilm resistance.',
      'Compare chlorhexidine-based systems: Chlorhexidine chip (2.5 mg), PerioCol-CG (10 mg collagen), and Chlo-Site (1.5% xanthan gel).',
      'Compare tetracycline/doxycycline/minocycline systems: Ligosan (260 mg cartridge), Atridox (10% doxycycline hyclate), Periodontal Plus AB, and Arestin (1 mg minocycline PGLA microspheres).',
      'Apply biphasic release kinetics, pocket depth thresholds (PPD ≥5 mm), and dislodgement management protocols.',
      'Identify clinical indications (adjunct to NSRP, surgical sites, peri-implantitis, smokers) and contraindications/patient instructions.',
    ],
    summary:
      'Because copious GCF flow rapidly washes out non-controlled local irrigations and bacterial biofilms resist fluid penetration, controlled-release systems maintain high supra-MIC intra-pocket concentrations for 7–15+ days. Used adjunctively with scaling and root planing (NSRP), significantly more patients achieve ≥2 mm probing depth reduction.',
    referencesNote:
      'Source: Lecture 03 — Locally Delivered, Controlled-Release Antimicrobials (Asst. Prof. Hadeel Mazin Akram, 5th Class Periodontology). Verify manufacturer inserts and allergies before clinical use.',
  },
  {
    id: 'lecture-4',
    number: 4,
    shortTitle: 'Periodontal Epidemiology',
    title: 'Epidemiology of Periodontal Diseases: Metrics, Indices & Study Designs',
    instructor: 'Prof. Hadeel Mazin Akram',
    courseLabel: '5th Class Periodontology · 2024/2025',
    objectives: [
      'Differentiate prevalence, risk, odds, and incidence with quantitative dental examples.',
      'Evaluate the seven ideal characteristics of an epidemiologic index and apply intra- vs. inter-examiner calibration.',
      'Score gingival inflammation and support loss using Gingival Index (Loe 1967), Plaque Index (Silness & Loe 1964), GSBI, Russell PI, Ramfjord PDI, and CPITN (Codes 0–4, TN 0–3).',
      'Distinguish true risk factors, risk determinants (non-modifiable), putative risk indicators, and prognostic predictors.',
      'Compare observational (cross-sectional, cohort, case-control) and interventional (RCT) epidemiologic study designs.',
    ],
    summary:
      'Periodontal epidemiology quantifies disease distribution (e.g., 42% gingivitis prevalence at age 18–20; 40% periodontitis in Iraq; 9% severe periodontitis in US NHANES) and identifies causal determinants using standardized indices like CPITN and PDI alongside analytical study designs.',
    referencesNote:
      'Source: Lecture 04 — Epidemiology of Periodontal Diseases (Prof. Hadeel Mazin Akram, 5th Class Periodontology). Educational modeling only.',
  },
  {
    id: 'lecture-5',
    number: 5,
    shortTitle: 'Mucosa–Implant Interface',
    title: 'Mucosa–Implant Interface: Epithelial Seal, Vascularity & Biomechanics',
    instructor: 'Periodontology Faculty',
    courseLabel: '5th Class Periodontology · 2024/2025',
    objectives: [
      'Compare junctional epithelium (JE) around natural teeth with peri-implant epithelium (PIE) and biological width (2 mm vs. 3–4 mm).',
      'Contrast basement membrane (IBL/EBL, lamina lucida/densa) and hemidesmosomal Laminin-322 sealing on enamel vs. titanium.',
      'Explain parallel connective tissue fiber orientation and reduced bone-dependent blood supply around implants.',
      'Understand micro-gap vertical bone resorption, gentle probing force (≤0.25 N), and the 2023 EFP S3 ≥2 mm keratinized mucosa guideline.',
      'Evaluate clinical consequences of absent PDL: zero proprioception, rigid load transfer, occlusal overload microfractures, and contraindication in growing patients.',
    ],
    summary:
      'While peri-implant mucosa forms a protective seal analogous to natural gingiva, its PIE exhibits weaker apical-concentrated hemidesmosomal attachment, parallel rather than perpendicular Sharpey’s collagen fibers, and reduced vascularity without a periodontal ligament. Consequently, implants require gentle probing (≤0.25 N), ≥2 mm keratinized mucosa where possible, and strict occlusal load control.',
    referencesNote:
      'Source: Lecture 05 — Mucosa-Implant Interface (5th Class Periodontology, 2024/2025). Educational simulation only.',
  },
  {
    id: 'lecture-6',
    number: 6,
    shortTitle: 'Furcation Therapy Part II',
    title: 'Treatment of Furcation Involvement: Part II (Surgical & Regenerative)',
    instructor: 'Dr. Maha Shukri',
    courseLabel: 'Periodontics · University of Baghdad',
    objectives: [
      'Match furcation Degrees I, II, and III to appropriate therapy: RSD, furcation plasty, tunnel preparation, root resection/hemisection, GTR, and extraction.',
      'Understand furcation plasty steps (mucoperiosteal flap, debridement, odontoplasty, osteoplasty, suturing) and side effects.',
      'Analyze anatomical criteria favoring tunnel preparation in mandibular molars (short root trunk, wide separation angle, long divergence).',
      'Apply the 8 clinical factors governing root retention selection in mandibular molars, maxillary molars, and maxillary 1st premolars.',
      'Compare Guided Tissue Regeneration (non-resorbable vs. bioresorbable membranes) and the 4 classes of bone graft materials.',
    ],
    summary:
      'Management of furcation defects progresses from scaling/root planing and furcation plasty in Degree I/initial II to tunnel preparation, root separation/resection, hemisection, or Guided Tissue Regeneration (GTR + bone graft) in Degree II and III defects. Root resection & hemisection carry the best prognosis when pre-treated endodontically and maintained with strict plaque control.',
    referencesNote:
      'Source: Treatment of Furcation Involvement: Part II (Dr. Maha Shukri, Periodontics). Educational surgical simulation only; not a surgical protocol.',
  },
  {
    id: 'lecture-7',
    number: 7,
    shortTitle: 'Tooth Mobility',
    title: 'Tooth Mobility: Biomechanics, Grading & Clinical Management',
    instructor: 'Dr. Maha Shukri',
    courseLabel: 'Periodontics · University of Baghdad',
    objectives: [
      'Differentiate physiological mobility (including morning extrusion & daytime chewing intrusion) from progressive pathological mobility.',
      'Demonstrate horizontal (two-handle alternating pressure) and vertical clinical assessment and Grade I, II, III classification.',
      'Explain Mühlemann’s Initial Tooth Mobility (100 lbs, 0.05–0.1 mm, 10% PDL compression) vs. Secondary Tooth Mobility (500 lbs) and pressure/tension zones.',
      'Analyze the 5 horizontal governing factors (PDL width ~0.25 mm, alveolar bone height H, root count, root shape, force degree/duration).',
      'Select appropriate management across Situations I–V based on PDL width and alveolar bone height.',
    ],
    summary:
      'Biologically, tooth mobility reflects displacement of the root within its remaining periodontal ligament rather than crown excursion alone. Accurate management distinguishes widened PDL with normal or reduced bone height (treated via occlusal adjustment) from reduced bone height with normal or progressively widening PDL (monitored or stabilized via splinting).',
    referencesNote:
      'Source: Tooth Mobility (Dr. Maha Shukri, Periodontics, 2024–2025). Educational biomechanical model only.',
  },
];

export const LECTURE_QUIZZES: Record<string, QuizQuestion[]> = {
  'lecture-1': [
    {
      id: 'l1-q1',
      prompt: 'Which mechanism is currently the most widely accepted explanation for dentine hypersensitivity?',
      options: [
        { id: 'a', label: 'Direct Innervation (DI) theory reaching the DEJ' },
        { id: 'b', label: 'Odontoblast Receptor (OR) synaptic transmission' },
        { id: 'c', label: 'Brännström’s Hydrodynamic (Fluid Movement) theory' },
        { id: 'd', label: 'Thermal expansion of enamel prisms alone' },
      ],
      correctOptionId: 'c',
      explanation:
        'Brännström (1964) proposed the hydrodynamic theory: stimuli such as cold or air drying cause rapid centrifugal fluid movement inside widely open dentinal tubules, activating pulp–dentin nerve endings.',
    },
    {
      id: 'l1-q2',
      prompt: 'Which tooth surfaces and tooth types are most frequently affected by dentine hypersensitivity?',
      options: [
        { id: 'a', label: 'Lingual occlusal surfaces of third molars' },
        { id: 'b', label: 'Buccal cervical regions (90%) of canines and first premolars' },
        { id: 'c', label: 'Palatal surfaces of maxillary second molars' },
        { id: 'd', label: 'Distal surfaces of mandibular incisors' },
      ],
      correctOptionId: 'b',
      explanation:
        'Epidemiological data in the lecture show buccal cervical regions are involved in 90% of cases, with canines and first premolars most frequently affected (peak age 30–40 years).',
    },
    {
      id: 'l1-q3',
      prompt: 'For patients with tooth surface loss from dietary acids, when should toothbrushing be performed?',
      options: [
        { id: 'a', label: 'Immediately after consuming acidic drinks' },
        { id: 'b', label: 'Within 5 minutes using a hard toothbrush' },
        { id: 'c', label: 'At least 2 hours after acidic drinks' },
        { id: 'd', label: 'Only prior to sleeping with abrasive paste' },
      ],
      correctOptionId: 'c',
      explanation:
        'To avoid accelerating abrasive wear on acid-softened tooth surfaces, the lecture specifies brushing at least 2 hours after acidic drinks and avoiding hard brushes and abrasive pastes.',
    },
  ],
  'lecture-2': [
    {
      id: 'l2-q1',
      prompt: 'According to Pashley et al. (1976), what happens during periodontal inflammation to increase GCF flow?',
      options: [
        { id: 'a', label: 'Lymphatic drainage capacity increases to clear all interstitial fluid' },
        { id: 'b', label: 'Osmotic gradient, protein leakage, and hydrostatic pressure exceed lymphatic drainage capacity' },
        { id: 'c', label: 'Vascular permeability decreases at the basement membrane' },
        { id: 'd', label: 'Trauma from occlusion directly pumps serum into the sulcus' },
      ],
      correctOptionId: 'b',
      explanation:
        'Dental biofilm increases the osmotic gradient and protein leakage, raising hydrostatic pressure and vascular permeability beyond lymphatic drainage capacity, converting GCF from a transudate into an inflammatory exudate.',
    },
    {
      id: 'l2-q2',
      prompt: 'A Periotron reading of 64 corresponds to which clinical inflammation level and Gingival Index score?',
      options: [
        { id: 'a', label: 'Healthy · Gingival Index 0' },
        { id: 'b', label: 'Mild inflammation · Gingival Index 1' },
        { id: 'c', label: 'Moderate inflammation · Gingival Index 2' },
        { id: 'd', label: 'Severe inflammation · Gingival Index 3' },
      ],
      correctOptionId: 'c',
      explanation:
        'Per Table 2 in Lecture 02: 0–20 = Healthy (GI 0), 21–40 = Mild (GI 1), 41–80 = Moderate (GI 2), and 81–200 = Severe (GI 3).',
    },
    {
      id: 'l2-q3',
      prompt: 'Which antibiotic achieves GCF concentrations 2–10 times higher than serum levels in refractory periodontitis?',
      options: [
        { id: 'a', label: 'Tetracyclines' },
        { id: 'b', label: 'Ninhydrin' },
        { id: 'c', label: 'Chlorhexidine gluconate' },
        { id: 'd', label: 'Aspartate aminotransferase' },
      ],
      correctOptionId: 'a',
      explanation:
        'Tetracyclines are excreted through GCF at concentrations 2–10 times those in serum, delivering high local levels against Aggregatibacter actinomycetemcomitans and anaerobes.',
    },
  ],
  'lecture-3': [
    {
      id: 'l3-q1',
      prompt: 'If a Chlorhexidine chip (PerioChip) dislodges 36 hours after insertion, what is the recommended action?',
      options: [
        { id: 'a', label: 'Consider the patient to have received a full course of treatment' },
        { id: 'b', label: 'Do not replace it; wait until the 3-month reevaluation' },
        { id: 'c', label: 'Insert a new chip immediately (dislodgement within 48 hours)' },
        { id: 'd', label: 'Switch permanently to oral rinse monotherapy' },
      ],
      correctOptionId: 'c',
      explanation:
        'Per the lecture protocol: if dislodgement occurs within 48 hours, insert a new chip; if >48 hours, do not replace until 3-month reevaluation; if ≥7 days, consider it a full course.',
    },
    {
      id: 'l3-q2',
      prompt: 'Which product solidifies upon contact with crevicular fluid after mixing a two-syringe PLA/NMP polymer with doxycycline hyclate?',
      options: [
        { id: 'a', label: 'Chlo-Site xanthan gel' },
        { id: 'b', label: 'Atridox (10% doxycycline gel)' },
        { id: 'c', label: 'Arestin PGLA dry powder' },
        { id: 'd', label: 'PerioCol-CG collagen chip' },
      ],
      correctOptionId: 'b',
      explanation:
        'Atridox mixes Syringe A (450 mg ATRIGEL PLA/NMP) and Syringe B (50 mg doxycycline hyclate) into a 10% viscous liquid that solidifies on contact with GCF for 7-day controlled release.',
    },
    {
      id: 'l3-q3',
      prompt: 'How long should patients postpone using dental floss / interproximal cleaning devices at the treated site after CHX chip or Arestin placement?',
      options: [
        { id: 'a', label: '24 hours' },
        { id: 'b', label: '3 days' },
        { id: 'c', label: '10 days' },
        { id: 'd', label: '30 days' },
      ],
      correctOptionId: 'c',
      explanation:
        'Patients should avoid dental floss (for CHX chip, also avoid brushing for 3 days) and interproximal cleaning devices (for Arestin) at treated sites for 10 days to prevent dislodgement.',
    },
  ],
  'lecture-4': [
    {
      id: 'l4-q1',
      prompt: 'On a CPI probe, where is the black band located and what is the diameter of the ball tip?',
      options: [
        { id: 'a', label: '0.5 mm ball tip; black band between 3.5 mm and 5.5 mm' },
        { id: 'b', label: '1.0 mm ball tip; black band between 2.0 mm and 4.0 mm' },
        { id: 'c', label: '0.5 mm ball tip; black band between 6.0 mm and 8.5 mm' },
        { id: 'd', label: '0.25 mm flat tip; black band between 1.0 mm and 3.0 mm' },
      ],
      correctOptionId: 'a',
      explanation:
        'The CPI probe features a 0.5 mm ball tip, a black band between 3.5 mm and 5.5 mm, and reference rings at 8.5 mm and 11.5 mm from the tip.',
    },
    {
      id: 'l4-q2',
      prompt: 'Which clinical feature is a prognostic (predictor) factor for disease progression rather than a true risk factor for disease onset?',
      options: [
        { id: 'a', label: 'Cigarette smoking' },
        { id: 'b', label: 'Diabetes mellitus' },
        { id: 'c', label: 'Baseline alveolar bone loss or bleeding on probing' },
        { id: 'd', label: 'Porphyromonas gingivalis colonization' },
      ],
      correctOptionId: 'c',
      explanation:
        'Baseline alveolar bone loss, number of remaining teeth, and bleeding on probing predict progression of pre-existing disease (prognostic factors) rather than acting as true risk factors for onset.',
    },
    {
      id: 'l4-q3',
      prompt: 'Which epidemiologic study design is described as outcome-based and compares cases with controls for past exposures?',
      options: [
        { id: 'a', label: 'Cross-sectional study' },
        { id: 'b', label: 'Prospective cohort study' },
        { id: 'c', label: 'Case–control study' },
        { id: 'd', label: 'Randomized controlled trial' },
      ],
      correctOptionId: 'c',
      explanation:
        'Case–control studies are outcome-based: persons with the disease (cases) and without it (controls) are compared retrospectively regarding past suspected causal exposures.',
    },
  ],
  'lecture-5': [
    {
      id: 'l5-q1',
      prompt: 'How do connective tissue collagen fibers and biological width compare around a dental implant versus a natural tooth?',
      options: [
        { id: 'a', label: 'Perpendicular Sharpey’s fibers and ~1 mm biological width around implants' },
        { id: 'b', label: 'Parallel fibers to implant surface and 3–4 mm biological width (vs. ~2 mm in teeth)' },
        { id: 'c', label: 'Identical perpendicular fiber insertion into titanium oxide' },
        { id: 'd', label: 'Higher PDL blood supply around implants than natural teeth' },
      ],
      correctOptionId: 'b',
      explanation:
        'Because implants lack cementum and a periodontal ligament, collagen fibers run parallel to the implant surface and biological width measures ~3–4 mm (2 mm PIE + 1–2 mm CT) versus ~2 mm around natural teeth.',
    },
    {
      id: 'l5-q2',
      prompt: 'What maximum probing force should be applied when probing around dental implants?',
      options: [
        { id: 'a', label: '≤ 0.25 N (minimal force due to weaker apical PIE seal)' },
        { id: 'b', label: '1.0 N to penetrate the parallel fiber cuff' },
        { id: 'c', label: '2.5 N identical to heavy calculus probing' },
        { id: 'd', label: 'Probing force does not affect peri-implant epithelium' },
      ],
      correctOptionId: 'a',
      explanation:
        'PIE exhibits weaker adhesion and fewer hemidesmosomes (mostly apical), offering less resistance to probing; thus probing force should be minimal (≤ 0.25 N).',
    },
    {
      id: 'l5-q3',
      prompt: 'Per the 2023 EFP S3 Guidelines cited in Lecture 05, what width of keratinized mucosa reduces peri-implantitis risk by 40% in high-risk patients?',
      options: [
        { id: 'a', label: '0.5 mm' },
        { id: 'b', label: '1.0 mm' },
        { id: 'c', label: '≥ 2 mm' },
        { id: 'd', label: '≥ 6 mm' },
      ],
      correctOptionId: 'c',
      explanation:
        'The 2023 EFP S3 guidelines report that ≥2 mm of firmly anchored keratinized mucosa reduces peri-implantitis risk by 40% in high-risk patients and improves hygiene comfort.',
    },
  ],
  'lecture-6': [
    {
      id: 'l6-q1',
      prompt: 'Which furcation treatment carries the best long-term prognosis, and which carries the least favorable prognosis?',
      options: [
        { id: 'a', label: 'Best: Tunnel preparation · Least: Root resection' },
        { id: 'b', label: 'Best: Root resection & hemisection · Least: Tunnel preparation' },
        { id: 'c', label: 'Best: Scaling alone · Least: GTR with bone graft' },
        { id: 'd', label: 'Best: Odontoplasty alone · Least: Tooth extraction' },
      ],
      correctOptionId: 'b',
      explanation:
        'Lecture 06 notes the best prognosis is obtained from root resection and hemisection, while the least favorable prognosis is tunnel preparation because patients cannot completely clear plaque from the central furca, risking root caries and pulp involvement.',
    },
    {
      id: 'l6-q2',
      prompt: 'When performing root resection on a mandibular 1st molar with equal bone loss on both roots, which root is generally preferred to retain from an endodontic viewpoint?',
      options: [
        { id: 'a', label: 'Mesial root, because it has two narrow curved canals' },
        { id: 'b', label: 'Distal root, because it generally has one wide accessible root canal' },
        { id: 'c', label: 'Neither root can ever be retained' },
        { id: 'd', label: 'Only the palatal root should be retained' },
      ],
      correctOptionId: 'b',
      explanation:
        'When periodontal support around the two roots is similar, the distal root is preferable endodontically because it usually has a single wide canal that is easily accessible for endodontic therapy.',
    },
    {
      id: 'l6-q3',
      prompt: 'Why is the palatal root of a maxillary molar NEVER retained alone after root resection?',
      options: [
        { id: 'a', label: 'Because it cannot receive endodontic filling' },
        { id: 'b', label: 'Because of its unfavorable relation to neighboring and opposing teeth (cannot serve as an abutment)' },
        { id: 'c', label: 'Because maxillary molars lack a palatal root' },
        { id: 'd', label: 'Because it is always fused to the distobuccal root' },
      ],
      correctOptionId: 'b',
      explanation:
        'In maxillary molars, clinicians may preserve the 2 buccal roots (MB + DB) or the palatal root together with one buccal root, but never the palatal root alone due to its relation to adjacent and opposing teeth.',
    },
  ],
  'lecture-7': [
    {
      id: 'l7-q1',
      prompt: 'How is Grade II tooth mobility defined clinically?',
      options: [
        { id: 'a', label: 'Horizontal crown mobility of 0.2–1 mm' },
        { id: 'b', label: 'Horizontal crown mobility exceeding 1 mm (without vertical depression)' },
        { id: 'c', label: 'Vertical depression of the tooth within its socket' },
        { id: 'd', label: 'Physiological initial movement of 0.05–0.1 mm under 100 lbs' },
      ],
      correctOptionId: 'b',
      explanation:
        'Grade I is 0.2–1 mm horizontal mobility, Grade II exceeds 1 mm horizontally, and Grade III involves vertical mobility/depression in the socket.',
    },
    {
      id: 'l7-q2',
      prompt: 'In Situation II (increased PDL width + reduced alveolar bone height without active progressive widening), what is the primary treatment?',
      options: [
        { id: 'a', label: 'Immediate extraction' },
        { id: 'b', label: 'Occlusal adjustment / elimination of excessive horizontal forces' },
        { id: 'c', label: 'No occlusal therapy; place a cross-arch bridge only' },
        { id: 'd', label: 'Subgingival CHX chip placement alone' },
      ],
      correctOptionId: 'b',
      explanation:
        'In Situation II, eliminating excessive occlusal forces via occlusal adjustment allows bone apposition, normalizes PDL width, and stabilizes the tooth.',
    },
    {
      id: 'l7-q3',
      prompt: 'When is physiological tooth mobility greatest during a 24-hour cycle, and why?',
      options: [
        { id: 'a', label: 'Late evening due to daytime chewing' },
        { id: 'b', label: 'On arising in the morning due to slight extrusion during sleep with limited occlusal contact' },
        { id: 'c', label: 'Midday after lunch due to salivary flow' },
        { id: 'd', label: 'Mobility remains completely constant over 24 hours' },
      ],
      correctOptionId: 'b',
      explanation:
        'Physiological mobility is greatest on arising in the morning from slight tooth extrusion during sleep and progressively decreases during waking hours due to chewing and swallowing intrusion forces.',
    },
  ],
};
