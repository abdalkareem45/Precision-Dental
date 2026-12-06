import type { LectureMeta } from '../types/lecture';

export const LECTURES_META: LectureMeta[] = [
  {
    id: 'lec-11-12',
    shortLabel: 'Lec 11–12',
    lectureNumber: 'Lecture 11 & 12 (Source Handout: Lec 3–4)',
    title: 'Ulcerative, Vesicular & Bullous Lesions',
    lecturer: 'Prof. Dr. Ameena Ryhan',
    sourceFile: '11_and_12_9bc03851.pdf',
    summary:
      'Explore immune-mediated mucocutaneous blistering cleavage planes (Pemphigus Vulgaris vs Pemphigoid vs EBA), Recurrent Aphthous Stomatitis subtypes, Behçet syndrome vasculitis, and solitary traumatic, vascular, and infectious oral ulcers.',
    objectives: [
      'Differentiate intraepithelial suprabasilar acantholysis (DSG3/DSG1) from subepithelial basement membrane cleavage (BP180, BP230, Type VII collagen).',
      'Classify Recurrent Aphthous Stomatitis (minor, major, herpetiform, severe minor) by morphology, healing timeline, and systemic associations.',
      'Select perilesional advancing-edge biopsy sites for accurate H&E and Direct Immunofluorescence (DIF) interpretation.',
      'Identify drug-safety monitoring (dapsone G6PD/methemoglobinemia, thalidomide REMS) and solitary ulcer red flags (SCC, Necrotizing Sialometaplasia, GCA).',
    ],
    sandbox3dTitles: [
      '3D Epithelial Cleavage & DIF Plane Simulator',
      '3D Oral Mucosa Ulcerative & Bullous Site Atlas',
    ],
    sandbox2dTitles: [
      'RAS Subtype & 42-Day Healing Timeline Lab',
      'Perilesional Biopsy & DIF Pattern Selector',
      'Therapeutic Ladder & Dapsone / REMS Safety Lab',
      'Behçet Criteria & Solitary Ulcer Red-Flag Triage',
    ],
    quiz: [
      {
        id: 'u1',
        prompt: 'Which cleavage plane and DIF pattern characterize Pemphigus Vulgaris?',
        options: [
          { id: 'a', text: 'Subepithelial split at lamina lucida with linear IgG/C3' },
          { id: 'b', text: 'Intraepithelial suprabasilar acantholysis with intercellular IgG ("fishnet")' },
          { id: 'c', text: 'Deep dermal collagen VII split with linear IgA' },
          { id: 'd', text: 'Submucosal salivary gland lobular infarction' },
        ],
        correctOptionId: 'b',
        explanation:
          'Pemphigus vulgaris targets desmogleins (DSG3/DSG1), causing suprabasilar acantholysis and an intercellular chicken-wire IgG pattern on DIF.',
      },
      {
        id: 'u2',
        prompt: 'Before initiating dapsone for Mucous Membrane Pemphigoid, which laboratory check is essential?',
        options: [
          { id: 'a', text: 'Serum PSA and fasting lipid panel' },
          { id: 'b', text: 'G6PD screening and baseline CBC for hemolysis / methemoglobinemia' },
          { id: 'c', text: 'Serum amylase and lipase' },
          { id: 'd', text: 'Thyroid RAIU uptake scan' },
        ],
        correctOptionId: 'b',
        explanation:
          'Dapsone oxidizes Fe2+ to Fe3+ (methemoglobinemia) and causes severe hemolysis in G6PD-deficient patients.',
      },
      {
        id: 'u3',
        prompt: 'Which oral finding best distinguishes Recurrent Aphthous Stomatitis from HSV recrudescence?',
        options: [
          { id: 'a', text: 'RAS forms persistent clusters of small vesicles on keratinized attached gingiva' },
          { id: 'b', text: 'RAS typically spares keratinized palatal/gingival mucosa and heals without scarring in minor form' },
          { id: 'c', text: 'RAS always requires positive Nikolsky sign' },
          { id: 'd', text: 'RAS lesions show positive pathergy test in 100% of cases' },
        ],
        correctOptionId: 'b',
        explanation:
          'Classic RAS favors movable non-keratinized mucosa (labial, buccal, floor of mouth, ventral tongue), whereas recurrent intraoral HSV favors keratinized gingiva/hard palate.',
      },
      {
        id: 'u4',
        prompt: 'Why should an incisional biopsy for suspected vesiculobullous disease be taken from the perilesional edge rather than the ulcer center?',
        options: [
          { id: 'a', text: 'The ulcer center contains intact epithelium that obscures inflammation' },
          { id: 'b', text: 'The ulcer center has lost its surface epithelium, preventing histologic localization of the split and DIF binding' },
          { id: 'c', text: 'The ulcer center gives false positive anti-DSG3 titers' },
          { id: 'd', text: 'Perilesional tissue heals without sutures' },
        ],
        correctOptionId: 'b',
        explanation:
          'Diagnostic evaluation requires attached epithelium at the advancing margin so pathologists can see where separation occurs and perform DIF.',
      },
    ],
    references: [
      'Ryhan A. Ulcerative, Vesicular, and Bullous Lesions (Oral Medicine Lecture 3 & 4 / File 11–12).',
      'Burket’s Oral Medicine classification frameworks referenced in handout.',
    ],
  },
  {
    id: 'lec-12',
    shortLabel: 'Lec 12',
    lectureNumber: 'Lecture 12 (Source Handout: Lec 7)',
    title: 'Temporomandibular Joint Disorders',
    lecturer: 'Prof. Dr. Fawaz Al-Aswad',
    sourceFile: '12_4cbe5ae2.pdf',
    summary:
      'Master TMJ synovial compartmental mechanics (lower rotation vs upper translation), internal derangements (DDwR vs DDwoR closed lock vs open lock), occlusal & systemic arthritides, MRI/CBCT imaging selection, and arthrocentesis lavage.',
    objectives: [
      'Separate lower compartment condylar rotation from upper compartment disc-condyle translation during jaw opening.',
      'Distinguish Disc Displacement with Reduction (11:30 click) from Disc Displacement without Reduction (<40 mm closed lock) and Hypermobility.',
      'Correlate occlusal predisposing factors (open bite, >6–7 mm overjet, >4 mm RCP–ICP slide, ≥5 missing posterior teeth) with joint loading.',
      'Select appropriate imaging (MRI for disc/effusion vs CBCT/CT for osseous changes) and step through conservative-to-arthrocentesis care.',
    ],
    sandbox3dTitles: [
      '3D TMJ Kinematics & Disc Displacement Simulator',
      '3D Bilateral Condyle & Occlusal Instability Explorer',
    ],
    sandbox2dTitles: [
      'RDC/TMD Opening Path & Click/Crepitus Waveform Lab',
      'Interactive TMJ Diagnostic Triage Flowchart',
      'OPG vs CT vs CBCT vs MRI vs US Comparator',
      'Occlusal Splint Mechanics & 2-Needle Arthrocentesis Lab',
    ],
    quiz: [
      {
        id: 't1',
        prompt: 'Which TMJ compartment mediates pure hinge rotation vs anterior sliding translation?',
        options: [
          { id: 'a', text: 'Upper compartment = rotation; Lower compartment = translation' },
          { id: 'b', text: 'Lower compartment (condyle–disc) = rotation; Upper compartment (disc–fossa) = translation' },
          { id: 'c', text: 'Both compartments perform equal rotation only' },
          { id: 'd', text: 'Retrodiscal tissue performs active bony translation' },
        ],
        correctOptionId: 'b',
        explanation:
          'The biconcave avascular disc divides the TMJ into a lower rotational compartment and an upper translational gliding compartment.',
      },
      {
        id: 't2',
        prompt: 'Which clinical presentation matches Disc Displacement without Reduction (DDwoR) with limited opening?',
        options: [
          { id: 'a', text: 'Painful reciprocal opening and closing click with 48 mm opening' },
          { id: 'b', text: 'Sudden loss of click, closed lock with opening <40 mm, and deflection toward the affected side' },
          { id: 'c', text: 'Inability to close the mouth after yawning (condyle locked anterior to eminence)' },
          { id: 'd', text: 'Bilateral painless crepitus with 52 mm opening' },
        ],
        correctOptionId: 'b',
        explanation:
          'In acute closed lock (DDwoR), the anterior disc blocks condylar translation, silencing the prior click and limiting interincisal opening below 40 mm.',
      },
      {
        id: 't3',
        prompt: 'Which imaging modality is the gold standard for evaluating articular disc position and joint effusion?',
        options: [
          { id: 'a', text: 'Panoramic radiograph (OPG)' },
          { id: 'b', text: 'Magnetic Resonance Imaging (MRI) in open and closed mouth views' },
          { id: 'c', text: 'Transcranial plain film' },
          { id: 'd', text: 'Conventional sialography' },
        ],
        correctOptionId: 'b',
        explanation:
          'MRI provides superior soft-tissue contrast to visualize the fibrocartilaginous disc (normal ~12 o’clock vs displaced ~11:30 or anterior) and joint fluid.',
      },
      {
        id: 't4',
        prompt: 'Which occlusal metric is listed as a predisposing/contributing factor in the TMJ lecture handout?',
        options: [
          { id: 'a', text: 'Overjet > 6–7 mm or RCP–ICP slide > 4 mm or ≥ 5 missing posterior teeth' },
          { id: 'b', text: 'Overjet of 2 mm and full posterior Class I support' },
          { id: 'c', text: 'Presence of third molars in full occlusion' },
          { id: 'd', text: 'Maxillary diastema of 1 mm' },
        ],
        correctOptionId: 'a',
        explanation:
          'The lecture highlights open bite, overjet >6–7 mm, RCP/ICP slides >4 mm, unilateral lingual crossbite, and ≥5 missing posterior teeth.',
      },
    ],
    references: [
      'Al-Aswad F. Temporomandibular Joint (Oral Medicine Lecture 7 / File 12).',
      'RDC/TMD internal derangement and imaging guidelines summarized in lecture handout.',
    ],
  },
  {
    id: 'lec-13',
    shortLabel: 'Lec 13',
    lectureNumber: 'Lecture 13 (Source Handout: Lab Tests)',
    title: 'Laboratory Tests: Endocrine, Hepatic & Renal',
    lecturer: 'Prof. Dr. Fawaz Al-Aswad',
    sourceFile: '13_5a091e97.pdf',
    summary:
      'Interpret glycemic panels (FPG, HbA1c, OGTT, RPG, gestational screening), pituitary-thyroid feedback loops (TSH, Free T4, T3, antibodies), liver enzymes and jaundice thresholds (ALT/AST/ALP/Bilirubin ≥3.0), viral hepatitis A–D serology, and renal eGFR/electrolytes.',
    objectives: [
      'Apply diagnostic cutoffs for FPG, HbA1c, OGTT, and RPG while recognizing conditions like anemia that distort HbA1c.',
      'Distinguish hyperthyroidism, primary hypothyroidism, and secondary pituitary hypothyroidism using TSH and Free T4.',
      'Decode Hepatitis B serologic combinations (HBsAg, HBcAb IgM/total, HBeAg, HBsAb) and needlestick risk.',
      'Evaluate hepatocyte vs cholestatic injury (ALT vs ALP, bilirubin ≥3.0 mg/dL jaundice) and renal filtration (eGFR <60 mL/min).',
    ],
    sandbox3dTitles: [
      '3D Pituitary–Thyroid Feedback & Binding Axis',
      '3D Viral Hepatitis Virion & Nephron Filtration Lab',
    ],
    sandbox2dTitles: [
      'Glycemic Threshold & HbA1c Confounder Simulator',
      'Thyroid Panel & Estrogen/TBG Trap Interpreter',
      'Viral Hepatitis A/B/C/D Serology Decoder',
      'Liver Enzyme (ALT/AST/ALP/PT) & Renal eGFR Checker',
    ],
    quiz: [
      {
        id: 'l1',
        prompt: 'What fasting plasma glucose (FPG) and HbA1c values define diabetes mellitus vs prediabetes?',
        options: [
          { id: 'a', text: 'Diabetes: FPG ≥126 mg/dL or HbA1c ≥6.5%; Prediabetes: FPG 100–125 or HbA1c 5.7–6.4%' },
          { id: 'b', text: 'Diabetes: FPG ≥99 mg/dL or HbA1c ≥5.0%' },
          { id: 'c', text: 'Diabetes: FPG ≥200 mg/dL only; HbA1c is never diagnostic' },
          { id: 'd', text: 'Prediabetes: FPG 70–99 mg/dL and HbA1c <5.7%' },
        ],
        correctOptionId: 'a',
        explanation:
          'FPG ≤99 mg/dL is normal, 100–125 mg/dL is prediabetes, and ≥126 mg/dL indicates diabetes; HbA1c ≥6.5% indicates diabetes (target <7% reduces microvascular complications).',
      },
      {
        id: 'l2',
        prompt: 'A patient presents with elevated TSH and low Free T4. What is the most likely thyroid pattern?',
        options: [
          { id: 'a', text: 'Primary hyperthyroidism' },
          { id: 'b', text: 'Primary hypothyroidism (thyroid gland failure with intact pituitary feedback)' },
          { id: 'c', text: 'Secondary (pituitary) hypothyroidism' },
          { id: 'd', text: 'Euthyroid state' },
        ],
        correctOptionId: 'b',
        explanation:
          'When the thyroid fails to produce adequate T4, pituitary negative feedback decreases and TSH rises (high TSH, low T4 = primary hypothyroidism).',
      },
      {
        id: 'l3',
        prompt: 'Which serum bilirubin level typically produces clinically visible jaundice?',
        options: [
          { id: 'a', text: '0.5 mg/dL or higher' },
          { id: 'b', text: '1.0 mg/dL or higher' },
          { id: 'c', text: '3.0 mg/dL or higher' },
          { id: 'd', text: '12.0 mg/dL only' },
        ],
        correctOptionId: 'c',
        explanation:
          'Tissue bilirubin deposition causing clinical jaundice typically indicates serum bilirubin ≥3.0 mg/dL.',
      },
      {
        id: 'l4',
        prompt: 'Which HBV profile indicates successful immunity following Hepatitis B vaccination (without prior infection)?',
        options: [
          { id: 'a', text: 'HBsAg (+), Anti-HBc IgM (+), Anti-HBs (-)' },
          { id: 'b', text: 'HBsAg (-), Anti-HBc Total (-), Anti-HBs (+)' },
          { id: 'c', text: 'HBsAg (+), HBeAg (+), Anti-HBs (-)' },
          { id: 'd', text: 'HBsAg (-), Anti-HBc Total (+), Anti-HBs (+)' },
        ],
        correctOptionId: 'b',
        explanation:
          'Vaccination induces protective Anti-HBs antibodies without Anti-HBc core antibodies or HBsAg.',
      },
    ],
    references: [
      'Al-Aswad F. Laboratory Tests: Diabetes, Thyroid, Liver, Viral Hepatitis & Kidney Function (File 13).',
    ],
  },
  {
    id: 'lec-15',
    shortLabel: 'Lec 15',
    lectureNumber: 'Lecture 15 (Source Handout: Hematology & Biopsy)',
    title: 'Hematological Exam & Diagnostic Biopsy',
    lecturer: 'Prof. Dr. Fawaz Al-Aswad',
    sourceFile: '15_fc1f2612.txt',
    summary:
      'Visualize the Complete Blood Count (WBC 5-part differential, RBC indices, Hemoglobin, Hematocrit, Reticulocytes), Platelets & coagulation cascade (vWD, Hemophilia VIII/XI/XII, PT/INR/Warfarin), and diagnostic biopsy/FNA cytology & chromosome CGH principles.',
    objectives: [
      'Connect WBC differential lineages (neutrophils, lymphocytes, monocytes, eosinophils, basophils) to infection, allergy, and hematologic disease.',
      'Classify anemia and polycythemia drivers across blood loss, iron/B12/folate deficiency, thalassemia, hemolysis, and marrow pathology.',
      'Differentiate primary platelet-vWF hemostasis from secondary coagulation cascade disorders (Factor VIII/XI/XII, Warfarin PT/INR).',
      'Select FNA cytology vs excisional/incisional biopsy—recognizing why incisional biopsy is contraindicated in pleomorphic adenoma.',
    ],
    sandbox3dTitles: [
      '3D Blood Cell Lineage & Morphology Vessel Explorer',
      '3D Primary Platelet Plug & Fibrin Coagulation Simulator',
    ],
    sandbox2dTitles: [
      'CBC 5-Part WBC Differential & Infection Pattern Lab',
      'Anemia, RDW & Reticulocyte Mechanism Classifier',
      'Hemostasis Cascade & PT/INR/Warfarin Safety Lab',
      'Oral Biopsy, FNA Cytology & CGH Selector',
    ],
    quiz: [
      {
        id: 'h1',
        prompt: 'Why is an incisional biopsy generally contraindicated when a parotid or palatal mass is suspected to be a pleomorphic adenoma?',
        options: [
          { id: 'a', text: 'Pleomorphic adenoma is always purely cystic and collapses' },
          { id: 'b', text: 'Breaching the capsule risks tumor cell seeding and high local recurrence; FNA cytology is preferred preoperatively' },
          { id: 'c', text: 'Pleomorphic adenoma converts to lymphoma upon air exposure' },
          { id: 'd', text: 'Incisional biopsy causes methemoglobinemia' },
        ],
        correctOptionId: 'b',
        explanation:
          'Recovered Lecture 15 p.21 highlights that FNA draws fluid/cells for smear diagnosis, while incisional biopsy is contraindicated in pleomorphic adenoma due to seeding/recurrence risk.',
      },
      {
        id: 'h2',
        prompt: 'Which combination represents Primary Hemostasis vs Secondary Hemostasis?',
        options: [
          { id: 'a', text: 'Primary = vWF + platelet adhesion/aggregation; Secondary = fibrin clot via Factors VIII, XI, XII, fibrinogen & PT/INR pathway' },
          { id: 'b', text: 'Primary = Warfarin inhibition of Vitamin K; Secondary = RBC osmotic fragility' },
          { id: 'c', text: 'Primary = neutrophil margination; Secondary = eosinophil degranulation' },
          { id: 'd', text: 'Primary = hemoglobin oxygenation; Secondary = reticulocyte release' },
        ],
        correctOptionId: 'a',
        explanation:
          'Primary hemostasis forms the initial platelet-vWF plug; secondary hemostasis stabilizes it with a cross-linked fibrin mesh.',
      },
      {
        id: 'h3',
        prompt: 'What does an elevated reticulocyte count typically indicate when evaluating anemia?',
        options: [
          { id: 'a', text: 'Complete bone marrow aplasia' },
          { id: 'b', text: 'Active compensatory bone marrow erythropoiesis (e.g., acute blood loss or hemolysis)' },
          { id: 'c', text: 'Warfarin overdose' },
          { id: 'd', text: 'Acute bacterial leukocytosis' },
        ],
        correctOptionId: 'b',
        explanation:
          'Reticulocytes are immature RBCs released from bone marrow; elevated counts reflect marrow compensation during hemolysis or hemorrhage.',
      },
      {
        id: 'h4',
        prompt: 'Which laboratory test standardizes Prothrombin Time (PT) to monitor patients taking warfarin before oral surgery?',
        options: [
          { id: 'a', text: 'ESR (Erythrocyte Sedimentation Rate)' },
          { id: 'b', text: 'INR (International Normalized Ratio)' },
          { id: 'c', text: 'Serum Alkaline Phosphatase (ALP)' },
          { id: 'd', text: 'RDW (Red Cell Distribution Width)' },
        ],
        correctOptionId: 'b',
        explanation:
          'INR standardizes Prothrombin Time across thromboplastin reagents for monitoring extrinsic-pathway vitamin K antagonists like warfarin.',
      },
    ],
    references: [
      'Al-Aswad F. The Hematological Examination, Bleeding Disorders, FNA Cytology & CGH (File 15).',
    ],
    limitationsNote:
      'Because uploaded file 15_fc1f2612.txt contained partial PDF stream encoding loss, specific diagnostic reference ranges and numeric cutoffs should be verified against your institution’s hematology lab sheet rather than inferred from simplified educational bands.',
  },
  {
    id: 'lec-16-17',
    shortLabel: 'Lec 16–17',
    lectureNumber: 'Lecture 16 & 17 (Source Handout: Orofacial Pain)',
    title: 'Orofacial Pain',
    lecturer: 'Prof. Dr. Fawaz Al-Aswad',
    sourceFile: '16_and_17_8242a562.pdf',
    summary:
      'Trace the 5-phase pain pathway and central sensitization (allodynia vs hyperalgesia), differentiate neuralgias (TN, PTN, GN, HZ/PHN, Ramsay Hunt), Burning Mouth Syndrome, PTTN, neurovascular TACs/migraine, and life/sight-threatening cranial arteritis or cardiac toothache.',
    objectives: [
      'Distinguish transduction, conduction, transmission, spinal enkephalin / brainstem endorphin modulation, and cortical perception.',
      'Differentiate Classical TN (SCA neurovascular compression, latency, refractory period) from GN (CN IX syncope), Ramsay Hunt (CN VII), BMS, and PTTN.',
      'Compare Cluster Headache (90-min REM, restless, O2 + SC sumatriptan), Paroxysmal Hemicrania (24h indomethacin), and Migraine (2–3 mm/min CSD, CGRP).',
      'Recognize non-odontogenic emergencies: Temporal Arteritis (ESR 50–100, 50% blindness risk, prednisone 40–60 mg/d) and Cardiac Toothache.',
    ],
    sandbox3dTitles: [
      '3D Trigeminal SCA Compression & Cranial Nerve Trigger Map',
      '3D Ascending Nociception & Enkephalin/Endorphin Circuit',
    ],
    sandbox2dTitles: [
      'Paroxysmal vs Continuous Neuropathic Profiler',
      'Cluster, Paroxysmal Hemicrania & Migraine Aura Lab',
      'Non-Odontogenic Red-Flag Triage (GCA / Cardiac / Sinus)',
      'Carbamazepine, Antiviral (<72h) & BMS Drug Lab',
    ],
    quiz: [
      {
        id: 'p1',
        prompt: 'Which diagnostic triad differentiates Trigeminal Neuralgia from Atypical Facial Pain?',
        options: [
          { id: 'a', text: 'Constant bilateral dull ache crossing anatomical boundaries after RCT' },
          { id: 'b', text: 'Brief shooting electric shocks (<2 min), focal trigger zones, and a post-attack refractory period' },
          { id: 'c', text: 'Progressive throbbing pain worse when bending forward' },
          { id: 'd', text: 'Continuous burning of the anterior 2/3 tongue with metallic dysgeusia' },
        ],
        correctOptionId: 'b',
        explanation:
          'Classical TN features brief paroxysmal electric attacks (<2 min), cutaneous/mucosal trigger zones (often maxillary canine or mandibular mental), latency, and a refractory period.',
      },
      {
        id: 'p2',
        prompt: 'Why must high-dose systemic corticosteroids (prednisone 40–60 mg/d) be initiated immediately when Cranial (Temporal) Arteritis is suspected?',
        options: [
          { id: 'a', text: 'To prevent irreversible blindness (which occurs in up to 50% of untreated cases)' },
          { id: 'b', text: 'To abort a trigeminal neuralgia trigger zone' },
          { id: 'c', text: 'To dissolve a salivary stone in Wharton’s duct' },
          { id: 'd', text: 'To treat acute maxillary sinusitis' },
        ],
        correctOptionId: 'a',
        explanation:
          'Cranial arteritis (>50 yrs, jaw claudication, tender temporal artery, ESR 50–100) carries a 50% risk of permanent vision loss; steroids start immediately.',
      },
      {
        id: 'p3',
        prompt: 'Which Trigeminal Autonomic Cephalalgia shows a rapid, diagnostic response to indomethacin within 24 hours?',
        options: [
          { id: 'a', text: 'Cluster headache' },
          { id: 'b', text: 'Paroxysmal hemicrania (PH)' },
          { id: 'c', text: 'Classic migraine with visual aura' },
          { id: 'd', text: 'Pretrigeminal neuralgia' },
        ],
        correctOptionId: 'b',
        explanation:
          'Paroxysmal hemicrania (8–30 attacks/24h lasting 2–30 min in V1 with autonomic signs) responds dramatically to indomethacin (75–150 mg) within 24 hours.',
      },
      {
        id: 'p4',
        prompt: 'Within what window from rash onset should oral antivirals (acyclovir/famciclovir) begin in acute Herpes Zoster to reduce PHN risk?',
        options: [
          { id: 'a', text: 'Within 72 hours' },
          { id: 'b', text: 'After 3 months' },
          { id: 'c', text: 'Only after scars heal' },
          { id: 'd', text: 'Only when pain persists >1 year' },
        ],
        correctOptionId: 'a',
        explanation:
          'Initiating antivirals within 72 hours of rash onset reduces rash duration, acute pain severity, and the incidence of post-herpetic neuralgia (especially in patients >50 years).',
      },
    ],
    references: [
      'Al-Aswad F. Orofacial Pain Lectures 1 & 2 (File 16–17).',
    ],
  },
  {
    id: 'lec-18-19',
    shortLabel: 'Lec 18–19',
    lectureNumber: 'Lecture 18 & 19 (Source Handout: Salivary Glands)',
    title: 'Salivary Gland Diseases',
    lecturer: 'Prof. Dr. Fawaz Al-Aswad',
    sourceFile: '18_and_19_baba599a.pdf',
    summary:
      'Examine major & minor salivary ductal anatomy, sialolithiasis in Wharton’s duct (80–90%), mucocele vs ranula recurrence rates, necrotizing sialometaplasia, xerostomia thresholds (RT >24–26 Gy, RAI 24h sialogogue rule), imaging contraindications, mumps vs bacterial sialadenitis, and tumors/Frey’s syndrome.',
    objectives: [
      'Explain anatomically why 80–90% of sialoliths occur in the submandibular (Wharton’s) duct.',
      'Select imaging appropriately—identifying acute infection and iodine allergy as contraindications to sialography.',
      'Compare mucocele/ranula recurrence across marsupialization (67%), ranula excision (58%), and sublingual gland removal (1%).',
      'Apply the gland-size malignancy gradient (Parotid ~20% vs Submandibular ~50% vs Sublingual >60% malignant) and Frey’s nerve mechanism.',
    ],
    sandbox3dTitles: [
      '3D Salivary Ductal System & Sialolithiasis Flow Lab',
      '3D Parotid Nerve Traversal, Tumor Risk & Frey’s Explorer',
    ],
    sandbox2dTitles: [
      'Salivary Imaging & Sialography Contraindication Matrix',
      'Mucocele vs Ranula & Surgical Recurrence Lab',
      'Xerostomia, RT (>24–26 Gy) & RAI 24-Hour Delay Simulator',
      'Viral Mumps vs Bacterial Sialadenitis & Palatal Differential',
    ],
    quiz: [
      {
        id: 's1',
        prompt: 'Why do 80–90% of salivary calculi (sialoliths) develop in the submandibular gland and Wharton’s duct?',
        options: [
          { id: 'a', text: 'Purely serous watery secretions and short downward duct' },
          { id: 'b', text: 'Long tortuous upward anti-gravity path, sharp bends, narrower orifice, and viscous alkaline/calcium-rich mucoid saliva' },
          { id: 'c', text: 'Absence of myoepithelial cells' },
          { id: 'd', text: 'Direct exposure to gastric acid reflux' },
        ],
        correctOptionId: 'b',
        explanation:
          'Wharton’s duct ascends against gravity with two sharp bends, a tight papilla, and alkaline calcium/phosphate-rich mixed mucous-serous saliva.',
      },
      {
        id: 's2',
        prompt: 'What is the absolute contraindication to conventional contrast sialography?',
        options: [
          { id: 'a', text: 'Suspected chronic sialolithiasis' },
          { id: 'b', text: 'Active acute salivary gland infection or iodine allergy' },
          { id: 'c', text: 'Age over 50 years' },
          { id: 'd', text: 'History of mucocele on lower lip' },
        ],
        correctOptionId: 'b',
        explanation:
          'Retrograde dye injection during acute sialadenitis can rupture inflamed acini and spread infection; iodine allergy also contraindicates iodinated contrast.',
      },
      {
        id: 's3',
        prompt: 'Which surgical approach yields the lowest recurrence rate (~1%) for a plunging or floor-of-mouth ranula?',
        options: [
          { id: 'a', text: 'Simple needle aspiration' },
          { id: 'b', text: 'Marsupialization alone (67% recurrence)' },
          { id: 'c', text: 'Excision of the ranula wall only (58% recurrence)' },
          { id: 'd', text: 'Excision of the offending sublingual gland' },
        ],
        correctOptionId: 'd',
        explanation:
          'Removing the underlying sublingual gland eliminates continued extravasation, dropping recurrence from 58–67% down to ~1%.',
      },
      {
        id: 's4',
        prompt: 'After radioactive iodine (131I) therapy, why should sialogogues (e.g., lemon drops) be delayed for >24 hours?',
        options: [
          { id: 'a', text: 'Early sialogogue stimulation increases salivary blood flow and concentrates more 131I inside the gland, worsening radiation sialadenitis' },
          { id: 'b', text: 'Lemon drops neutralize 131I thyroid uptake' },
          { id: 'c', text: 'Saliva stops flowing permanently after 1 hour' },
          { id: 'd', text: 'It prevents Stafne bone defect' },
        ],
        correctOptionId: 'a',
        explanation:
          'Per Lecture 18–19, stimulating salivary flow during the first 24 hours after 131I draws higher isotope load into ductal/acinar cells, increasing parenchymal damage.',
      },
    ],
    references: [
      'Al-Aswad F. Salivary Gland Diseases Lectures 1 & 2 (File 18–19).',
    ],
  },
  {
    id: 'lec-20',
    shortLabel: 'Lec 20',
    lectureNumber: 'Lecture 20 (Source Handout: Lec 1)',
    title: 'Pigmented Lesions of the Oral Mucosa',
    lecturer: 'Prof. Dr. Ameena Ryhan',
    sourceFile: '20_6d68ea00.pdf',
    summary:
      'Analyze endogenous (hemoglobin, hemosiderin, eumelanin/pheomelanin) vs exogenous oral pigmentations using diascopy, dermoscopy, histological depth mapping, focal ABCDE melanoma red flags, and diffuse physiologic/drug/smoker melanosis profiles.',
    objectives: [
      'Differentiate hemoglobin/hemosiderin vs eumelanin/pheomelanin vs exogenous foreign-body pigmentation across tissue layers.',
      'Use diascopy to separate blanching intravascular hemangiomas from non-blanching purpura, melanocytic lesions, and amalgam tattoos.',
      'Distinguish benign focal lesions (freckle, melanotic macule, reactive melanoacanthoma, nevus) from Oral Malignant Melanoma (ABCDE, 1/3 amelanotic).',
      'Separate benign Smoker’s Melanosis (anterior labial gingiva) from premalignant betel-nut Oral Submucous Fibrosis and drug/endocrine causes.',
    ],
    sandbox3dTitles: [
      '3D Mucosal Melanogenesis & Pigment Depth Layer Explorer',
      '3D Oral & Perioral Pigmentation Predilection Atlas',
    ],
    sandbox2dTitles: [
      'Diascopy Blanching & Dermoscopy Clinical Lab',
      'ABCDE Oral Melanoma & Radial/Vertical Growth Screener',
      'Diffuse Pigmentation: Physiologic, Smoker, Betel & Drug Lab',
      'Endogenous vs Exogenous Diagnostic Classifier',
    ],
    quiz: [
      {
        id: 'm1',
        prompt: 'What happens during diascopy when a glass slide is pressed firmly over an intravascular hemangioma vs an amalgam tattoo or melanotic macule?',
        options: [
          { id: 'a', text: 'Hemangioma blanches (turns pale) as blood empties; melanotic macule and amalgam tattoo do not blanch' },
          { id: 'b', text: 'Amalgam tattoo blanches rapidly; hemangioma darkens' },
          { id: 'c', text: 'Both blanch completely' },
          { id: 'd', text: 'Diascopy induces instant spontaneous regression' },
        ],
        correctOptionId: 'a',
        explanation:
          'Pressure forces intravascular blood out of vascular malformations/hemangiomas (blanching), whereas extravasated blood (hematoma/petechiae), melanin, and metallic amalgam remain unchanged.',
      },
      {
        id: 'm2',
        prompt: 'Which oral sites account for the majority of intraoral Malignant Melanoma cases, and what percentage can be amelanotic?',
        options: [
          { id: 'a', text: 'Ventral tongue #1; 0% amelanotic' },
          { id: 'b', text: 'Hard palate #1 and maxillary gingiva #2; approximately one-third (1/3) are amelanotic' },
          { id: 'c', text: 'Soft palate #1; 95% amelanotic' },
          { id: 'd', text: 'Floor of mouth #1; always blue' },
        ],
        correctOptionId: 'b',
        explanation:
          'Oral malignant melanoma shows a strong predilection for the hard palate (#1) and maxillary gingiva (#2), and up to one-third present without visible melanin.',
      },
      {
        id: 'm3',
        prompt: 'Which statement accurately describes Oral Melanoacanthoma?',
        options: [
          { id: 'a', text: 'Slow-growing malignant tumor requiring radical maxillectomy' },
          { id: 'b', text: 'Reactive benign lesion with rapid onset (~50% buccal mucosa in Black females) and full-thickness dendritic melanocytes that may regress after biopsy' },
          { id: 'c', text: 'Drug-induced pigmentation exclusive to chloroquine' },
          { id: 'd', text: 'Vascular ecchymosis caused by trauma' },
        ],
        correctOptionId: 'b',
        explanation:
          'Oral melanoacanthoma is a benign reactive proliferation of dendritic melanocytes throughout an acanthotic/spongiotic epithelium that frequently resolves following incisional biopsy.',
      },
      {
        id: 'm4',
        prompt: 'Which distinction between Smoker’s Melanosis and Betel-Nut Oral Submucous Fibrosis is clinically critical?',
        options: [
          { id: 'a', text: 'Smoker’s melanosis is not considered preneoplastic, whereas betel-nut oral submucous fibrosis is premalignant' },
          { id: 'b', text: 'Smoker’s melanosis occurs exclusively with smokeless snuff' },
          { id: 'c', text: 'Betel-nut fibrosis only affects the lower lip vermilion' },
          { id: 'd', text: 'Both carry 100% 5-year malignant transformation' },
        ],
        correctOptionId: 'a',
        explanation:
          'Smoker’s melanosis on the anterior labial gingiva is reactive and not preneoplastic (reversing after smoking cessation), unlike betel-nut-induced oral submucous fibrosis.',
      },
    ],
    references: [
      'Ryhan A. Pigmented Lesions of the Oral Mucosa (Lecture 1 / File 20).',
    ],
  },
];
