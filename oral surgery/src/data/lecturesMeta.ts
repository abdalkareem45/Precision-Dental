import { LectureMeta } from '../types/lecture';

export const LECTURES_META: LectureMeta[] = [
  {
    id: 'lecture-1',
    number: 1,
    shortTab: '01. Orofacial Pain',
    title: 'Diagnosis and Management of Orofacial Pain',
    lecturer: 'A.M.D. Ali Al-Husseini',
    sourcePdfName: 'Orofacial_pain_b40067f7.pdf',
    sourcePdfPath: './assets/aistudio/Orofacial_pain_b40067f7.pdf',
    summary:
      'Systematic classification of somatic, neuropathic, vascular, psychogenic, and referred orofacial pain, emphasizing history taking, trigeminal/glossopharyngeal neuralgia recognition, and avoiding unnecessary dental extractions.',
    objectives: [
      'Differentiate acute vs. chronic pain (4–6 months) and somatic vs. neuropathic vs. psychogenic etiologies.',
      'Apply the 11-point pain history and sensory glossary terms (allodynia, hyperalgesia, dysesthesia, paresthesia).',
      'Distinguish primary neuralgias (TN, glossopharyngeal) from secondary lesions, vascular headaches, and referred cardiac/ENT pain.',
      'Select evidence-aligned diagnostic tests (ESR/biopsy in GCA, MRI/OPG in TMJ, local block diagnostic pitfalls in TN).',
    ],
    sandbox3dTitles: [
      '3D Trigeminal (V1–V3) & CN IX Trigger Zone & Vascular Loop Explorer',
      '3D TMJ Articular Capsule, Condylar Wear & Masticatory Muscle Vector Simulator',
    ],
    sandbox2dTitles: [
      '11-Point Pain History & Organic vs. Psychogenic Triage Workbench',
      'Sensory Stimulus-Response & Pain Glossary Simulator',
      'Vascular & Chronic Headache Differential Matrix (GCA, Migraine, Cluster, Tension)',
      'Referred Pain & Secondary Neuralgia Anatomical Localizer',
    ],
    quiz: [
      {
        id: 'l1-q1',
        prompt:
          'A 62-year-old woman reports brief, electric-shock unilateral pain triggered by touching the corner of her lip, with a refractory period afterward and no neurologic deficit. A local anesthetic block of the trigger zone temporarily stops the pain. What is the critical pitfall for the dentist?',
        options: [
          { id: 'a', label: 'Assuming the pain has a dental cause and performing unnecessary extractions or RCT' },
          { id: 'b', label: 'Ordering an immediate emergency ECG before examining the lip' },
          { id: 'c', label: 'Diagnosing tension-type headache because pain stops with local anesthesia' },
          { id: 'd', label: 'Performing peripheral neurectomy as the first-line step before Tegretol' },
        ],
        correctOptionId: 'a',
        explanation:
          'Local block anesthesia of an intraoral or perioral trigger zone arrests Trigeminal Neuralgia pain for the duration of anesthesia (or longer), which frequently misleads clinicians into attributing the complaint to a tooth and performing unneeded extractions. First-line medical therapy is Carbamazepine (Tegretol).',
      },
      {
        id: 'l1-q2',
        prompt:
          'Which clinical sign and diagnostic test combination requires urgent high-dose corticosteroid therapy to prevent irreversible blindness via ophthalmic artery extension?',
        options: [
          { id: 'a', label: 'Cluster headache with lacrimation; treated with oxygen 7–10 L/min' },
          { id: 'b', label: 'Giant cell (temporal) arteritis with jaw claudication and elevated ESR' },
          { id: 'c', label: 'Migraine with shimmering visual aura; treated with ergotamine tartrate' },
          { id: 'd', label: 'Facial arthromyalgia with morning trismus; treated with night bite-guard' },
        ],
        correctOptionId: 'b',
        explanation:
          'Giant cell arteritis (most prevalent over age 50) presents with throbbing temporal pain, jaw claudication, elevated ESR/CRP, and biopsy confirmation. Early high-dose corticosteroids are mandatory to prevent blindness from ophthalmic artery involvement.',
      },
      {
        id: 'l1-q3',
        prompt:
          'Following parotid surgery, a patient develops burning, flushing, and profuse sweating over the temporal region while eating. What is the mechanism of Frey’s auriculotemporal syndrome?',
        options: [
          { id: 'a', label: 'Demyelination of V3 root by a superior cerebellar vascular loop' },
          { id: 'b', label: 'Aberrant reinnervation of cut sympathetic fibers by parasympathetic secretomotor fibers' },
          { id: 'c', label: 'Reactivation of dormant Varicella virus in the geniculate ganglion' },
          { id: 'd', label: 'Pressure of a lower denture flange on a superficial mental nerve' },
        ],
        correctOptionId: 'b',
        explanation:
          'Frey’s auriculotemporal syndrome results from parasympathetic secretomotor fibers of the auriculotemporal nerve regenerating along cut sympathetic fibers to sweat glands and cutaneous vessels, treated conservatively with parasympathetic blockers or topical hyoscine cream.',
      },
      {
        id: 'l1-q4',
        prompt:
          'Which pain term describes pain provoked by a light non-noxious stimulus (such as gentle brushing or touching a trigger area) that does not normally cause pain?',
        options: [
          { id: 'a', label: 'Hyperalgesia' },
          { id: 'b', label: 'Hypoesthesia' },
          { id: 'c', label: 'Allodynia' },
          { id: 'd', label: 'Analgesia' },
        ],
        correctOptionId: 'c',
        explanation:
          'Allodynia is pain caused by a stimulus that does not normally provoke pain, whereas hyperalgesia is an exaggerated pain response to a noxious stimulus.',
      },
    ],
  },
  {
    id: 'lecture-2',
    number: 2,
    shortTab: '02. Preprosthetic Surgery',
    title: 'Preprosthetic Surgery',
    lecturer: 'Prof. Dr. Ali Al-Husseini',
    sourcePdfName: 'Preprosthetic_Surgery_c24d83c5.pdf',
    sourcePdfPath: './assets/aistudio/Preprosthetic_Surgery_c24d83c5.pdf',
    summary:
      'Surgical modification of hard and soft edentulous tissues across ridge correction, vestibular extension, and ridge augmentation to establish stable, pain-free prosthetic foundations.',
    objectives: [
      'Explain edentulous bone loss dynamics (Tallgren 10× first-year resorption, 4:1 mandible-to-maxilla ratio, osteoporosis vs. osteomalacia).',
      'Compare ridge correction procedures: simple alveoloplasty, Dean’s vs. Obwegeser’s interseptal alveoloplasty, tori excision, genial tubercle & mylohyoid reduction.',
      'Select labial and lingual vestibuloplasty techniques (Kazanjian, Clark, Obwegeser, Trauner) and identify the ≥15 mm anterior mandibular bone height criterion.',
      'Evaluate ridge augmentation options (<15 mm or <5–8 mm risk): superior/inferior border grafting, sandwich osteotomy, visor osteotomy, sinus lift, and distraction osteogenesis.',
    ],
    sandbox3dTitles: [
      '3D Edentulous Resorption & Interseptal Alveoloplasty (Dean’s vs. Obwegeser’s) Lab',
      '3D Tori Excision, Mental Nerve Transposition & Ridge Augmentation Geometry Studio',
    ],
    sandbox2dTitles: [
      'Tallgren Resorption Curve & Osteoporosis vs. Osteomalacia Matrix Lab',
      'Vestibuloplasty Cross-Section Comparator (Kazanjian, Clark, Obwegeser, Trauner)',
      'Frenectomy (Cross-Diamond, Z-Plasty, V-Y, Lingual) & Soft Tissue Lesion Mapper',
      'Augmentation Graft Resorption & Distraction Osteogenesis Phase Planner',
    ],
    quiz: [
      {
        id: 'l2-q1',
        prompt:
          'During excision of a large midline palatal torus, why must the torus be sectioned into multiple segments with a bur before removal with chisel and mallet rather than excised en masse?',
        options: [
          { id: 'a', label: 'To prevent perforation into the nasal floor (oronasal communication) and palatal shelf fracture' },
          { id: 'b', label: 'To avoid damaging the Wharton’s duct papilla' },
          { id: 'c', label: 'To preserve the periosteal blood supply for a greenstick fracture' },
          { id: 'd', label: 'To allow immediate placement of a titanium reconstruction plate' },
        ],
        correctOptionId: 'a',
        explanation:
          'A palatal torus lies close to the thin nasal floor; attempting en masse removal risks fracturing the palatal shelf and creating an oronasal/oroantral communication.',
      },
      {
        id: 'l2-q2',
        prompt:
          'Which statement accurately distinguishes Dean’s interseptal alveoloplasty from Obwegeser’s modification?',
        options: [
          { id: 'a', label: 'Dean’s technique is used in the mandible and requires full labial mucoperiosteal flap reflection' },
          { id: 'b', label: 'Obwegeser’s modification repositions both labial and palatal cortices when maxillary overjet is gross' },
          { id: 'c', label: 'Dean’s technique uses an extraoral supraclavicular approach with a bone tray' },
          { id: 'd', label: 'Obwegeser’s modification is indicated only for isolated mandibular lingual tori' },
        ],
        correctOptionId: 'b',
        explanation:
          'Dean’s technique greenstick-fractures and compresses only the labial cortex palatally while maintaining labial periosteal attachment. When maxillary overjet is gross, Obwegeser’s modification cuts and repositions both labial and palatal cortices.',
      },
      {
        id: 'l2-q3',
        prompt:
          'According to Tallgren (1972) and lecture principles, how does edentulous mandibular bone loss compare with maxillary bone loss over time?',
        options: [
          { id: 'a', label: 'Maxillary bone loss is four times greater due to sinus pneumatization' },
          { id: 'b', label: 'Mandibular bone loss is four times greater than maxillary bone loss' },
          { id: 'c', label: 'Both jaws resorb equally after the first 6 months' },
          { id: 'd', label: 'First-year denture bone loss is half the rate of subsequent years' },
        ],
        correctOptionId: 'b',
        explanation:
          'Most bone loss occurs in the first year of denture wear (10× greater than subsequent years, up to 1 mm/yr), and mandibular bone loss is 4× greater than maxillary loss because the maxilla distributes compressive forces over a wider surface area.',
      },
      {
        id: 'l2-q4',
        prompt:
          'In Distraction Osteogenesis (DO) for extreme alveolar atrophy, what is the lecture-specified latency period and activation rate?',
        options: [
          { id: 'a', label: 'No latency period; activate 2 mm once weekly' },
          { id: 'b', label: '7-day latency period; activate 0.25–0.5 mm twice daily' },
          { id: 'c', label: '21-day latency period; activate 1.5 mm once daily' },
          { id: 'd', label: 'Immediate functional loading for 6 months prior to osteotomy' },
        ],
        correctOptionId: 'b',
        explanation:
          'After surgical osteotomy and device insertion, a 7-day latency period precedes distraction activation at 0.25–0.5 mm twice daily, followed by consolidation, appliance removal, and remodeling.',
      },
    ],
  },
  {
    id: 'lecture-3',
    number: 3,
    shortTab: '03. Trauma I: ATLS',
    title: 'Maxillofacial Trauma — ATLS & Primary Survey',
    lecturer: 'Dr. Hassanein Ahmed',
    sourcePdfName: 'Trauma_1_new_a9fe0591.pdf',
    sourcePdfPath: './assets/aistudio/Trauma_1_new_a9fe0591.pdf',
    summary:
      'Advanced Trauma Life Support (ATLS) ABCDE+F primary survey, airway and cervical spine protection, surgical airway techniques, thoracic emergencies, hemorrhagic shock resuscitation, and neuro/ocular triage.',
    objectives: [
      'Apply the trimodal mortality distribution and Golden Hour concept to maxillofacial trauma triage.',
      'Execute stepwise airway management while maintaining neutral cervical spine immobilization until C1–T1 clearance.',
      'Differentiate needle cricothyroidotomy (45 min oxygenation), surgical cricothyroidotomy, and surgical tracheostomy (2nd–3rd rings).',
      'Recognize thoracic emergencies (tension pneumothorax, flail chest, diaphragmatic rupture), hypovolemic shock (3:1 crystalloid, urine output), GCS < 8 airway risk, and vision-threatening injuries.',
    ],
    sandbox3dTitles: [
      '3D Cervical Spine Immobilization & Surgical Airway (Cricothyroidotomy vs. Tracheostomy) Lab',
      '3D Thoracic Ventilation Pathology & Postnasal Balloon Hemorrhage Control Studio',
    ],
    sandbox2dTitles: [
      'ATLS ABCDE+F Primary Survey & Trimodal Mortality Peak Simulator',
      'Interactive Glasgow Coma Scale (GCS 3–15) & Ipsilateral Pupil Neuro Lab',
      'Hypovolemic Shock 3:1 Crystalloid & Urine Output Adequacy Monitor',
      'Vision-Threatening Orbital Emergencies & Secondary Survey Checklist',
    ],
    quiz: [
      {
        id: 'l3-q1',
        prompt:
          'In an unconscious maxillofacial trauma patient with suspected anterior skull base fracture, which airway adjunct is specifically contraindicated?',
        options: [
          { id: 'a', label: 'Jaw thrust maneuver with cervical collar' },
          { id: 'b', label: 'Nasopharyngeal airway (NPA)' },
          { id: 'c', label: 'Endotracheal intubation' },
          { id: 'd', label: 'Surgical cricothyroidotomy' },
        ],
        correctOptionId: 'b',
        explanation:
          'Nasopharyngeal airways are contraindicated when there is a possibility of anterior skull base fracture (risk of intracranial insertion).',
      },
      {
        id: 'l3-q2',
        prompt:
          'Why do many surgeons convert an emergency surgical cricothyroidotomy to a formal tracheostomy (2nd–3rd tracheal rings) within 24 hours?',
        options: [
          { id: 'a', label: 'Needle cricothyroidotomy only oxygenates for 10 minutes' },
          { id: 'b', label: 'Cricothyroidotomy carries a higher risk of glottic and subglottic stenosis' },
          { id: 'c', label: 'The cricothyroid membrane cannot accommodate any tube' },
          { id: 'd', label: 'Tracheostomy prevents the need for cervical spine radiographs' },
        ],
        correctOptionId: 'b',
        explanation:
          'Surgical cricothyroidotomy is the fastest surgical airway, but it is associated with a higher risk of glottic and subglottic stenosis than formal tracheostomy, so conversion within 24 hours is often preferred.',
      },
      {
        id: 'l3-q3',
        prompt:
          'Which Glasgow Coma Scale (GCS) threshold defines a trauma patient as unable to protect their own airway, and what urine output indicates inadequate resuscitation in an adult?',
        options: [
          { id: 'a', label: 'GCS < 8; adult urine output < 0.5 mL/kg/hr' },
          { id: 'b', label: 'GCS < 12; adult urine output < 2.0 mL/kg/hr' },
          { id: 'c', label: 'GCS < 10; adult urine output < 1.0 mL/kg/hr' },
          { id: 'd', label: 'GCS < 6; adult urine output < 0.1 mL/kg/hr' },
        ],
        correctOptionId: 'a',
        explanation:
          'Any patient with GCS < 8 should be considered unable to protect their airway. Inadequate fluid replacement is indicated by urine output below 0.5 mL/kg/hr in adults (1 mL/kg/hr in children, 2 mL/kg/hr in infants < 1 year).',
      },
      {
        id: 'l3-q4',
        prompt:
          'How long should dual-catheter postnasal balloon packs typically remain in situ when controlling profuse nasopharyngeal hemorrhage?',
        options: [
          { id: 'a', label: '2–4 hours' },
          { id: 'b', label: '24–48 hours' },
          { id: 'c', label: '7–10 days' },
          { id: 'd', label: '3 weeks' },
        ],
        correctOptionId: 'b',
        explanation:
          'Postnasal packs or saline-inflated Foley balloon catheters wedged into the post-nasal space should be kept in situ for 24–48 hours.',
      },
    ],
  },
  {
    id: 'lecture-4',
    number: 4,
    shortTab: '04. Trauma II: Mandible',
    title: 'Fractures of the Mandible',
    lecturer: 'Dr. Hassanein Ahmed',
    sourcePdfName: 'TRAUMA_2_caf9c057.pdf',
    sourcePdfPath: './assets/aistudio/TRAUMA_2_caf9c057.pdf',
    summary:
      'Mandibular fracture biomechanics, direct/indirect impact vectors, horizontal and vertical muscle-pull favorableness, trauma imaging, closed IMF vs. ORIF osteosynthesis, teeth in the fracture line, and condylar/pediatric/edentulous considerations.',
    objectives: [
      'Analyze cortical compression vs. tension forces, anatomic weak lines (canine, impacted 3rd molar), and direct/indirect fracture pairs (e.g., Guardsman’s fracture).',
      'Determine horizontal and vertical favorableness at the mandibular angle based on masseter, temporalis, and medial pterygoid pulls.',
      'Select trauma views (OPG + PA mandible, 30° Townes / reverse Townes) and differentiate closed IMF vs. ORIF (Champy monocortical miniplates, lag screws, load-bearing plates).',
      'Apply absolute vs. relative indications for tooth extraction in the fracture line, condylar Line A classification, and pediatric/edentulous protocols.',
    ],
    sandbox3dTitles: [
      '3D Mandibular Biomechanics, Direct/Indirect Vectors & Angle Favorableness Lab',
      '3D Mandibular ORIF Osteosynthesis, Condylar Line A & Closed IMF Studio',
    ],
    sandbox2dTitles: [
      'Mandibular Classification & Pathognomonic Signs Matrix',
      'Trauma Radiology Projection Lab (OPG, PA, 30° Townes, Reverse Townes)',
      'Teeth in the Fracture Line Decision Engine (7 Absolute vs. 3 Relative)',
      'Immobilization Period Calculator & Union Complications Comparator',
    ],
    quiz: [
      {
        id: 'l4-q1',
        prompt:
          'A patient sustains a direct blow to the chin (symphyseal fracture) and exhibits premature posterior tooth contact with an anterior open bite. Which indirect fracture pattern should you immediately suspect?',
        options: [
          { id: 'a', label: 'Isolated coronoid process fracture' },
          { id: 'b', label: 'Bilateral subcondylar fractures (Guardsman’s / parade ground fracture)' },
          { id: 'c', label: 'Unilateral dentoalveolar avulsion' },
          { id: 'd', label: 'Stafne bone cavity' },
        ],
        correctOptionId: 'b',
        explanation:
          'A direct symphyseal fracture often transmits tensile force posteriorly causing bilateral indirect subcondylar fractures (Guardsman’s fracture). Condylar displacement shortens the ramus, producing premature posterior contact and an anterior open bite.',
      },
      {
        id: 'l4-q2',
        prompt:
          'Which statement correctly describes Champy’s miniplate osteosynthesis vs. load-bearing non-compression rigid plates?',
        options: [
          { id: 'a', label: 'Miniplates use 2 mm monocortical screws along tension/torsion lines for semi-rigid load-sharing fixation' },
          { id: 'b', label: 'Miniplates must always be placed via an extraoral approach with bicortical screws' },
          { id: 'c', label: 'Non-compression rigid plates are contraindicated in infected or comminuted fractures' },
          { id: 'd', label: 'Lag screws are ideal for angle fractures because the inferior alveolar canal has no risk there' },
        ],
        correctOptionId: 'a',
        explanation:
          'Miniplates provide semi-rigid load-sharing fixation along tension and torsion lines using 2 mm monocortical screws, protecting the inferior alveolar nerve and tooth roots. Load-bearing non-compression rigid plates require bicortical screws at the inferior border for infected, comminuted, or continuity-defect fractures.',
      },
      {
        id: 'l4-q3',
        prompt:
          'On a lateral view of the condylar region, how is Line A defined for classifying condylar neck vs. condylar base fractures?',
        options: [
          { id: 'a', label: 'A line connecting the mental foramen to the lingula' },
          { id: 'b', label: 'A perpendicular line through the sigmoid notch to the tangent of the posterior ramus' },
          { id: 'c', label: 'A horizontal line along the occlusal plane of mandibular molars' },
          { id: 'd', label: 'A line connecting the frontonasal and frontozygomatic sutures' },
        ],
        correctOptionId: 'b',
        explanation:
          'Line A runs perpendicular through the sigmoid notch to the tangent of the ramus: neck fractures run >50% above Line A; base fractures run behind the mandibular foramen and >50% below Line A.',
      },
      {
        id: 'l4-q4',
        prompt:
          'In an edentulous, ultra-thin atrophic mandible, why is blood supply and surgical exposure a critical consideration during ORIF?',
        options: [
          { id: 'a', label: 'Blood supply is predominantly endosteal, so wide periosteal stripping accelerates healing' },
          { id: 'b', label: 'Blood supply is predominantly periosteal due to diminished endosteal flow, requiring minimum exposure' },
          { id: 'c', label: 'Gunning splints are ideal for unfavorable angle and condylar fractures' },
          { id: 'd', label: 'Immobilization in healthy adults requires 12 weeks by default' },
        ],
        correctOptionId: 'b',
        explanation:
          'In the edentulous atrophic mandible, endosteal blood supply diminishes and vascularity relies heavily on the periosteum; therefore, when ORIF is required, periosteal stripping must be minimized.',
      },
    ],
  },
  {
    id: 'lecture-5',
    number: 5,
    shortTab: '05. Trauma III: Dentoalveolar',
    title: 'Dentoalveolar & Soft Tissue Injuries',
    lecturer: 'Dr. Hassanein Ahmed',
    sourcePdfName: 'trauma_3_b8e1f7e0.pdf',
    sourcePdfPath: './assets/aistudio/trauma_3_b8e1f7e0.pdf',
    summary:
      'Etiology and biomechanics of dentoalveolar trauma, WHO/clinical classification of dental, periodontal, alveolar, and mucosal injuries, avulsion storage media and splinting, and 5-step soft tissue laceration/abrasion repair.',
    objectives: [
      'Correlate impact velocity (low vs. high), object sharpness, and Class II overjet with crown fracture vs. luxation patterns.',
      'Differentiate concussion, subluxation, intrusive, extrusive, lateral luxation, and avulsion, including percussion sounds and primary vs. permanent management.',
      'Rank avulsion storage media (HBSS, milk, saliva, saline, water) and apply correct splint types and durations.',
      'Execute abrasion foreign-body tattoo prevention, track ecchymosis color resolution, and perform 5-step inside-out layered laceration repair.',
    ],
    sandbox3dTitles: [
      '3D Tooth & Alveolar Socket Trauma, Luxation & Percussion Physics Lab',
      '3D Dentoalveolar Splinting & Inside-Out Soft Tissue Laceration Closure Studio',
    ],
    sandbox2dTitles: [
      'Avulsion Extra-Alveolar Dry Time & Storage Media Viability Lab',
      'Root Fracture Level & Primary vs. Permanent Treatment Flowchart',
      'Post-Traumatic Discoloration (Yellow vs. Grey), Resorption & Ankylosis Lab',
      'Soft Tissue Abrasion Tattooing Prevention & Ecchymosis Color Timeline',
    ],
    quiz: [
      {
        id: 'l5-q1',
        prompt:
          'Upon tapping a traumatized maxillary central incisor with a mouth mirror handle, you hear a sharp "hard metallic ring" rather than a dull sound. What does this indicate?',
        options: [
          { id: 'a', label: 'Subluxation with widened periodontal ligament space' },
          { id: 'b', label: 'Tooth locked into alveolar bone (e.g., intrusive/lateral luxation or ankylosis)' },
          { id: 'c', label: 'Uncomplicated enamel infraction only' },
          { id: 'd', label: 'Normal healthy periodontal ligament response' },
        ],
        correctOptionId: 'b',
        explanation:
          'A hard metallic percussion sound is elicited from teeth locked into bone (intrusion/ankylosis), whereas a dull sound indicates a subluxated tooth.',
      },
      {
        id: 'l5-q2',
        prompt:
          'Why is tap water considered the least desirable storage medium for an avulsed tooth?',
        options: [
          { id: 'a', label: 'Its hypertonic environment precipitates calcium crystals on cementum' },
          { id: 'b', label: 'Its hypotonic environment causes periodontal ligament cell lysis' },
          { id: 'c', label: 'It prevents physiological splint movement after replantation' },
          { id: 'd', label: 'It causes immediate yellow tertiary dentin obliteration' },
        ],
        correctOptionId: 'b',
        explanation:
          'Water is hypotonic and causes PDL cell lysis. Milk (available, compatible pH, maintains PDL vitality ~3 hours), HBSS, saliva, or saline are far superior.',
      },
      {
        id: 'l5-q3',
        prompt:
          'Which internal discoloration pattern after dental trauma indicates pulp necrosis rather than pulp canal obliteration?',
        options: [
          { id: 'a', label: 'Yellow discoloration from laying down of tertiary dentin' },
          { id: 'b', label: 'Grey discoloration from noxious by-products penetrating dentinal tubules' },
          { id: 'c', label: 'Greenish surface stain from chlorhexidine mouthwash' },
          { id: 'd', label: 'Translucent bluish hue from a superficial mucocele' },
        ],
        correctOptionId: 'b',
        explanation:
          'Canal obliteration by tertiary dentin causes yellow discoloration, whereas pulp necrosis releases noxious by-products into dentinal tubules leading to progressive grey discoloration.',
      },
      {
        id: 'l5-q4',
        prompt:
          'When evaluating an abrasion and lip laceration with missing tooth fragments, what radiographic adjustment is used to detect fragments embedded in the lip or cheek?',
        options: [
          { id: 'a', label: 'Double the normal exposure time on a panoramic OPG' },
          { id: 'b', label: 'Place film inside the soft tissues labial to the alveolus at ~1/3 of normal exposure time' },
          { id: 'c', label: '30° Townes projection at maximum kilovoltage' },
          { id: 'd', label: 'Sialography with lipiodol contrast dye' },
        ],
        correctOptionId: 'b',
        explanation:
          'Soft-tissue foreign bodies in lips/cheeks are imaged by placing film inside the soft tissues labial to the alveolus using approximately one-third of the normal radiographic exposure time.',
      },
    ],
  },
  {
    id: 'lecture-6',
    number: 6,
    shortTab: '06. Trauma IV: Midface & Orbit',
    title: 'Fractures of the Middle Third of the Facial Skeleton',
    lecturer: 'Dr. Hassanein Ahmed',
    sourcePdfName: 'TRAUMA_4_ea84f2f4.pdf',
    sourcePdfPath: './assets/aistudio/TRAUMA_4_ea84f2f4.pdf',
    summary:
      'Midfacial buttress mechanics, Le Fort I–III fractures, palatal and zygomatic complex injuries, orbital blow-out fractures, nasal/NOE fractures, and sight-saving management of retrobulbar hemorrhage.',
    objectives: [
      'Map the three vertical and three horizontal midfacial buttresses and trace Le Fort I (Guerin), II (pyramidal), and III (craniofacial disjunction) paths.',
      'Diagnose CSF rhinorrhea (tramline sign, beta-2 transferrin) and interpret Water’s 10°/30° Campbell-Trapnell lines and hanging-drop signs.',
      'Differentiate indirect zygomatic reduction approaches (Gillies, Keen, Quinn, percutaneous) and open surgical exposures (subciliary, transconjunctival, coronal).',
      'Recognize orbital blow-out entrapment (forced duction test, >2 mm enophthalmos), NOE telecanthus (>35 mm), septal hematoma, and retrobulbar hemorrhage emergency decompression.',
    ],
    sandbox3dTitles: [
      '3D Midfacial Buttresses, Le Fort I–III Disjunction & ORIF Plate Studio',
      '3D Zygomatic Complex, Orbital Blow-Out & NOE Telecanthus Simulator',
    ],
    sandbox2dTitles: [
      'Campbell-Trapnell 5 Lines & Water’s / Lateral Radiology Interpreter',
      'CSF Rhinorrhea Diagnostic Lab & Retrobulbar Hemorrhage Emergency Protocol',
      'Facial Surgical Approaches & Cosmetic Scar Explorer',
      'Nasal Fracture Planes (1–3), Kiesselbach’s Plexus & Septal Hematoma Lab',
    ],
    quiz: [
      {
        id: 'l6-q1',
        prompt:
          'Which biochemical test is accepted as the best and most specific diagnostic method to confirm CSF rhinorrhea in a midfacial fracture patient?',
        options: [
          { id: 'a', label: 'Glucose dipstick strip of nasal fluid' },
          { id: 'b', label: 'Beta-2 transferrin assay' },
          { id: 'c', label: 'Total protein concentration alone' },
          { id: 'd', label: 'Serum uric acid' },
        ],
        correctOptionId: 'b',
        explanation:
          'Glucose and protein testing are neither sensitive nor specific due to blood/lacrimal contamination. Beta-2 transferrin is a brain-specific variant of transferrin and is the gold-standard diagnostic test.',
      },
      {
        id: 'l6-q2',
        prompt:
          'In the Gillies temporal approach for an isolated depressed zygomatic arch fracture, through which anatomical plane is the Rowe’s or Bristow’s elevator passed?',
        options: [
          { id: 'a', label: 'Superficial to the deep temporal fascia and superficial to the skin' },
          { id: 'b', label: 'Deep to the deep temporal fascia, superficial to the temporalis muscle, and deep to the zygoma' },
          { id: 'c', label: 'Through the maxillary sinus via the canine fossa' },
          { id: 'd', label: 'Subperiosteally beneath the coronoid process via the floor of mouth' },
        ],
        correctOptionId: 'b',
        explanation:
          'Because the deep temporal fascia attaches to the superior surface of the zygomatic arch while the temporalis muscle passes beneath it, incising the temporal fascia lets the elevator glide on the temporalis muscle surface directly deep to the zygomatic arch.',
      },
      {
        id: 'l6-q3',
        prompt:
          'Following reduction of a zygomatic fracture, a patient develops acute eye pain, proptosis, tense globe, decreasing visual acuity, dilated pupil, and loss of direct light reflex. What is the immediate emergency surgical and medical management?',
        options: [
          { id: 'a', label: 'Delay surgery for 7–10 days until edema subsides and apply warm compresses' },
          { id: 'b', label: 'Immediate orbital decompression (reopen access / lateral canthotomy) + IV 20% mannitol (1 g/kg), acetazolamide 500 mg, and IV dexamethasone (3–4 mg/kg)' },
          { id: 'c', label: 'Apply a Plaster of Paris nasal splint and discharge with oral ibuprofen' },
          { id: 'd', label: 'Perform immediate transnasal canthopexy without decompression' },
        ],
        correctOptionId: 'b',
        explanation:
          'Retrobulbar hemorrhage causes orbital compartment syndrome and threatens blindness via posterior ciliary vessel compression. Immediate surgical decompression (reopening wound or lateral canthotomy) plus IV mannitol, acetazolamide, and high-dose dexamethasone is an acute emergency.',
      },
      {
        id: 'l6-q4',
        prompt:
          'What inner intercanthal measurement is generally indicative of medial canthal displacement (telecanthus) in Naso-Orbito-Ethmoidal (NOE) fractures?',
        options: [
          { id: 'a', label: 'Greater than 20 mm' },
          { id: 'b', label: 'Greater than 35 mm' },
          { id: 'c', label: 'Less than 15 mm' },
          { id: 'd', label: 'Greater than 60 mm' },
        ],
        correctOptionId: 'b',
        explanation:
          'An inner intercanthal distance greater than 35 mm with rounding of the medial canthus indicates telecanthus and canthal displacement in NOE fractures.',
      },
    ],
  },
  {
    id: 'lecture-7',
    number: 7,
    shortTab: '07. Benign Oral Cysts',
    title: 'Benign Cystic Lesions of the Oral Cavity',
    lecturer: 'A.M.D. Ali Al-Husseini',
    sourcePdfName: 'Benign_cystic_lesion_of_the_oral_cavity_d06d000f.pdf',
    sourcePdfPath: './assets/aistudio/Benign_cystic_lesion_of_the_oral_cavity_d06d000f.pdf',
    summary:
      'Pathogenesis and classification of intraosseous odontogenic, non-odontogenic, non-epithelial, and soft tissue cysts; radiographic & 18G aspiration diagnostics; and operative management via marsupialization, enucleation, Carnoy’s solution, or resection.',
    objectives: [
      'Classify jaw and oral soft tissue cysts by epithelial/non-epithelial origin and tooth vitality status.',
      'Recognize pathognomonic radiographic and aspirate profiles (OKC cheesy keratin & AP growth, dentigerous circumferential/lateral/coronal, nasopalatine >6 mm heart-shaped, solitary scalloped vs. Stafne below IAC, ABC venous blood).',
      'Differentiate indications and contraindications of Marsupialization vs. Enucleation, including why marsupialization is incorrect for keratocysts.',
      'Apply Bramley’s OKC surgical protocol, Carnoy’s solution chemical fixation, and soft-tissue cyst excisions (mucocele, plunging ranula, dermoid).',
    ],
    sandbox3dTitles: [
      '3D Intraosseous Cyst Growth, Mandibular Canal & Vitality Explorer',
      '3D Marsupialization Decompression vs. Enucleation & Carnoy’s Protocol Simulator',
    ],
    sandbox2dTitles: [
      'Interactive Jaw & Soft Tissue Cyst Taxonomy Tree',
      '18G Aspiration Needle, Tooth Vitality & Contrast Dye Diagnostic Workbench',
      'Odontogenic Keratocyst Recurrence & Bramley Surgical Matrix',
      'Soft Tissue Cysts (Plunging Ranula, Dermoid, Mucocele, Nasolabial) Anatomy Lab',
    ],
    quiz: [
      {
        id: 'l7-q1',
        prompt:
          'Why is marsupialization considered incorrect treatment for an Odontogenic Keratocyst (Primordial Cyst), and what is its hallmark growth pattern?',
        options: [
          { id: 'a', label: 'It has a high recurrence rate (5–60%) due to fragile lining, satellite cysts, and infiltrative potential; it grows anteroposteriorly within medullary bone with late cortical expansion' },
          { id: 'b', label: 'It always transforms into an aneurysmal bone cyst after decompression' },
          { id: 'c', label: 'It is caused by a non-vital tooth apex and resolves with RCT alone' },
          { id: 'd', label: 'It contains air only and requires no surgical intervention' },
        ],
        correctOptionId: 'a',
        explanation:
          'OKCs grow initially in an anteroposterior direction inside the medullary space so expansion occurs late. Because of satellite cysts, thin fragile lining, and infiltrative potential (5–60% recurrence), marsupialization is incorrect; enucleation (with Carnoy’s/5-FU) or marginal/en bloc resection per Bramley is indicated.',
      },
      {
        id: 'l7-q2',
        prompt:
          'On a panoramic radiograph, how do you distinguish a Solitary (Traumatic) Bone Cyst from a Stafne’s Bone Cavity?',
        options: [
          { id: 'a', label: 'Solitary bone cyst lies below the inferior alveolar canal and yields air; Stafne lies above the canal with scalloped borders' },
          { id: 'b', label: 'Solitary bone cyst lies above the inferior alveolar canal with scalloped borders around vital roots; Stafne lies beneath the canal and requires no surgery' },
          { id: 'c', label: 'Both are non-vital inflammatory cysts requiring apicoectomy' },
          { id: 'd', label: 'Stafne’s bone cavity yields dark venous blood on aspiration' },
        ],
        correctOptionId: 'b',
        explanation:
          'Solitary bone cysts are virtually confined above the inferior alveolar canal with characteristic scalloping around vital tooth roots. Stafne’s bone cavity is a developmental salivary depression below the inferior alveolar canal posterior to the first molar requiring only radiographic follow-up.',
      },
      {
        id: 'l7-q3',
        prompt:
          'A wide-bore (18G) needle aspiration of a rapidly enlarging posterior mandibular lesion with soap-bubble radiolucency yields dark venous blood. What is the diagnosis and what treatment is strictly contraindicated?',
        options: [
          { id: 'a', label: 'Radicular cyst; contraindicated: endodontic therapy' },
          { id: 'b', label: 'Aneurysmal Bone Cyst (ABC); contraindicated: radiotherapy (risk of post-radiation sarcoma)' },
          { id: 'c', label: 'Nasopalatine duct cyst; contraindicated: palatal flap' },
          { id: 'd', label: 'Dentigerous cyst; contraindicated: curettage' },
        ],
        correctOptionId: 'b',
        explanation:
          'Aneurysmal bone cysts yield dark venous blood on aspiration and show ballooning/soap-bubble radiolucency. Curettage or local excision with grafting is used; radiotherapy is strictly contraindicated due to post-radiation sarcoma risk.',
      },
      {
        id: 'l7-q4',
        prompt:
          'What is the definitive surgical treatment to prevent recurrence of both superficial and plunging ranulas?',
        options: [
          { id: 'a', label: 'Simple needle aspiration and observation' },
          { id: 'b', label: 'Marsupialization alone of the floor-of-mouth dome' },
          { id: 'c', label: 'Intraoral surgical removal of the sublingual salivary gland (removing the secreting source)' },
          { id: 'd', label: 'Topical anticholinergic cream for 48 hours' },
        ],
        correctOptionId: 'c',
        explanation:
          'Marsupialization of a ranula frequently leads to recurrence; intraoral surgical excision of the sublingual gland removes the secreting source for both superficial and plunging varieties.',
      },
    ],
  },
];
