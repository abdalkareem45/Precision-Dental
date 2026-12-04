import { LectureMeta } from '../types/lecture';

export const LECTURES_DATA: LectureMeta[] = [
  {
    id: 'lecture-10',
    number: 10,
    shortLabel: 'Lec 10 · Laser & Cryo',
    title: 'Laser and Cryosurgery in Oral & Maxillofacial Surgery',
    subtitle:
      'Explore wavelength-specific chromophore absorption, focused vs. defocused ablation, electrosurgery tissue collateral comparison, OR safety hazards, and rapid freeze-thaw cryonecrosis.',
    lecturer: 'Prof. Dr. Ali Al-Husseini',
    objectives: [
      'Contrast coherent, monochromatic, unidirectional laser physics against ordinary broadband light.',
      'Select surgical lasers by chromophore affinity (water/hydroxyapatite vs. melanin/hemoglobin) and power class.',
      'Apply OR laser safety controls for endotracheal tubes, wavelength eyewear, and HPV-containing surgical plume.',
      'Determine cryoprobe refrigerants, boiling/surface temperatures, and freeze-thaw cycle protocols.',
    ],
    sandboxes3dCount: 2,
    sandboxes2dCount: 3,
    quiz: [
      {
        id: 'l10-q1',
        prompt:
          'Which laser wavelength demonstrates the highest affinity for water and hydroxyapatite, making it ideal for hard-tissue cavity preparation and apicoectomy?',
        options: [
          { id: 'a', label: 'A', text: 'Argon laser (488–515 nm)' },
          { id: 'b', label: 'B', text: 'Erbium wavelengths (Er:YAG 2940 nm / Er,Cr:YSGG 2780 nm)' },
          { id: 'c', label: 'C', text: 'Diode laser (650–950 nm)' },
          { id: 'd', label: 'D', text: 'Helium-Neon laser (633 nm)' },
        ],
        correctOptionId: 'b',
        explanation:
          'Erbium wavelengths (Er:YAG 2940 nm and Waterlase Er,Cr:YSGG 2780 nm) have high affinity for hydroxyapatite and water, making them the lasers of choice for dental hard tissues and peri-implantitis without disturbing titanium.',
        sourceNote: 'Lecture 10, pages 2–4 (High-energy lasers & Table)',
      },
      {
        id: 'l10-q2',
        prompt:
          'How many cell layers are typically damaged by an electrosurgical scalpel compared with a Diode laser?',
        options: [
          { id: 'a', label: 'A', text: 'Electrosurgery 2–5 layers vs. Diode 200–400 layers' },
          { id: 'b', label: 'B', text: 'Electrosurgery 200–400 layers vs. Diode maximum 2–5 layers' },
          { id: 'c', label: 'C', text: 'Both damage roughly 50–100 cell layers' },
          { id: 'd', label: 'D', text: 'Electrosurgery targets specific chromophores only' },
        ],
        correctOptionId: 'b',
        explanation:
          'Electrosurgery is nonspecific and damages a minimum of 200–400 cell layers, whereas a Diode laser damages a maximum of 2–5 cell layers, permitting faster healing.',
        sourceNote: 'Lecture 10, page 3',
      },
      {
        id: 'l10-q3',
        prompt:
          'Why are malignant and premalignant lesions generally NOT recommended for routine definitive cryosurgery according to the lecture?',
        options: [
          { id: 'a', label: 'A', text: 'Cryosurgery causes severe intraoperative hemorrhage' },
          {
            id: 'b',
            label: 'B',
            text: 'The whole lesion is unavailable for histopathologic study and dysplastic/tumor growth may be potentiated',
          },
          { id: 'c', label: 'C', text: 'Liquid nitrogen cannot freeze below 0 °C' },
          { id: 'd', label: 'D', text: 'Cryoprobes cannot touch mucosal surfaces' },
        ],
        correctOptionId: 'b',
        explanation:
          'Cryosurgery leaves no intact specimen for histopathology, makes extent of destruction hard to assess, and dysplastic changes or tumor growth may be accelerated after cryotherapy.',
        sourceNote: 'Lecture 10, page 7 (Disadvantages and complications)',
      },
    ],
  },
  {
    id: 'lecture-11',
    number: 11,
    shortLabel: 'Lec 11 · Maxillary Sinus',
    title: 'Odontogenic Diseases of the Maxillary Sinus',
    subtitle:
      'Visualize pyramidal antral walls, non-dependent ostium drainage, transillumination & Waters 37° imaging, antral cysts, and size-stratified OAC/OAF flap reconstruction.',
    lecturer: 'Prof. Dr. Ali Al-Husseini',
    objectives: [
      'Locate the non-dependent maxillary ostium (two-thirds up the medial wall) and mucociliary beat dynamics.',
      'Differentiate normal antrum, acute/chronic sinusitis, antral pseudocyst, mucocele, and retention cyst clinically and radiographically.',
      'Select OAC/OAF closure based on defect size (<2 mm, 2–5 mm, >5 mm, >10 mm, >15 mm), infection, and timing.',
      'Compare surgical advantages and trade-offs of Buccal Advancement, Buccal Fat Pad, Palatal Rotation, and Tongue flaps.',
    ],
    sandboxes3dCount: 2,
    sandboxes2dCount: 3,
    quiz: [
      {
        id: 'l11-q1',
        prompt:
          'In adults, where does the floor of the maxillary sinus typically lie relative to the floor of the nasal cavity?',
        options: [
          { id: 'a', label: 'A', text: '7 mm above the nasal cavity floor' },
          { id: 'b', label: 'B', text: 'On the exact same horizontal level at all ages' },
          { id: 'c', label: 'C', text: 'Approximately 7 mm below the floor of the nasal cavity' },
          { id: 'd', label: 'D', text: 'Posterior to the pterygomaxillary fissure only' },
        ],
        correctOptionId: 'c',
        explanation:
          'At age 12–13 years the sinus floor is level with the nasal floor; in adults it expands to roughly 7 mm below the nasal floor and pneumatizes further after posterior tooth loss.',
        sourceNote: 'Lecture 11, page 1 (Embryology and Anatomy)',
      },
      {
        id: 'l11-q2',
        prompt:
          'Which surgical closure option is classically indicated for an oroantral defect larger than 10 mm and preserves the buccal vestibule with keratinized mucosa?',
        options: [
          { id: 'a', label: 'A', text: 'Spontaneous healing without intervention' },
          { id: 'b', label: 'B', text: 'Rehrmann buccal advancement flap alone' },
          { id: 'c', label: 'C', text: 'Palatal rotation flap based on the greater palatine artery' },
          { id: 'd', label: 'D', text: 'Gelfoam plug without sutures' },
        ],
        correctOptionId: 'c',
        explanation:
          'The palatal rotation flap uses the robust greater palatine artery, preserves the buccal vestibule (unlike Rehrmann buccal advancement which permanently reduces it in 50% of cases), provides thicker keratinized mucosa, and is recommended for defects >10 mm or failed prior repairs.',
        sourceNote: 'Lecture 11, pages 7–8',
      },
      {
        id: 'l11-q3',
        prompt:
          'Which antral lesion results from serum accumulation under the sinus mucosa, appears in 2–10% of panoramic radiographs, and requires no treatment?',
        options: [
          { id: 'a', label: 'A', text: 'Surgical ciliated cyst (postoperative mucocele)' },
          { id: 'b', label: 'B', text: 'Antral pseudocyst' },
          { id: 'c', label: 'C', text: 'Odontogenic keratocyst' },
          { id: 'd', label: 'D', text: 'Acute pansinusitis empyema' },
        ],
        correctOptionId: 'b',
        explanation:
          'The antral pseudocyst is a non-epithelialized accumulation of serum (not mucus) under sinus mucosa seen in 2–10% of panoramic radiographs; it is of no clinical consequence and often resolves spontaneously.',
        sourceNote: 'Lecture 11, page 5 (Antral cysts)',
      },
    ],
  },
  {
    id: 'lecture-12',
    number: 12,
    shortLabel: 'Lec 12 · Oral Cancer Dx',
    title: 'Oral Cancer: Diagnosis, Staging & Treatment Planning',
    subtitle:
      'Inspect the 7 AJCC oral cavity subsites, Depth of Invasion (DOI) vs. tumor thickness, Cervical Nodal Levels I–VII, SLNB, and AJCC 8th Edition TNM staging.',
    lecturer: 'Dr. Auday M. Al-Anee',
    objectives: [
      'Identify the 7 AJCC oral cavity subsites, boundaries, and major synergistic risk factors (tobacco, betel nut, alcohol, e-cigarettes).',
      'Distinguish Depth of Invasion (DOI) from tumor thickness and evaluate PNI, LVI, POI, and bone invasion.',
      'Map cervical lymph node levels I–VII using surgical and radiographic landmarks (CN XI, hyoid, cricoid, omohyoid, IJV).',
      'Apply AJCC 8th Edition clinical TNM rules including DOI thresholds and Extranodal Extension (ENE).',
    ],
    sandboxes3dCount: 2,
    sandboxes2dCount: 3,
    quiz: [
      {
        id: 'l12-q1',
        prompt:
          'Under the AJCC 8th Edition staging system, how is a 1.8 cm oral cavity SCC with a Depth of Invasion (DOI) of 7 mm (no bone/node/distant spread) classified?',
        options: [
          { id: 'a', label: 'A', text: 'T1 — because greatest diameter is ≤ 2 cm' },
          { id: 'b', label: 'B', text: 'T2 — because tumor ≤ 2 cm with DOI > 5 mm (and ≤ 10 mm)' },
          { id: 'c', label: 'C', text: 'T3 — because DOI > 5 mm automatically makes it T3' },
          { id: 'd', label: 'D', text: 'T4a — because DOI exceeds 5 mm' },
        ],
        correctOptionId: 'b',
        explanation:
          'Per AJCC 8th Edition, T1 requires ≤ 2 cm AND DOI ≤ 5 mm. A tumor ≤ 2 cm with DOI > 5 mm (up to 10 mm) is upstaged to T2.',
        sourceNote: 'Lecture 12, page 13 (AJCC Eighth Edition Clinical Staging System)',
      },
      {
        id: 'l12-q2',
        prompt:
          'Which anatomic structure separates cervical lymph node sublevel IIA from sublevel IIB?',
        options: [
          { id: 'a', label: 'A', text: 'Omohyoid muscle' },
          { id: 'b', label: 'B', text: 'Spinal accessory nerve (CN XI)' },
          { id: 'c', label: 'C', text: 'Anterior belly of the digastric muscle' },
          { id: 'd', label: 'D', text: 'Cricoid cartilage arch' },
        ],
        correctOptionId: 'b',
        explanation:
          'Level II is divided into sublevels IIA and IIB by the spinal accessory nerve (CN XI), which forms the posterior border of IIA and the medial/anterior border of IIB.',
        sourceNote: 'Lecture 12, page 10',
      },
      {
        id: 'l12-q3',
        prompt:
          'What is the effect of clinically overt Extranodal Extension (ENE+) in any metastatic cervical lymph node in AJCC 8th Edition?',
        options: [
          { id: 'a', label: 'A', text: 'It only applies to Level V nodes' },
          { id: 'b', label: 'B', text: 'It classifies nodal status as N3b and upstages the cancer' },
          { id: 'c', label: 'C', text: 'It downgrades N2c to N1' },
          { id: 'd', label: 'D', text: 'It has no effect on clinical staging' },
        ],
        correctOptionId: 'b',
        explanation:
          'AJCC 8th Edition incorporated ENE into clinical and pathologic staging; metastasis in any lymph node(s) with clinically overt ENE (+) is staged as N3b.',
        sourceNote: 'Lecture 12, pages 9 & 14',
      },
    ],
  },
  {
    id: 'lecture-13',
    number: 13,
    shortLabel: 'Lec 13 · Oral Cancer Tx',
    title: 'Oral Cancer Management: Surgery, Radiation, Chemotherapy & Neck Dissection',
    subtitle:
      'Simulate surgical margins & field cancerization, RND/MRND/SND neck dissections, radiotherapy fractionation & DNA breaks, chemotherapy kinetics, and tongue/buccal site nuances.',
    lecturer: 'Dr. Auday M. Al-Anee',
    objectives: [
      'Understand 1–1.5 cm surgical margin mapping, frozen-section limitations, and Slaughter field cancerization.',
      'Compare Radical, Modified Radical (Types I–III), Selective (I–III / I–IV), and Extended neck dissections.',
      'Explain direct vs. indirect radiotherapy DNA damage, Gray/cGy/Rad units, fractionation schedules, and PORT timing.',
      'Differentiate neoadjuvant, adjuvant, and palliative chemotherapy and subsite-specific behavior of tongue vs. buccal SCC.',
    ],
    sandboxes3dCount: 2,
    sandboxes2dCount: 3,
    quiz: [
      {
        id: 'l13-q1',
        prompt:
          'What width of normal tissue beyond the obvious tumor edge is generally considered sufficient when aiming for clear surgical margins in OSCC?',
        options: [
          { id: 'a', label: 'A', text: '1–2 mm' },
          { id: 'b', label: 'B', text: '1–1.5 cm' },
          { id: 'c', label: 'C', text: '4–5 cm' },
          { id: 'd', label: 'D', text: '0.2 cm only if frozen sections are skipped' },
        ],
        correctOptionId: 'b',
        explanation:
          'Most surgeons agree that excision with 1–1.5 cm of normal tissue beyond the obvious tumor edge is generally sufficient to strive for clear margins.',
        sourceNote: 'Lecture 13, page 2',
      },
      {
        id: 'l13-q2',
        prompt:
          'In Modified Radical Neck Dissection (MRND) Type II, how many of the three major nonlymphatic structures (IJV, SCM, CN XI) are preserved?',
        options: [
          { id: 'a', label: 'A', text: 'Zero structures preserved' },
          { id: 'b', label: 'B', text: 'One structure preserved' },
          { id: 'c', label: 'C', text: 'Two structures preserved' },
          { id: 'd', label: 'D', text: 'Only levels I–III are dissected' },
        ],
        correctOptionId: 'c',
        explanation:
          'In the described MRND subdivision, MRND Type I preserves one of the three nonlymphatic structures (CN XI, IJV, or SCM), MRND Type II preserves two structures, and Type III preserves all three.',
        sourceNote: 'Lecture 13, pages 9–10',
      },
      {
        id: 'l13-q3',
        prompt:
          'Up to what percentage of oral tongue cancers with neck metastases can demonstrate "skip" metastases to Level IV?',
        options: [
          { id: 'a', label: 'A', text: '0.5–1%' },
          { id: 'b', label: 'B', text: '10–12%' },
          { id: 'c', label: 'C', text: '45–50%' },
          { id: 'd', label: 'D', text: '85%' },
        ],
        correctOptionId: 'b',
        explanation:
          'Up to 10–12% of tongue cancers with cervical metastases can show skip metastases to Level IV, so extending selective neck dissection to include Level IV should be considered.',
        sourceNote: 'Lecture 13, page 8 (SCC of the Tongue)',
      },
    ],
  },
  {
    id: 'lecture-14',
    number: 14,
    shortLabel: 'Lec 14 · Implants Adv',
    title: 'Dental Implantology: Advanced Placement, Augmentation & Zygomatic Concepts',
    subtitle:
      'Practice immediate postextraction 3D positioning, indirect osteotome vs. open lateral sinus lifts, zygomatic implants, alveolar distraction osteogenesis, GBR, and CBCT guides.',
    lecturer: 'Dr. Auday M. Al-Anee',
    objectives: [
      'Apply immediate implant positioning rules: ≥4 mm apical bone, 3 mm below free gingival margin, 1 mm palatal, and gap management.',
      'Contrast indirect osteotome vs. open lateral window sinus lifts, perforation patching, and zygomatic implants (35–55 mm).',
      'Trace alveolar ridge distraction osteogenesis phases (latency 5–7d, activation 1 mm/day, consolidation 3–4 mo).',
      'Compare GBR barriers (e-PTFE, resorbable, titanium mesh), rhBMP-2, graft sources, and CBCT surgical guides.',
    ],
    sandboxes3dCount: 2,
    sandboxes2dCount: 3,
    quiz: [
      {
        id: 'l14-q1',
        prompt:
          'For immediate postextraction implant placement in the maxillary anterior esthetic zone, where should the implant platform and apex ideally be positioned?',
        options: [
          {
            id: 'a',
            label: 'A',
            text: 'Platform flush with gingival margin, 1 mm facial, 1 mm apical engagement',
          },
          {
            id: 'b',
            label: 'B',
            text: 'Platform 3 mm below free gingival margin, 1 mm palatal to root center, ≥4 mm apex in firm bone',
          },
          {
            id: 'c',
            label: 'C',
            text: 'Platform 6 mm above crestal bone, 2 mm buccal, 2 mm apex engagement',
          },
          {
            id: 'd',
            label: 'D',
            text: 'Directly in the facial socket wall without a surgical guide',
          },
        ],
        correctOptionId: 'b',
        explanation:
          'To obtain initial stability and optimal emergence contour while compensating for facial bone remodeling, ≥4 mm of the apex sits in firm bone, the platform is 3 mm below the free gingival margin, and positioned 1 mm palatal.',
        sourceNote: 'Lecture 14, pages 1–2',
      },
      {
        id: 'l14-q2',
        prompt:
          'During alveolar ridge distraction osteogenesis, what is the standard activation rate after the 5–7 day latency period?',
        options: [
          { id: 'a', label: 'A', text: '0.1 mm per week' },
          { id: 'b', label: 'B', text: 'Approximately 1 mm per day' },
          { id: 'c', label: 'C', text: '5 mm per day' },
          { id: 'd', label: 'D', text: 'Immediate full expansion at surgery' },
        ],
        correctOptionId: 'b',
        explanation:
          'After an initial latency period of 5–7 days, the distractor is gradually activated at approximately 1 mm per day, followed by 3–4 months of healing/consolidation.',
        sourceNote: 'Lecture 14, page 7 (Alveolar Ridge Distraction)',
      },
      {
        id: 'l14-q3',
        prompt:
          'What is the typical length range of a zygomatic implant placed from the maxillary alveolar crest into the body of the zygoma?',
        options: [
          { id: 'a', label: 'A', text: '8–12 mm' },
          { id: 'b', label: 'B', text: '15–20 mm' },
          { id: 'c', label: 'C', text: '35–55 mm' },
          { id: 'd', label: 'D', text: '75–90 mm' },
        ],
        correctOptionId: 'c',
        explanation:
          'Zygomatic implants are extremely long (35 to 55 mm), traversing the maxillary sinus after membrane reflection to engage the body of the zygoma.',
        sourceNote: 'Lecture 14, page 8 (Zygomatic Implants)',
      },
    ],
  },
  {
    id: 'lecture-15',
    number: 15,
    shortLabel: 'Lec 15 · Reconstruct 1',
    title: 'Principles of Reconstructive Surgery of Jaw Defects (Part 1)',
    subtitle:
      'Build all 8 Jewer HCL mandibular defects in 3D, explore intraoral/extraoral autogenous donor sites, simulate Phase I/II osteogenesis, and compare PRP, PRF, and CGF.',
    lecturer: 'Prof. Dr. Salwan Yousif',
    objectives: [
      'Classify mandibular defects using the 8 combinations of Jewer et al. (1989) HCL system (C, L, H).',
      'Explain osteogenesis, osteoinduction, osteoconduction, and the Two-Phase Theory of bone graft healing.',
      'Compare donor site yields and complications across ramus, symphysis, iliac crest, cranium, rib, tibia, and free flaps.',
      'Differentiate autografts, allografts, xenografts, alloplasts, BMPs, and 1st/2nd/3rd generation platelet concentrates.',
    ],
    sandboxes3dCount: 2,
    sandboxes2dCount: 3,
    quiz: [
      {
        id: 'l15-q1',
        prompt:
          'In the Jewer et al. (1989) HCL mandibular defect classification, what does "H" specifically represent?',
        options: [
          { id: 'a', label: 'A', text: 'Horizontal alveolar defect only' },
          { id: 'b', label: 'B', text: 'Hemimandibular defect including the condyle' },
          { id: 'c', label: 'C', text: 'Central defect between both mental foramina' },
          { id: 'd', label: 'D', text: 'Lateral defect strictly excluding the condyle' },
        ],
        correctOptionId: 'b',
        explanation:
          'In Jewer HCL classification: C = central defect involving both canines, L = lateral defect excluding the condyle, and H = hemimandibular defect including the condyle.',
        sourceNote: 'Lecture 15, page 10',
      },
      {
        id: 'l15-q2',
        prompt:
          'Which type of bone graft is the ONLY graft capable of participating directly in Phase I osteogenesis?',
        options: [
          { id: 'a', label: 'A', text: 'Freeze-dried allogeneic bone' },
          { id: 'b', label: 'B', text: 'Deproteinized bovine xenograft' },
          { id: 'c', label: 'C', text: 'Autogenous (self) bone graft' },
          { id: 'd', label: 'D', text: 'Synthetic tricalcium phosphate alloplast' },
        ],
        correctOptionId: 'c',
        explanation:
          'Only autogenous grafts supply living, immunocompatible osteogenic cells required for Phase I osteogenesis; processing of allografts/xenografts destroys viable cells.',
        sourceNote: 'Lecture 15, pages 2–6',
      },
      {
        id: 'l15-q3',
        prompt:
          'How do 1st-generation PRP, 2nd-generation PRF, and 3rd-generation CGF differ in growth factor release duration?',
        options: [
          { id: 'a', label: 'A', text: 'PRP lasts 14 days, PRF 24 hours, CGF 30 minutes' },
          {
            id: 'b',
            label: 'B',
            text: 'PRP releases rapidly (~24 hours); PRF sustains >7 days; CGF sustains up to 14 days',
          },
          { id: 'c', label: 'C', text: 'All three require anticoagulant and two-step spinning' },
          { id: 'd', label: 'D', text: 'None of them contain PDGF or VEGF' },
        ],
        correctOptionId: 'b',
        explanation:
          'PRP (two-step with anticoagulant) releases growth factors over ~24 hours; PRF (single-step constant speed, no anticoagulant) releases >7 days; CGF (single-step alternate speed, no anticoagulant) sustains release up to 14 days.',
        sourceNote: 'Lecture 15, pages 7–8',
      },
    ],
  },
  {
    id: 'lecture-16',
    number: 16,
    shortLabel: 'Lec 16 · Reconstruct 2',
    title: 'Principles of Reconstructive Surgery: Surgical Principles, Maxilla, Flaps & VSP',
    subtitle:
      'Construct Brown & Shaw (2010) vertical/horizontal maxillary defects, rotate 7 axial/pedicled oral flaps in 3D, enforce the 5 grafting principles, and trace DICOM-to-3D-print VSP.',
    lecturer: 'Prof. Dr. Salwan Yousif',
    objectives: [
      'Apply the 5 surgical principles of maxillofacial bone grafting (segment control, soft tissue envelope, 8–12 wk immobilization, extraoral asepsis, antibiotics).',
      'Classify maxillary defects using Brown & Shaw (2010) Vertical (I–VI) and Horizontal (a–d) matrices.',
      'Identify vascular pedicles and clinical indications for Palatal, Tongue, BFP, FAMM, Temporalis, Submental, and Iliac Crest flaps.',
      'Execute the Virtual Surgical Planning (VSP) pipeline combining CT/CBCT/MRI DICOM and intraoral STL data.',
    ],
    sandboxes3dCount: 2,
    sandboxes2dCount: 3,
    quiz: [
      {
        id: 'l16-q1',
        prompt:
          'According to the surgical principles of maxillofacial bone grafting, why is an extraoral skin approach preferred over a transoral approach for non-vascularized mandibular grafts where possible?',
        options: [
          { id: 'a', label: 'A', text: 'Intraoral mucosa heals faster without sutures' },
          {
            id: 'b',
            label: 'B',
            text: 'Skin is far easier to cleanse/disinfect and avoids intraoral incision dehiscence exposing the graft to oral flora',
          },
          { id: 'c', label: 'C', text: 'Extraoral incisions eliminate the need for graft immobilization' },
          { id: 'd', label: 'D', text: 'Transoral grafts cannot be covered by soft tissue' },
        ],
        correctOptionId: 'b',
        explanation:
          'Skin is easier to disinfect than the oral cavity; intraoral incisions risk dehiscence and contamination by oral flora. Immobilization for 8–12 weeks is also required.',
        sourceNote: 'Lecture 16, page 1',
      },
      {
        id: 'l16-q2',
        prompt:
          'In the Brown and Shaw (2010) maxillary defect classification, what characterizes a Class III vertical defect?',
        options: [
          { id: 'a', label: 'A', text: 'Alveolar defect without oroantral communication' },
          { id: 'b', label: 'B', text: 'Maxillary defect with oroantral communication sparing the orbit' },
          {
            id: 'c',
            label: 'C',
            text: 'Maxillary defect with oroantral communication involving the inferior orbital rim and floor (without exenteration)',
          },
          { id: 'd', label: 'D', text: 'Isolated nasomaxillary defect only' },
        ],
        correctOptionId: 'c',
        explanation:
          'Class III involves an oroantral communication extending to the inferior orbital rim and orbital floor; Class IV adds orbital exenteration.',
        sourceNote: 'Lecture 16, page 2',
      },
      {
        id: 'l16-q3',
        prompt:
          'Which flap is an axial pattern flap based on the anterior and posterior deep temporal arteries from the second portion of the internal maxillary artery?',
        options: [
          { id: 'a', label: 'A', text: 'FAMM flap' },
          { id: 'b', label: 'B', text: 'Temporalis muscle flap' },
          { id: 'c', label: 'C', text: 'Submental flap' },
          { id: 'd', label: 'D', text: 'Palatal flap' },
        ],
        correctOptionId: 'b',
        explanation:
          'The temporalis muscle flap is supplied by the anterior and posterior deep temporal arteries (from the 2nd part of the internal maxillary artery) and reconstructs maxillary, palatal, and orbital defects.',
        sourceNote: 'Lecture 16, page 6',
      },
    ],
  },
];
