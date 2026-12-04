import { LectureMeta } from '../types/lecture';

export const LECTURES_META: LectureMeta[] = [
  {
    id: 'lecture-17',
    number: 17,
    shortTitle: 'Vascular Anomalies',
    title: 'Vascular Anomalies of the Head & Neck',
    lecturer: 'Prof. Dr. Salwan Yousef',
    stage: '5th Stage · Oral & Maxillofacial Surgery',
    sandbox3DCount: 2,
    sandbox2DCount: 3,
    objectives: [
      'Differentiate vascular tumors (hemangioma) from vascular malformations using the ISSVA classification.',
      'Select appropriate diagnostic imaging (MRI as investigation of choice, Doppler US, CT, DSA angiography).',
      'Compare low-flow (capillary, venous, lymphatic) vs high-flow (AVM) hemodynamics, phleboliths, and skeletal effects.',
      'Apply phase-specific hemangioma therapy (propranolol, PDL) and combined embolization–resection within 24–72 h for AVM.',
    ],
    references: [
      'Lecture 17 PDF: Vascular Anomalies (Oral and Maxillofacial Surgery, 5th year, Prof. Dr. Salwan Yousef)',
      'ISSVA Classification Framework (Vascular Tumors vs Vascular Malformations)',
    ],
    quiz: [
      {
        id: 'l17-q1',
        clinicalContext: 'Diagnostic Imaging',
        prompt: 'Which imaging modality is the investigation of choice for evaluating the extent and tissue contrast of vascular anomalies?',
        options: [
          { id: 'a', label: 'Magnetic resonance imaging (MRI)' },
          { id: 'b', label: 'Digital subtraction angiography (DSA) first-line' },
          { id: 'c', label: 'Plain occlusal radiograph alone' },
          { id: 'd', label: 'Preoperative incisional biopsy' },
        ],
        correctOptionId: 'a',
        rationale:
          'MRI is the investigation of choice because it provides accurate lesion extent, superior soft-tissue contrast, multiplanar capability, and helps distinguish anomaly subtypes. DSA is reserved for AVM mapping and therapeutic endovascular intervention.',
      },
      {
        id: 'l17-q2',
        clinicalContext: 'Venous Malformation',
        prompt: 'Which radiographic finding is pathognomonic for differentiating a venous malformation from a hemangioma?',
        options: [
          { id: 'a', label: 'Radiopaque phleboliths from calcified clotted blood' },
          { id: 'b', label: 'Pericoronal radiolucency' },
          { id: 'c', label: 'Ground-glass cortical blending' },
          { id: 'd', label: 'Bilateral condylar erosion' },
        ],
        correctOptionId: 'a',
        rationale:
          'Phleboliths result from gradual calcification of clotted blood within low-flow venous vessels and are pathognomonic for differentiating venous malformations from hemangiomas.',
      },
      {
        id: 'l17-q3',
        clinicalContext: 'Hemangioma Pharmacotherapy',
        prompt: 'Which drug at 1 to 3 mg/kg daily is currently widely used and considered the best therapeutic modality for complicated proliferating hemangiomas?',
        options: [
          { id: 'a', label: 'Propranolol (nonselective beta-adrenergic blocker)' },
          { id: 'b', label: 'Interferon alpha-2A' },
          { id: 'c', label: 'Bleomycin intralesional injection' },
          { id: 'd', label: 'Ethanol sclerotherapy' },
        ],
        correctOptionId: 'a',
        rationale:
          'Nonselective beta-blocker propranolol (1–3 mg/kg/day) is widely used for complicated proliferating hemangiomas and avoids the neurotoxicity of interferon alpha and systemic side effects of high-dose corticosteroids.',
      },
      {
        id: 'l17-q4',
        clinicalContext: 'High-Flow AVM Surgery',
        prompt: 'When combining preoperative transcatheter embolization with surgical resection of an AVM, within what window should resection be performed?',
        options: [
          { id: 'a', label: 'Within 24 to 72 hours after embolization' },
          { id: 'b', label: 'After 6 to 9 months of watchful waiting' },
          { id: 'c', label: 'Only after complete involution by age 5' },
          { id: 'd', label: 'At least 4 weeks after embolization' },
        ],
        correctOptionId: 'a',
        rationale:
          'Because collateral blood supply becomes established quickly after embolization, surgical resection of the complete nidus must be performed within 24–72 hours.',
      },
      {
        id: 'l17-q5',
        clinicalContext: 'Lymphatic Malformations',
        prompt: 'Oral lesions of the floor of the mouth, cheek, and tongue are most commonly which lymphatic malformation subtype?',
        options: [
          { id: 'a', label: 'Diffuse microcystic variety (lymphangioma, <2 cm³)' },
          { id: 'b', label: 'Unilocular macrocystic cystic hygroma (>2 cm³)' },
          { id: 'c', label: 'Postcapillary venular ectasia' },
          { id: 'd', label: 'Rapidly involuting congenital hemangioma' },
        ],
        correctOptionId: 'a',
        rationale:
          'Cervical lymphatic malformations are usually macrocystic (cystic hygroma, >2 cm³), whereas floor-of-mouth, cheek, and tongue lesions are typically diffuse microcystic lymphangiomas (<2 cm³) that are harder to excise.',
      },
    ],
  },
  {
    id: 'lecture-18',
    number: 18,
    shortTitle: 'TMJ Disorders',
    title: 'Management of Temporomandibular Disorders',
    lecturer: 'Assist. Prof. Dr. Auday M. Al-Anee',
    stage: '5th Stage · Oral & Maxillofacial Surgery',
    sandbox3DCount: 2,
    sandbox2DCount: 3,
    objectives: [
      'Distinguish myofascial pain and dysfunction (MPD) from intracapsular internal derangement and arthritides.',
      'Correlate Wilkes Stages I–V with condyle-disk-fossa kinematics, MRI, and CT findings.',
      'Perform diagnostic mandibular range-of-motion evaluation including the gentle digital pressure differentiation test.',
      'Select stepwise noninvasive (splints, pharmacotherapy, PT), minimally invasive (arthrocentesis, arthroscopy), and surgical (arthroplasty, total joint replacement) care.',
    ],
    references: [
      'Lecture 18 PDF: Management of Temporomandibular Disorders (Assist. Prof. Dr. Auday M. Al-Anee)',
      'Contemporary Oral and Maxillofacial Surgery, 7th Ed., 2019; Dent Clin N Am 57 (2013) & 2015',
    ],
    quiz: [
      {
        id: 'l18-q1',
        clinicalContext: 'Clinical Examination',
        prompt: 'A patient presents with limited mouth opening (~24 mm), but gentle digital pressure achieves near-normal opening (~42 mm). What does this suggest?',
        options: [
          { id: 'a', label: 'Muscular problem (MPD) rather than intracapsular mechanical block' },
          { id: 'b', label: 'Bony intracapsular ankylosis' },
          { id: 'c', label: 'Wilkes Stage V disk perforation' },
          { id: 'd', label: 'Acute anterior condylar dislocation' },
        ],
        correctOptionId: 'a',
        rationale:
          'When gentle digital pressure overcomes apparent limitation to achieve near-normal vertical opening (normal adult ~45 mm), the restriction is typically muscular rather than a fixed intracapsular mechanical obstruction.',
      },
      {
        id: 'l18-q2',
        clinicalContext: 'Wilkes Staging & MRI',
        prompt: 'Which Wilkes stage corresponds to anterior disk displacement without reduction (closed lock), no hard-tissue CT changes, and absence of clicking?',
        options: [
          { id: 'a', label: 'Wilkes Stage III (Intermediate Stage)' },
          { id: 'b', label: 'Wilkes Stage I (Early Stage)' },
          { id: 'c', label: 'Wilkes Stage V (Late Stage)' },
          { id: 'd', label: 'Subluxation (self-reducing hypermobility)' },
        ],
        correctOptionId: 'a',
        rationale:
          'Wilkes Stage III (ADD without reduction) shows sustained locking/restricted opening, deviation to the affected side, no click (condyle cannot translate over posterior band), and normal CT hard tissue while open-mouth MRI continues to show anterior disk displacement.',
      },
      {
        id: 'l18-q3',
        clinicalContext: 'Chronic Recurrent Dislocation',
        prompt: 'What is the correct manual vector sequence to reduce an acute anterior TMJ dislocation?',
        options: [
          { id: 'a', label: 'Downward pressure on posterior teeth + upward pressure on chin + posterior displacement' },
          { id: 'b', label: 'Upward pressure on posterior teeth + anterior traction on chin' },
          { id: 'c', label: 'Immediate open arthroplasty before attempting reduction' },
          { id: 'd', label: 'Forced wide yawning without muscle relaxation' },
        ],
        correctOptionId: 'a',
        rationale:
          'Manual reduction applies downward pressure on the posterior teeth to clear the articular eminence and upward pressure on the chin with posterior displacement, followed by 2–4 weeks of restricted opening.',
      },
      {
        id: 'l18-q4',
        clinicalContext: 'Minimally Invasive Treatment',
        prompt: 'Why does double-needle arthrocentesis with ~200 mL Lactated Ringer lavage relieve closed lock (ADD without reduction)?',
        options: [
          { id: 'a', label: 'Eliminates negative "suction cup" pressure, stretches capsule, releases fine adhesions, and flushes cytokines' },
          { id: 'b', label: 'Permanently fuses the condyle to the glenoid fossa' },
          { id: 'c', label: 'Replaces the entire articular disk with a titanium fossa prosthesis' },
          { id: 'd', label: 'Chemically denervates the auriculotemporal nerve permanently' },
        ],
        correctOptionId: 'a',
        rationale:
          'Distending the superior joint space eliminates negative suction-cup pressure, breaks fine disk-fossa adhesions, stretches a constricted capsule, and flushes proinflammatory mediators.',
      },
      {
        id: 'l18-q5',
        clinicalContext: 'Pharmacotherapy & Adaptation',
        prompt: 'What is the most effective dosing schedule for NSAIDs in nonsurgical TMD management, and what minimum duration maintains adequate blood levels?',
        options: [
          { id: 'a', label: 'Time-regulated schedule for a minimum of 7 to 14 days before tapering' },
          { id: 'b', label: 'Pain-dependent single doses only when clicking occurs' },
          { id: 'c', label: 'Continuous narcotic combination for 6 months' },
          { id: 'd', label: '24-hour course followed by immediate arthroplasty' },
        ],
        correctOptionId: 'a',
        rationale:
          'NSAIDs are most effective on a time-regulated schedule (not pain-dependent) maintained for a minimum of 7–14 days before tapering.',
      },
    ],
  },
  {
    id: 'lecture-19',
    number: 19,
    shortTitle: 'Cleft Lip & Palate',
    title: 'Cleft Lip and Palate Reconstruction',
    lecturer: 'Dr. Hassanien Ahmed',
    stage: '5th Stage · Oral & Maxillofacial Surgery',
    sandbox3DCount: 2,
    sandbox2DCount: 3,
    objectives: [
      'Classify palatal and labial clefts accurately using laterality, severity, alveolar involvement, and Victor Veau Groups I–IV.',
      'Apply the Rule of 10s and multidisciplinary timing from presurgical orthopedics (NAM) to secondary alveolar bone grafting.',
      'Compare surgical flap geometries for cleft lip (Millard, Tennison-Randall, Rose-Thompson) and cleft palate (von Langenbeck, V-Y pushback, Two-flap, Furlow Z-plasty).',
      'Select optimal timing (8–12 years) and autologous donor sites for secondary alveolar bone grafting.',
    ],
    references: [
      'Lecture 19 PDF: Cleft lip and palate (Oral and Maxillofacial Surgery, 5th year, Dr. Hassanien Ahmed)',
      'Victor Veau Palatal Cleft Classification (1931) & Millard / Furlow Surgical Principles',
    ],
    quiz: [
      {
        id: 'l19-q1',
        clinicalContext: 'Veau Classification',
        prompt: 'A cleft extending from the uvula to the incisive foramen in the midline and deviating unilaterally through the alveolus at the lateral incisor corresponds to:',
        options: [
          { id: 'a', label: 'Veau Group 3' },
          { id: 'b', label: 'Veau Group 1' },
          { id: 'c', label: 'Veau Group 2' },
          { id: 'd', label: 'Veau Group 4' },
        ],
        correctOptionId: 'a',
        rationale:
          'Veau Group 3 is a complete unilateral cleft extending from the uvula to the incisive foramen and deviating unilaterally through the alveolus at the future lateral incisor position.',
      },
      {
        id: 'l19-q2',
        clinicalContext: 'Surgical Timing',
        prompt: 'According to the historical "Rule of 10s" for primary cleft lip repair, what minimum thresholds must the infant meet?',
        options: [
          { id: 'a', label: 'At least 10 weeks old, 10 pounds weight, and 10 g/dL hemoglobin' },
          { id: 'b', label: '10 days old, 10 kg weight, and 100 g/dL hemoglobin' },
          { id: 'c', label: '10 months old, 10 pounds weight, and 10% hematocrit' },
          { id: 'd', label: '10 weeks old, 10 kg weight, and 10 g/dL albumin' },
        ],
        correctOptionId: 'a',
        rationale:
          'The Rule of 10s delays primary cleft lip repair until the infant is at least 10 weeks old, weighs at least 10 pounds, and has a minimum hemoglobin of 10 g/dL.',
      },
      {
        id: 'l19-q3',
        clinicalContext: 'Palatoplasty Techniques',
        prompt: 'Which cleft palate repair technique uses double-opposing Z-plasties of oral and nasal mucosa to lengthen the soft palate while preventing longitudinal scar contracture?',
        options: [
          { id: 'a', label: 'The Furlow technique' },
          { id: 'b', label: 'Rose-Thompson straight-line closure' },
          { id: 'c', label: 'Isolated lip adhesion' },
          { id: 'd', label: 'V-Y pushback with extensive denuded bone' },
        ],
        correctOptionId: 'a',
        rationale:
          'The Furlow technique uses Z-plasties of the oral and nasal mucosa to lengthen the soft palate and reorient musculature while preventing longitudinal scar contracture.',
      },
      {
        id: 'l19-q4',
        clinicalContext: 'Alveolar Bone Grafting',
        prompt: 'What is the ideal timing and canine root development stage for secondary alveolar bone grafting?',
        options: [
          { id: 'a', label: 'Age 8–12 years when the maxillary canine root is 1/2 to 2/3 developed' },
          { id: 'b', label: 'Under 2 years simultaneously with lip repair' },
          { id: 'c', label: 'After age 18 following rhinoplasty' },
          { id: 'd', label: 'Before 6 months prior to palatal closure' },
        ],
        correctOptionId: 'a',
        rationale:
          'Late secondary mixed-dentition grafting is ideally performed between ages 8 and 12 when the maxillary canine root is 1/2 to 2/3 developed, avoiding the severe maxillary growth restriction of primary grafting (<2 years).',
      },
      {
        id: 'l19-q5',
        clinicalContext: 'Genetic Counseling',
        prompt: 'If one parent AND one previous child have CLP, what is the recurrence risk for having a second child with CLP?',
        options: [
          { id: 'a', label: '17%' },
          { id: 'b', label: '2–4%' },
          { id: 'c', label: '10%' },
          { id: 'd', label: '50%' },
        ],
        correctOptionId: 'a',
        rationale:
          'Recurrence risk is 2–4% with one affected child, ~10% with two previous affected children, and 17% when one parent and one child are affected.',
      },
    ],
  },
  {
    id: 'lecture-20',
    number: 20,
    shortTitle: 'Salivary Glands',
    title: 'Salivary Gland Diseases & Surgical Management',
    lecturer: 'Dr. Hassanien Ahmed',
    stage: '5th Stage · Oral & Maxillofacial Surgery',
    sandbox3DCount: 2,
    sandbox2DCount: 3,
    objectives: [
      'Relate parotid, submandibular, and sublingual anatomy and duct courses to stone formation and surgical nerve risk.',
      'Diagnose and manage sialolithiasis, viral (mumps) and acute/chronic bacterial sialadenitis, and Sjögren syndrome.',
      'Distinguish superficial vs plunging ranula and benign (pleomorphic adenoma, Warthin tumor) vs malignant salivary neoplasms.',
      'Prevent and recognize surgical complications including facial nerve paresis, salivary fistulae, and Frey syndrome.',
    ],
    references: [
      'Lecture 20 PDF: Salivary Gland Diseases (Dr. Hassanien Ahmed)',
      'Lathrop (1949), Byars (1952), and State (1949) Facial Nerve Identification Methods',
    ],
    quiz: [
      {
        id: 'l20-q1',
        clinicalContext: 'Sialolithiasis Anatomy',
        prompt: 'Why do approximately 90% of sialoliths form in the submandibular gland rather than the parotid or sublingual glands?',
        options: [
          { id: 'a', label: 'Long tortuous Wharton duct with sharp mylohyoid bend, uphill flow, and thick high-calcium secretion' },
          { id: 'b', label: 'Purely serous low-calcium secretion and short vertical ducts' },
          { id: 'c', label: 'Absence of a fibrous capsule and direct opening opposite maxillary 2nd molar' },
          { id: 'd', label: 'Presence of 800 minor ducts in the anterior hard palate' },
        ],
        correctOptionId: 'a',
        rationale:
          'Wharton duct is long, curved, turns sharply around the posterior border of the mylohyoid muscle, sits inferior to its oral opening, and carries thicker calcium-rich mixed saliva—favoring stasis and calculus crystallization (~1 mm/year).',
      },
      {
        id: 'l20-q2',
        clinicalContext: 'Imaging Contraindication',
        prompt: 'When is sialography strictly contraindicated during evaluation of a painful swollen parotid gland?',
        options: [
          { id: 'a', label: 'In the presence of acute suppuration / purulent ductal discharge' },
          { id: 'b', label: 'When evaluating Sjögren syndrome cavitary defects' },
          { id: 'c', label: 'When locating a non-purulent radiolucent sialolith' },
          { id: 'd', label: 'When assessing a space-occupying Warthin tumor' },
        ],
        correctOptionId: 'a',
        rationale:
          'Sialography must not be performed in the presence of suppuration because retrograde contrast injection can force infection deeper into the gland parenchyma.',
      },
      {
        id: 'l20-q3',
        clinicalContext: 'Ranula Management',
        prompt: 'What is the recommended surgical treatment for both superficial and plunging ranulas to avoid recurrence?',
        options: [
          { id: 'a', label: 'Intraoral surgical removal of the sublingual gland (the secreting source)' },
          { id: 'b', label: 'Simple needle aspiration alone' },
          { id: 'c', label: 'Marsupialization alone because it never recurs' },
          { id: 'd', label: 'External beam radiotherapy' },
        ],
        correctOptionId: 'a',
        rationale:
          'Marsupialization carries high recurrence; intraoral excision of the sublingual gland removes the mucus-secreting source for both superficial and plunging ranulas.',
      },
      {
        id: 'l20-q4',
        clinicalContext: 'Salivary Neoplasms',
        prompt: 'Which intraoral malignant salivary tumor frequently undergoes cystic degeneration and clinically mimics a benign mucocele?',
        options: [
          { id: 'a', label: 'Mucoepidermoid carcinoma' },
          { id: 'b', label: 'Warthin tumor' },
          { id: 'c', label: 'Canalicular adenoma' },
          { id: 'd', label: 'Sialolithiasis' },
        ],
        correctOptionId: 'a',
        rationale:
          'Intraoral mucoepidermoid carcinoma commonly undergoes cystic degeneration, mimicking a mucocele clinically; therefore biopsy confirmation is essential.',
      },
      {
        id: 'l20-q5',
        clinicalContext: 'Postoperative Complication',
        prompt: 'Gustatory sweating and flushing over the preauricular skin after parotidectomy (Frey syndrome) results from aberrant union between:',
        options: [
          { id: 'a', label: 'Auriculotemporal postganglionic parasympathetic fibers and sympathetic fibers to facial sweat glands' },
          { id: 'b', label: 'Hypoglossal motor fibers and lingual sensory fibers' },
          { id: 'c', label: 'Marginal mandibular branch and platysma muscle fibers' },
          { id: 'd', label: 'Chorda tympani and Stenson duct epithelium' },
        ],
        correctOptionId: 'a',
        rationale:
          'Damage to the auriculotemporal nerve allows postganglionic parasympathetic fibers (from the otic ganglion) to aberrantly reinnervate sympathetic pathways supplying skin sweat glands.',
      },
    ],
  },
  {
    id: 'lecture-21',
    number: 21,
    shortTitle: 'Odontogenic Tumors',
    title: 'Odontogenic Tumors & Surgical Margin Strategy',
    lecturer: 'Dr. Auday M. Al-Anee',
    stage: '5th Stage · Oral & Maxillofacial Surgery',
    sandbox3DCount: 2,
    sandbox2DCount: 3,
    objectives: [
      'Navigate the WHO 5th Edition (2022) classification of benign epithelial, mesenchymal, and mixed odontogenic tumors.',
      'Differentiate compound vs complex odontoma from ameloblastic fibro-odontoma (AFO) and osteoma radiographically.',
      'Contrast conventional solid/multicystic, unicystic (luminal/intraluminal vs mural), peripheral, and malignant ameloblastoma subtypes.',
      'Understand BRAF p.V600E targeted neoadjuvant therapy (>60% mandibular ameloblastomas) and surgical biopsy/margin principles.',
    ],
    references: [
      'Lecture 21 PDF: Odontogenic tumors (College of Dentistry / University of Baghdad, Dr. Auday M. Al-Anee)',
      'WHO Classification of Odontogenic and Maxillofacial Bone Tumors, 5th Edition (2022)',
    ],
    quiz: [
      {
        id: 'l21-q1',
        clinicalContext: 'Odontoma vs Osteoma',
        prompt: 'Which radiographic feature differentiates a mature complex odontoma in the posterior mandible from a benign osteoma?',
        options: [
          { id: 'a', label: 'A narrow peripheral radiolucent zone (dental follicle) surrounding a tooth-density calcified mass' },
          { id: 'b', label: 'Multilocular soap-bubble expansion with eggshell crackling' },
          { id: 'c', label: 'Complete absence of radiopacity at all maturation stages' },
          { id: 'd', label: 'Ground-glass blending without borders' },
        ],
        correctOptionId: 'a',
        rationale:
          'Both complex odontoma and osteoma appear as dense mineralized masses, but odontoma exhibits a narrow peripheral radiolucent rim representing the dental follicle and radiodensity matching tooth hard tissues.',
      },
      {
        id: 'l21-q2',
        clinicalContext: 'Unicystic Ameloblastoma',
        prompt: 'Which histologic proliferation pattern of unicystic ameloblastoma requires surgical resection with a 1.5 cm margin rather than simple enucleation?',
        options: [
          { id: 'a', label: 'Mural proliferation invading the connective tissue cyst wall' },
          { id: 'b', label: 'Purely luminal proliferation along the cyst cavity surface' },
          { id: 'c', label: 'Intraluminal growth projecting solely into the cyst lumen' },
          { id: 'd', label: 'Compound denticle formation in the anterior maxilla' },
        ],
        correctOptionId: 'a',
        rationale:
          'Luminal and intraluminal unicystic subtypes are typically managed by enucleation, whereas mural invasion into the fibrous wall behaves aggressively and requires resection with a 1.5 cm margin.',
      },
      {
        id: 'l21-q3',
        clinicalContext: 'Molecular Targeted Therapy',
        prompt: 'Somatic BRAF-V600E mutations occur in over 60% of mandibular ameloblastomas. What is the clinical potential of BRAF inhibitor therapy?',
        options: [
          { id: 'a', label: 'Substantial tumor regression enabling conservative, bone-preserving surgical removal' },
          { id: 'b', label: 'Permanent ossification without biopsy' },
          { id: 'c', label: 'Treatment exclusively of compound odontomas' },
          { id: 'd', label: 'Prevention of osteoradionecrosis after radiotherapy' },
        ],
        correctOptionId: 'a',
        rationale:
          'BRAF-V600E constitutively activates B-Raf cell proliferation; targeted BRAF inhibitors can regress destructive tumors prior to non-mutilating surgical removal.',
      },
      {
        id: 'l21-q4',
        clinicalContext: 'Radiographic Differential',
        prompt: 'Compared with odontogenic keratocyst (OKC), how does a conventional mandibular ameloblastoma classically expand?',
        options: [
          { id: 'a', label: 'Buccal-lingual cortical expansion with frequent resorption of adjacent tooth roots' },
          { id: 'b', label: 'Strictly anteroposterior marrow expansion without cortical bulge or root resorption' },
          { id: 'c', label: 'Symmetric bilateral angle expansion sparing the condyle' },
          { id: 'd', label: 'Pericoronal radiolucency strictly attached at the cementoenamel junction' },
        ],
        correctOptionId: 'a',
        rationale:
          'Ameloblastoma expands buccolingually and frequently resorbs adjacent tooth roots, whereas OKC tends to grow anteroposteriorly in the medullary space with minimal cortical expansion.',
      },
      {
        id: 'l21-q5',
        clinicalContext: 'Malignant Variants',
        prompt: 'What distinguishes metastasizing (malignant) ameloblastoma from ameloblastic carcinoma?',
        options: [
          { id: 'a', label: 'Metastasizing ameloblastoma shows benign ameloblastoma histopathology in both primary and metastatic sites (e.g., lung), whereas ameloblastic carcinoma shows cytologic malignancy in the primary tumor' },
          { id: 'b', label: 'Ameloblastic carcinoma only occurs in the gingiva without bone involvement' },
          { id: 'c', label: 'Metastasizing ameloblastoma is a hamartoma of enamel and dentin' },
          { id: 'd', label: 'Ameloblastic carcinoma is treated with enucleation and Carnoy solution alone' },
        ],
        correctOptionId: 'a',
        rationale:
          'Malignant (metastasizing) ameloblastoma exhibits histologically benign ameloblastoma features in both primary and distant (most often lung) lesions, while ameloblastic carcinoma shows cytologic malignancy in the primary lesion.',
      },
    ],
  },
  {
    id: 'lecture-22',
    number: 22,
    shortTitle: 'Non-Odontogenic Tumors',
    title: 'Non-Odontogenic Tumors of the Jaws',
    lecturer: 'Dr. Auday M. Al-Anee',
    stage: '5th Stage · Oral & Maxillofacial Surgery',
    sandbox3DCount: 2,
    sandbox2DCount: 3,
    objectives: [
      'Classify giant cell lesions (CGCG) into nonaggressive vs aggressive forms and resolve the microscopic diagnostic dilemma.',
      'Differentiate CGCG, brown tumor of hyperparathyroidism, cherubism, and aneurysmal bone cyst using labs, genetics, and site.',
      'Distinguish fibro-osseous lesions (fibrous dysplasia, ossifying fibroma, osseous dysplasia) primarily via radiographic borders.',
      'Differentiate desmoplastic fibroma from low-grade fibrosarcoma and understand recurrence rates (curettage 70% vs resection 20%).',
    ],
    references: [
      'Lecture 22 PDF: Non-odontogenic tumors (College of Dentistry / University of Baghdad, Dr. Auday M. Al-Anee)',
      'Jaffe (1953, 1958), GNAS1 / FGF23, and Chromosome 4p16.3 Clinical Correlations',
    ],
    quiz: [
      {
        id: 'l22-q1',
        clinicalContext: 'Giant Cell Differential',
        prompt: 'Histology shows multinucleated giant cells and hemosiderin. Which lab pattern specifically identifies a brown tumor of hyperparathyroidism rather than CGCG?',
        options: [
          { id: 'a', label: 'Elevated PTH, elevated serum calcium & alkaline phosphatase, and LOW serum phosphate' },
          { id: 'b', label: 'Mutation on chromosome 4p16.3 with symmetric angle expansion at 14 months' },
          { id: 'c', label: 'Normal serum calcium and elevated BRAF-V600E' },
          { id: 'd', label: 'Elevated FGF23 with ground-glass maxilla only' },
        ],
        correctOptionId: 'a',
        rationale:
          'Brown tumor is histologically indistinguishable from CGCG; elevated PTH, high serum calcium and alkaline phosphatase, and low serum phosphate (plus high creatinine/BUN in renal secondary HPT) establish the endocrine diagnosis.',
      },
      {
        id: 'l22-q2',
        clinicalContext: 'Fibro-Osseous Imaging',
        prompt: 'Why is radiographic examination central to diagnosing fibro-osseous lesions (FD vs ossifying fibroma vs osseous dysplasia)?',
        options: [
          { id: 'a', label: 'Histopathology is similar across all FOLs, whereas radiographs distinguish ill-defined ground-glass FD from well-demarcated sclerotic-rim ossifying fibroma' },
          { id: 'b', label: 'Radiographs show identical calcifications in all three lesions' },
          { id: 'c', label: 'Biopsy is impossible in the mandible' },
          { id: 'd', label: 'Ossifying fibroma has malignant transformation in 50% of cases' },
        ],
        correctOptionId: 'a',
        rationale:
          'Because microscopic features overlap heavily among FOL subtypes, radiographs are decisive: FD blends ill-defined with a ground-glass matrix and displaces the IAN canal, whereas ossifying fibroma is a well-demarcated true neoplasm with a sclerotic rim.',
      },
      {
        id: 'l22-q3',
        clinicalContext: 'Fibrous Dysplasia Treatment',
        prompt: 'What is the critical contraindication in managing fibrous dysplasia due to risk of malignant transformation into osteosarcoma?',
        options: [
          { id: 'a', label: 'Radiotherapy' },
          { id: 'b', label: 'Waiting until skeletal maturity for cosmetic recontouring' },
          { id: 'c', label: 'Intravenous pamidronate or oral alendronate in polyostotic FD' },
          { id: 'd', label: 'Enucleation of an ossifying fibroma' },
        ],
        correctOptionId: 'a',
        rationale:
          'Radiotherapy in fibrous dysplasia carries a recognized risk of malignant transformation to osteosarcoma. Early recontouring before skeletal maturity has a 25–50% bone regrowth rate.',
      },
      {
        id: 'l22-q4',
        clinicalContext: 'Cherubism Genetics & Site',
        prompt: 'Cherubism is an autosomal dominant familial disorder mapped to chromosome 4p16.3. Which mandibular regions are classically spared?',
        options: [
          { id: 'a', label: 'Mandibular condyle and body of the mandible' },
          { id: 'b', label: 'Angles of the mandible' },
          { id: 'c', label: 'Maxillary tuberosities' },
          { id: 'd', label: 'Anterior portion of the orbits' },
        ],
        correctOptionId: 'a',
        rationale:
          'Cherubism presents symmetrically near the mandibular angles and maxillary tuberosities/anterior orbits, sparing the condyle and mandibular body, and regresses after bone growth ceases.',
      },
      {
        id: 'l22-q5',
        clinicalContext: 'Desmoplastic Fibroma',
        prompt: 'How do recurrence rates compare for intraosseous desmoplastic fibroma treated by curettage versus resection with margins, and what malignant tumor must it be differentiated from histologically?',
        options: [
          { id: 'a', label: '70% recurrence with curettage vs ~20% with resection; differentiate from low-grade fibrosarcoma (herring-bone pattern)' },
          { id: 'b', label: '5% recurrence with curettage vs 50% with resection; differentiate from odontoma' },
          { id: 'c', label: '0% recurrence after enucleation; differentiate from mucocele' },
          { id: 'd', label: '40% recurrence with BRAF inhibitor; differentiate from Warthin tumor' },
        ],
        correctOptionId: 'a',
        rationale:
          'Curettage of desmoplastic fibroma has a 70% recurrence rate versus ~20% with resection with margins; histologically its single-cell collagenous pattern must be distinguished from the herring-bone spindle-cell pattern and mitoses of low-grade fibrosarcoma.',
      },
    ],
  },
];
