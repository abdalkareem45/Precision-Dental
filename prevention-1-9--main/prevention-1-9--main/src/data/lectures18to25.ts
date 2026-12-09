import { LectureData } from '../types/lecture';

export const LECTURES_18_TO_25: LectureData[] = [
  {
    id: 'lec-18',
    number: 18,
    shortLabel: 'Lec 18',
    title: 'Saliva & Dental Caries',
    arabicTitle: 'اللعاب وتسوس الأسنان',
    lecturer: 'Dr. Nada Jafer Radhi',
    sourceLabel: 'Lecture 5 / 5th Stage · Salivary Physiology',
    pdfPath: './assets/aistudio/lec_18_1d36785d.pdf',
    category: 'Oral Physiology',
    objectives: [
      'Compare major (parotid serous, sublingual mucous, submandibular mixed) and minor glands (10% volume, 70% salivary proteins) and composition (99.5% water, 0.5% solids).',
      'Quantify oral clearance: 0.8–1.2 mL film over ~200 cm² (100 µm average, 10 µm palate), velocity 1–8 mm/min.',
      'Differentiate hyposalivation cut-offs (≤0.1 unstimulated vs 0.3 normal; ≤0.5–0.7 stimulated vs 1.5 normal mL/min) from xerostomia (25% general, 40% elderly).',
      'Model static vs dynamic anti-caries effects, bicarbonate (pH 6.1–6.3) and phosphate (pH 6.8–7.0) buffers, and dynamic critical pH (~5.5).'
    ],
    keyConcepts: [
      {
        id: 'lec18-k1',
        title: 'Glandular Output Shifts',
        metric: '69% Resting → 50% Parotid',
        summary: 'Submandibular produces 69% of unstimulated saliva; upon stimulation, parotid rises from 20% to 50%. Daily secretion totals 0.5–1 liter.'
      },
      {
        id: 'lec18-k2',
        title: 'Flow Rate & Ductal Reabsorption',
        metric: 'pH · Na⁺ · Ca²⁺ · HCO₃⁻ ↑',
        summary: 'Faster flow reduces Na⁺/Cl⁻ ductal reabsorption: pH, protein, Na⁺, Ca²⁺, Cl⁻, and HCO₃⁻ rise while Mg²⁺, K⁺, and PO₄ fall.'
      },
      {
        id: 'lec18-k3',
        title: 'Hyposalivation vs Xerostomia',
        metric: '0.1 / 0.5–0.7 mL/min',
        summary: 'Hyposalivation is objective low flow; xerostomia is subjective dryness (can occur with normal flow, e.g., mouth breathing). Managed with 0.05% daily F⁻, low sugar, artificial saliva, sealants.'
      },
      {
        id: 'lec18-k4',
        title: 'Stephan Curve & Buffers',
        metric: 'HCO₃⁻ + H⁺ ⇌ H₂CO₃ ⇌ H₂O + CO₂',
        summary: 'Normal salivary pH is 6.7–7.4. Bicarbonate buffers maximally at pH 6.1–6.3 (CO₂ escapes); phosphate buffers at 6.8–7.0. Enamel dissolves below critical pH (~5.5).'
      }
    ],
    clinicalCaution:
      'Critical pH (~5.5) is a dynamic variable rather than a fixed constant because individual saliva total calcium and phosphate concentrations vary. Antidepressants, diuretics, antihistamines, and antihypertensives frequently reduce flow.',
    sandboxes3D: [
      {
        id: 'lec18-3d-1',
        title: '3D Salivary Gland & Ductal Ion Reabsorption Rig',
        subtitle: 'Parotid, Submandibular, Sublingual & Minor Gland Flow Dynamics',
        learningGoal: 'Adjust salivary flow rate from sleep/hyposalivation to sour-taste stimulation and watch gland dominance and ductal Na⁺/Cl⁻ reabsorption respond.',
        family: 'saliva-fluoride-systemic',
        variant: 'salivary-glands',
        initialPromptHint: 'Scrub Flow Rate (0.05 → 2.0 mL/min) · Switch Resting vs Sour/Chewing Stimulus',
        slider: {
          id: 'flowRate',
          label: 'Salivary Flow Rate',
          unit: 'mL/min',
          min: 0.05,
          max: 2.0,
          step: 0.05,
          defaultValue: 0.3
        },
        modes: [
          { id: 'resting', label: 'Unstimulated (Submand. 69%)' },
          { id: 'stimulated', label: 'Chewing / Acid (Parotid 50%)' },
          { id: 'hyposalivation', label: 'Hyposalivation (<0.1)' }
        ],
        partInspectorNotes: {
          parotid: 'Parotid Gland (Serous): 20% unstimulated → 50% stimulated; rich in amylase, lipase, and peroxidase.',
          submandibular: 'Submandibular (Mixed): 69% of resting saliva; protects mandibular incisors.',
          minor: 'Minor Glands & Sublingual (Mucous): Minor glands contribute 10% volume but ~70% of salivary proteins + fluoride.'
        }
      },
      {
        id: 'lec18-3d-2',
        title: '3D Salivary Film Thickness & Stephan Buffer Lab',
        subtitle: '10–100 µm Salivary Film, Clearance Streams & Enamel Critical pH',
        learningGoal: 'Vary plaque pH and film thickness (10 µm palate vs 100 µm average) to watch bicarbonate neutralisation (H₂O + CO₂ escape) and Ca²⁺/PO₄³⁻ enamel balance.',
        family: 'tooth-caries-crystal',
        variant: 'saliva-buffer-film',
        initialPromptHint: 'Scrub Plaque pH (4.2 → 7.4) & Salivary Film Thickness (5 → 120 µm)',
        slider: {
          id: 'ph',
          label: 'Plaque / Salivary pH',
          unit: 'pH',
          min: 4.2,
          max: 7.4,
          step: 0.1,
          defaultValue: 5.5
        },
        secondarySlider: {
          id: 'film',
          label: 'Salivary Film Thickness',
          unit: 'µm',
          min: 5,
          max: 120,
          step: 5,
          defaultValue: 100
        },
        modes: [
          { id: 'bicarbonate', label: 'Bicarbonate (pH 6.1–6.3)' },
          { id: 'phosphate', label: 'Phosphate Low-Flow (6.8–7.0)' },
          { id: 'xerostomia', label: 'Xerostomia (<10 µm Film)' }
        ],
        partInspectorNotes: {
          enamel: 'Enamel Surface: Below dynamic critical pH (~5.5), plaque fluid becomes undersaturated and HA dissolves.',
          film: 'Clearance Velocity: 1–8 mm/min toward throat; slowest in upper anterior, fastest in lower jaw.',
          ions: 'Static vs Dynamic Action: Static supersaturation operates continuously; dynamic buffering activates on Stephan curve.'
        }
      }
    ],
    sandboxes2D: [
      {
        id: 'lec18-2d-1',
        title: 'Resting vs Stimulated Gland Mixer',
        subtitle: '69% Submandibular vs 50% Parotid · Ion shifts with flow rate',
        widgetKey: '18-glands',
        learningGoal: 'Observe how flow rate alters gland contribution and pushes pH, Na⁺, Ca²⁺, Cl⁻, HCO₃⁻ up while K⁺, Mg²⁺, PO₄ fall.'
      },
      {
        id: 'lec18-2d-2',
        title: 'Oral Clearance & Film Velocity Map',
        subtitle: '0.8–1.2 mL across 200 cm² · 10 µm palate vs 100 µm · 1–8 mm/min',
        widgetKey: '18-clearance',
        learningGoal: 'Explore regional film thickness and floor-of-mouth streams in healthy vs xerostomic mouths.'
      },
      {
        id: 'lec18-2d-3',
        title: 'Hyposalivation vs Xerostomia Screener',
        subtitle: '0.1 / 0.5–0.7 cut-offs vs 0.3 / 1.5 normal · Medications & posture',
        widgetKey: '18-hyposalivation',
        learningGoal: 'Test age, gland size, body position (standing > sitting > lying ≈ 0 sleep), and circadian peaks.'
      },
      {
        id: 'lec18-2d-4',
        title: 'Bicarbonate / Phosphate Buffer & Stephan Curve',
        subtitle: 'HCO₃⁻ + H⁺ ⇌ H₂CO₃ ⇌ H₂O + CO₂ & Dynamic Critical pH (~5.5)',
        widgetKey: '18-stephan-buffer',
        learningGoal: 'Simulate sugar challenge pH drops and watch stimulated bicarbonate buffering restore neutrality.'
      }
    ],
    quiz: [
      {
        id: 'lec18-q1',
        question: 'Which salivary gland secretes the greatest proportion (69%) of unstimulated (resting) saliva?',
        options: [
          { id: 'a', text: 'Parotid gland' },
          { id: 'b', text: 'Submandibular gland' },
          { id: 'c', text: 'Minor labial glands' },
          { id: 'd', text: 'Sublingual gland' }
        ],
        correctOptionId: 'b',
        explanation: 'The submandibular gland produces 69% of unstimulated saliva; at high stimulated flow rates, the parotid contribution rises from 20% to 50%.'
      },
      {
        id: 'lec18-q2',
        question: 'What are the clinical cut-off values defining abnormally low flow (hyposalivation) for unstimulated and paraffin-stimulated whole saliva?',
        options: [
          { id: 'a', text: '0.3 mL/min unstimulated and 1.5 mL/min stimulated' },
          { id: 'b', text: '0.1 mL/min unstimulated and 0.5–0.7 mL/min stimulated' },
          { id: 'c', text: '1.0 mL/min unstimulated and 3.0 mL/min stimulated' },
          { id: 'd', text: '0.8 mL/min unstimulated and 1.2 mL/min stimulated' }
        ],
        correctOptionId: 'b',
        explanation: 'Normal values are around 0.3 mL/min (unstimulated) and 1.5 mL/min (stimulated); hyposalivation cut-offs are 0.1 mL/min and 0.5–0.7 mL/min (women/men).'
      },
      {
        id: 'lec18-q3',
        question: 'As salivary flow rate increases, which group of constituents INCREASES in concentration?',
        options: [
          { id: 'a', text: 'Magnesium, potassium, and phosphate' },
          { id: 'b', text: 'pH, protein, sodium, calcium, chloride, and bicarbonate' },
          { id: 'c', text: 'Only water and urea' },
          { id: 'd', text: 'Only potassium and magnesium' }
        ],
        correctOptionId: 'b',
        explanation: 'Higher flow means less ductal Na⁺/Cl⁻ reabsorption, so pH, protein, sodium, calcium, chloride, and bicarbonate rise while magnesium, potassium, and phosphate fall.'
      }
    ]
  },
  {
    id: 'lec-19',
    number: 19,
    shortLabel: 'Lec 19',
    title: 'Dietary Counseling in Dental Practice',
    arabicTitle: 'الاستشارة الغذائية في عيادة طب الأسنان',
    lecturer: 'Prof. Dr. Ban Sahib',
    sourceLabel: 'Lect 6 · 5th Class Prevention',
    pdfPath: './assets/aistudio/lec19_1c3952f2.pdf',
    category: 'Nutrition & Behavior',
    objectives: [
      'Distinguish the two pathways of diet action on oral tissues: local oral environment vs general nutrition.',
      'Calculate and interpret pediatric BMI-for-age percentiles (<5th, 5th–<85th, 85th–<95th, ≥95th) and explain why age, gender, and muscle mass matter.',
      'Compare dietary assessment tools (unannounced 24-hour recall, food diary/record, 50–150 item FFQ, semi-quantitative FFQ), RDAs, and the 5-group Food Pyramid.',
      'Design counseling plans addressing sugar physical form/retentiveness, directive vs non-directive style, neophobia, and the 4 motivation drivers.'
    ],
    keyConcepts: [
      {
        id: 'lec19-k1',
        title: 'Pediatric BMI-for-Age',
        metric: 'weight(kg) / height(m)²',
        summary: 'Children/teens require age- and gender-specific CDC percentiles: <5th underweight, 5th–<85th healthy, 85th–<95th at risk, ≥95th overweight. Does not measure muscle vs fat.'
      },
      {
        id: 'lec19-k2',
        title: 'Dietary Assessment Tools',
        metric: '24h · Diary · FFQ',
        summary: '24h recall (unannounced to reduce bias) & food diaries underestimate intake; FFQs (50–150 items) screen groups; semi-quantitative FFQs quantify serving size.'
      },
      {
        id: 'lec19-k3',
        title: 'Cariogenic Retentiveness',
        metric: 'Solid & Sticky > Liquid',
        summary: 'Solid/sticky sugars (cakes, toffee, sugared gum), liquids (soft drinks, ice cream), and slowly dissolved sweets behave differently; chewing-stimulant fibrous foods raise salivary flow.'
      },
      {
        id: 'lec19-k4',
        title: 'Neophobia & 4 Motivators',
        metric: 'Small Repeated Steps',
        summary: 'Humans are neophobic (fear new things); sustainable dietary change uses small repeated steps tied to self-preservation, recognition, religion, or money.'
      }
    ],
    clinicalCaution:
      'A single diet history is never adequate to assess nutritional deficiency or caries diet risk; combine multiple diet histories with clinical, biochemical, and anthropometric (BMI) assessment, and refer systemic nutrition disorders.',
    sandboxes3D: [
      {
        id: 'lec19-3d-1',
        title: '3D Food Pyramid & Oral Clearance Retentiveness Lab',
        subtitle: '5 Food Groups Servings + Solid/Sticky vs Fibrous Oral Retention',
        learningGoal: 'Stack the 5 Food Pyramid tiers to daily RDA targets and drop solid/sticky vs liquid vs fibrous foods onto a 3D molar to observe retention time and pH recovery.',
        family: 'counseling-diet-ecology',
        variant: 'food-pyramid-clearance',
        initialPromptHint: 'Switch Food Physical Form & Scrub Retention Time on the 3D molar',
        slider: {
          id: 'frequency',
          label: 'Fermentable Carb Exposures',
          unit: '/day',
          min: 1,
          max: 8,
          step: 1,
          defaultValue: 4
        },
        secondarySlider: {
          id: 'fiberRatio',
          label: 'Chewing-Stimulant Fibrous Foods',
          unit: '%',
          min: 0,
          max: 100,
          step: 10,
          defaultValue: 50
        },
        modes: [
          { id: 'sticky', label: 'Solid & Sticky (Toffee/Pastry)' },
          { id: 'liquid', label: 'Liquid (Soft Drink)' },
          { id: 'fibrous', label: 'Fibrous + Pyramid Balanced' }
        ],
        partInspectorNotes: {
          baseTier: 'Bread & Cereal (6–11/day) + Vegetables (3–5/day) + Fruits (2–4/day).',
          midTier: 'Milk Group (2–3/day) + Meat/Poultry/Fish/Egg (2–3/day).',
          topTier: 'Fats, Oils & Sweets (Use Sparingly): Solid/sticky & night snacks drive prolonged plaque acid.'
        }
      },
      {
        id: 'lec19-3d-2',
        title: '3D Dual-Pathway Nutrition & Counseling Space',
        subtitle: 'Local Oral Environment vs Systemic Nutrition + Neophobia Steps',
        learningGoal: 'Explore how local carbohydrate clearance interacts with systemic host resistance while stepping through Non-Directive vs Directive counseling.',
        family: 'counseling-diet-ecology',
        variant: 'diet-counseling-pathway',
        initialPromptHint: 'Adjust Stepwise Habit Change (1–5) & Compare Directive vs Non-Directive',
        slider: {
          id: 'stepProgress',
          label: 'Small-Step Habit Adoption',
          unit: 'steps',
          min: 1,
          max: 5,
          step: 1,
          defaultValue: 3
        },
        modes: [
          { id: 'nondirective', label: 'Non-Directive (Patient Decides)' },
          { id: 'directive', label: 'Directive (Clinician Decides)' },
          { id: 'night', label: 'Night Snack Elimination' }
        ],
        partInspectorNotes: {
          oralPath: 'Local Oral Pathway: Frequency, consistency, night snacks, and retentiveness on enamel.',
          systemicPath: 'General Nutrition Pathway: Protein, vitamins, and minerals supporting tissue resistance.',
          counseling: 'Overcoming Neophobia: Forced radical changes fail unless rapid benefit is seen; small repeated steps succeed.'
        }
      }
    ],
    sandboxes2D: [
      {
        id: 'lec19-2d-1',
        title: 'Pediatric BMI-for-Age & Percentile Lab',
        subtitle: 'weight(kg)/height(m)² · Age/Gender/Muscle Caveats',
        widgetKey: '19-bmi',
        learningGoal: 'Calculate BMI, classify percentile bands (<5th, 5–85th, 85–95th, ≥95th), and see why identical BMI values differ by age/sex.'
      },
      {
        id: 'lec19-2d-2',
        title: 'Dietary Assessment & 5-Food-Group Builder',
        subtitle: '24h Recall · Food Diary · FFQ · Semi-Q FFQ · RDAs',
        widgetKey: '19-assessment',
        learningGoal: 'Select the right dietary recording method and assemble daily servings across the 5 Food Pyramid groups.'
      },
      {
        id: 'lec19-2d-3',
        title: 'Sugar Consistency & Clearance Curve',
        subtitle: 'Solid/Sticky vs Liquid vs Slowly Dissolved vs Salivary Chewing',
        widgetKey: '19-consistency',
        learningGoal: 'Compare public-health cariogenic threat (e.g., bread vs sticky pastry vs night snacks).'
      },
      {
        id: 'lec19-2d-4',
        title: 'Counseling Style & 4 Motivators Studio',
        subtitle: 'Non-Directive vs Directive · Self-preservation, Recognition, Religion, Money',
        widgetKey: '19-counseling',
        learningGoal: 'Design a patient-tailored small-step counseling plan accounting for social context and neophobia.'
      }
    ],
    quiz: [
      {
        id: 'lec19-q1',
        question: 'Two children of different ages or genders have the exact same numeric BMI value, yet one is classified as overweight and the other is not. Why?',
        options: [
          { id: 'a', text: 'Adult BMI cut-offs are applied identically to children' },
          { id: 'b', text: 'Body fat changes normally with age and differs between boys and girls, shifting the BMI-for-age percentile' },
          { id: 'c', text: 'BMI is calculated using height squared divided by weight' },
          { id: 'd', text: 'Muscle weight is subtracted automatically in older children' }
        ],
        correctOptionId: 'b',
        explanation: 'For children and teens, BMI is interpreted via age- and gender-specific CDC growth percentiles because normal body fat changes with age and differs by sex.'
      },
      {
        id: 'lec19-q2',
        question: 'In a 24-hour dietary recall interview, why is the recall requested without giving the patient prior notice?',
        options: [
          { id: 'a', text: 'To shorten the dental appointment' },
          { id: 'b', text: 'To reduce bias so the patient does not alter eating habits beforehand' },
          { id: 'c', text: 'Because RDAs only apply to unannounced days' },
          { id: 'd', text: 'To avoid estimating portion sizes' }
        ],
        correctOptionId: 'b',
        explanation: 'Requesting the 24-h recall without prior notice reduces reporting/behavioral bias, while ordinary days and household food models improve accuracy.'
      },
      {
        id: 'lec19-q3',
        question: 'How does "non-directive" dietary counseling differ from "directive" counseling?',
        options: [
          { id: 'a', text: 'In non-directive counseling, the patient is passive and the counselor makes all decisions' },
          { id: 'b', text: 'In non-directive counseling, the counselor guides understanding so the patient makes their own final decision' },
          { id: 'c', text: 'Non-directive counseling ignores the patient’s social situation' },
          { id: 'd', text: 'Directive counseling relies purely on food pyramids' }
        ],
        correctOptionId: 'b',
        explanation: 'Non-directive counseling aids the patient in clarifying their situation so the patient makes their own final decision; in directive counseling the patient is passive.'
      }
    ]
  },
  {
    id: 'lec-20',
    number: 20,
    shortLabel: 'Lec 20',
    title: 'Cariogenic Potential of Bacteria',
    arabicTitle: 'القدرة المسببة للتسوس للبكتيريا',
    lecturer: 'Dr. Nada Jafer Radhi',
    sourceLabel: 'Lecture 4 / 5th Stage · Microbial Virulence',
    pdfPath: './assets/aistudio/lec_20_68b7e255.pdf',
    category: 'Cariology Microbiology',
    objectives: [
      'Explain how oral bacteria tolerate low pH (acidogenic & aciduric traits), regulate glycolysis, and synthesize EPS (glucans/fructans) and IPS (glycogen-like stores).',
      'Compare S. mutans (pellicle adhesins + sucrose-dependent glucans), S. sanguis, S. mitis, Lactobacilli (pH 3 deep dentin), Actinomyces (root caries), and Veillonella (lactate → weaker acid).',
      'Contrast the Specific, Nonspecific, and Ecological Plaque Hypotheses.',
      'Explain why high S. mutans counts can exist without demineralization (biofilm localization, Veillonella, alkali production from urea/arginine) and list 5 control strategies.'
    ],
    keyConcepts: [
      {
        id: 'lec20-k1',
        title: 'EPS & IPS Polysaccharides',
        metric: 'Glucans · Fructans · IPS',
        summary: 'EPS (glucans & labile fructans) build biofilm matrix; IPS glycogen-like stores sustain endogenous acid production (formic/acetic) when dietary sugars are absent.'
      },
      {
        id: 'lec20-k2',
        title: 'S. mutans vs Lactobacilli',
        metric: 'Initiator vs Deep Progression',
        summary: 'S. mutans initiates caries via adhesins & sucrose-dependent glucans + rapid lactic acid. Lactobacilli colonize smooth surfaces poorly but thrive at pH 3 in deep dentin lesions.'
      },
      {
        id: 'lec20-k3',
        title: 'Beneficial Veillonella & Alkali',
        metric: 'Lactate → Weaker Acid',
        summary: 'Veillonella converts lactic acid to weaker acids; S. salivarius (urea) and S. sanguinis (arginine) produce ammonia to raise local pH.'
      },
      {
        id: 'lec20-k4',
        title: '3 Plaque Hypotheses',
        metric: 'Specific · Nonspecific · Ecological',
        summary: 'Ecological plaque hypothesis holds that caries pathogens reside even at sound sites in low numbers until environmental shifts (sugar/low pH) drive dysbiosis.'
      }
    ],
    clinicalCaution:
      'Dental caries is the net result of synergistic and antagonistic interactions within dental plaque; detecting mutans streptococci alone does not prove active demineralization without assessing local biofilm pH and ecology.',
    sandboxes3D: [
      {
        id: 'lec20-3d-1',
        title: '3D S. mutans Adherence & EPS/IPS Metabolism Rig',
        subtitle: 'Pellicle Fimbriae vs Sucrose-Dependent Glucan Matrix & Endogenous IPS',
        learningGoal: 'Switch between Sucrose Feast (EPS glucan buildup + lactic acid) and Fasting Window (IPS glycogen breakdown to formic/acetic acid).',
        family: 'biofilm-microbiology',
        variant: 'smutans-eps-ips',
        initialPromptHint: 'Scrub Sucrose Availability & Switch Feast vs Endogenous IPS Fasting Mode',
        slider: {
          id: 'sucrose',
          label: 'Dietary Sucrose Availability',
          unit: '%',
          min: 0,
          max: 100,
          step: 10,
          defaultValue: 75
        },
        modes: [
          { id: 'sucrose', label: 'Sucrose-Dependent Glucans' },
          { id: 'pellicle', label: 'Pellicle Adhesin (Fimbriae)' },
          { id: 'fasting', label: 'Fasting (IPS Endogenous Acid)' }
        ],
        partInspectorNotes: {
          adhesin: 'Mechanism 1 (Pellicle Adhesins): Extracellular proteins on fimbriae bind acquired pellicle.',
          glucan: 'Mechanism 2 (Sucrose → Glucans): Sticky EPS polymer traps successive waves of bacteria.',
          ips: 'IPS Endogenous Reserve: Glycogen-like stores keep generating formic/acetic acid even between meals.'
        }
      },
      {
        id: 'lec20-3d-2',
        title: '3D Ecological Plaque Hypothesis & Species Crosstalk',
        subtitle: 'S. mutans + Lactobacillus vs Veillonella & Alkali Producers',
        learningGoal: 'Tune local sugar frequency and protective Veillonella / S. sanguinis populations to test why high MS does not always demineralize enamel.',
        family: 'biofilm-microbiology',
        variant: 'ecological-plaque',
        initialPromptHint: 'Adjust Sugar Frequency & Alkali/Lactate Consumers to shift the 3D community',
        slider: {
          id: 'acidChallenge',
          label: 'Acidogenic Sugar Frequency',
          unit: '%',
          min: 0,
          max: 100,
          step: 10,
          defaultValue: 55
        },
        secondarySlider: {
          id: 'alkali',
          label: 'Veillonella + Alkali Producers',
          unit: '%',
          min: 0,
          max: 100,
          step: 10,
          defaultValue: 50
        },
        modes: [
          { id: 'ecological', label: 'Ecological Hypothesis' },
          { id: 'specific', label: 'Specific Pathogen View' },
          { id: 'nonspecific', label: 'Nonspecific Overall Acid' }
        ],
        partInspectorNotes: {
          streptococci: 'S. mutans (Rattus, Sobrinus, Cricetus, Ferus): Acidogenic & aciduric cocci in chains.',
          lactobacilli: 'Lactobacilli: Gram+ bacilli surviving pH 3; exacerbate enamel lesions into deep dentin.',
          protective: 'Veillonella & Alkali: Veillonella consumes lactate; S. salivarius (urea) & S. sanguinis (arginine) generate NH₃.'
        }
      }
    ],
    sandboxes2D: [
      {
        id: 'lec20-2d-1',
        title: 'Bacterial Self-Protection & EPS/IPS Lab',
        subtitle: 'Glycolysis regulation, PTS inhibition, Glucans, Fructans & IPS',
        widgetKey: '20-eps-ips',
        learningGoal: 'Toggle sucrose vs starvation to observe how EPS matrix and IPS stores sustain acidogenesis.'
      },
      {
        id: 'lec20-2d-2',
        title: '5 Major Oral Genera Profiler',
        subtitle: 'S. mutans · S. sanguis/mitis · Lactobacilli · Actinomyces · Veillonella',
        widgetKey: '20-genera',
        learningGoal: 'Compare Gram stain, oxygen tolerance, pH floor, adherence, and primary lesion site.'
      },
      {
        id: 'lec20-2d-3',
        title: 'Plaque Hypotheses & Paradox Simulator',
        subtitle: 'Specific vs Nonspecific vs Ecological + High-MS Sound Enamel Paradox',
        widgetKey: '20-hypotheses',
        learningGoal: 'Simulate how Veillonella, biofilm localization, and urea/arginine alkali prevent cavitation despite high MS.'
      },
      {
        id: 'lec20-2d-4',
        title: '5-Pillar Colonization Control Lab',
        subtitle: 'Antimicrobials · Mechanical · Xylitol/Diet · Probiotics · Salivary Factors',
        widgetKey: '20-control',
        learningGoal: 'Combine ecological interventions to restore microbial homeostasis without eradicating commensals.'
      }
    ],
    quiz: [
      {
        id: 'lec20-q1',
        question: 'How can mutans streptococci be present in high numbers in dental plaque without causing demineralization of the underlying enamel?',
        options: [
          { id: 'a', text: 'Because mutans streptococci cannot produce lactic acid' },
          { id: 'b', text: 'Due to biofilm localization, presence of lactate-consuming Veillonella, and alkali (ammonia) production from urea/arginine' },
          { id: 'c', text: 'Because enamel dissolves only above pH 8.0' },
          { id: 'd', text: 'Because Lactobacilli neutralize all acids into water' }
        ],
        correctOptionId: 'b',
        explanation: 'High MS may not demineralize enamel if biofilm localization isolates it, Veillonella converts lactate to weaker acids, or S. salivarius/S. sanguinis produce alkali (NH₃).'
      },
      {
        id: 'lec20-q2',
        question: 'What is the primary role of Intracellular Polysaccharides (IPS) in cariogenic plaque bacteria?',
        options: [
          { id: 'a', text: 'They act as glycogen-like energy reserves converted to acid (formic/acetic) when dietary sugars are absent' },
          { id: 'b', text: 'They block bacterial attachment to the acquired pellicle' },
          { id: 'c', text: 'They mineralize plaque into calculus' },
          { id: 'd', text: 'They neutralize salivary bicarbonate' }
        ],
        correctOptionId: 'a',
        explanation: 'IPS are glycogen-like storage compounds metabolized during sugar-free periods, prolonging biofilm acid production.'
      },
      {
        id: 'lec20-q3',
        question: 'Which statement best characterizes Lactobacilli (LB) in the dental caries process?',
        options: [
          { id: 'a', text: 'They are the primary colonizers of clean smooth enamel surfaces' },
          { id: 'b', text: 'They are poor smooth-surface colonizers, aciduric down to pH 3, and exacerbate lesions into deep dentin' },
          { id: 'c', text: 'They are Gram-negative cocci that consume lactic acid' },
          { id: 'd', text: 'They only appear in edentulous newborns' }
        ],
        correctOptionId: 'b',
        explanation: 'Lactobacilli are Gram-positive bacilli that colonize smooth surfaces poorly, tolerate pH as low as 3, and progress initial enamel lesions into deep dentine.'
      }
    ]
  },
  {
    id: 'lec-21',
    number: 21,
    shortLabel: 'Lec 21',
    title: 'Microbiology of Caries & Biofilm Ecology',
    arabicTitle: 'علم الأحياء الدقيقة للتسوس وبيئة الغشاء الحيوي',
    lecturer: 'Dr. Nada Jafer Radhi',
    sourceLabel: 'Lecture 3 / 5th Stage · Oral Biofilm & Calculus',
    pdfPath: './assets/aistudio/lec_21_b27a2e72.pdf',
    category: 'Oral Biofilm Ecology',
    objectives: [
      'Describe oral cavity homeostasis (10¹⁴ total cells, 90% microbes, >700 oral species, 35–36 °C, pH 6.75–7.25) and acquisition from sterile newborn via maternal vertical transmission.',
      'Explain pioneer species (S. salivarius, S. mitis, S. oralis), non-shedding tooth eruption niche, microbial homeostasis, and aging/denture/medication effects.',
      'Trace the 5 stages of dental biofilm development (0.01–1 µm pellicle → 0–24h reversible attachment → 4–24h micro-colonies → 1–7d succession & O₂ fall → >1 wk climax palisades).',
      'Differentiate surface-specific caries flora and supragingival vs subgingival dental calculus mineralization.'
    ],
    keyConcepts: [
      {
        id: 'lec21-k1',
        title: 'Acquisition & Climax Homeostasis',
        metric: '35–36 °C · >700 Species',
        summary: 'Newborn mouth is sterile; vertical maternal saliva transmission brings pioneers (S. salivarius, S. mitis, S. oralis). Tooth eruption enables non-shedding biofilms (S. mutans, S. sanguis).'
      },
      {
        id: 'lec21-k2',
        title: '5-Stage Biofilm Maturation',
        metric: 'Minutes → >9 Days',
        summary: '0.01–1 µm permeable-selective pellicle → weak van der Waals/electrostatic → adhesin-receptor lock → coaggregation & O₂ drop → anaerobic climax palisades.'
      },
      {
        id: 'lec21-k3',
        title: 'Surface-Specific Caries Flora',
        metric: '4 Distinct Niches',
        summary: 'Smooth: S. mutans, S. salivarius, Actinomyces. Fissures: S. mutans, S. sanguinis, Lactobacilli, Actinomyces. Approximal/Cervical: Actinomyces, Gram-negatives/anaerobes.'
      },
      {
        id: 'lec21-k4',
        title: 'Dental Calculus Mineralization',
        metric: 'Supra vs Subgingival',
        summary: 'Deep plaque mineralizes under alkaline conditions & bacterial phospholipid initiators: supragingival (saliva opposite duct orifices) vs subgingival (blood serum GCF).'
      }
    ],
    clinicalCaution:
      'Frequent sugar intake disrupts dynamic microbial homeostasis, driving plaque pH from 7.0 below 4.5 (beyond the pH 5.0–5.5 enamel demineralization zone). Older adults on flow-reducing meds or wearing dentures show shifts toward lactobacilli and yeasts.',
    sandboxes3D: [
      {
        id: 'lec21-3d-1',
        title: '3D 5-Stage Dental Biofilm Maturation & Palisade Builder',
        subtitle: 'From 0.01–1 µm Acquired Pellicle to >9-Day Anaerobic Palisades & Calculus',
        learningGoal: 'Scrub Biofilm Age (0 hours → 14 days) to watch the pellicle adsorb, pioneer cocci attach, coaggregation build perpendicular palisades, O₂ fall, and deep calculus mineralize.',
        family: 'biofilm-microbiology',
        variant: 'biofilm-succession',
        initialPromptHint: 'Scrub Biofilm Maturation Time (0h → 14d) · Toggle Aerobic vs Anaerobic Depth',
        slider: {
          id: 'days',
          label: 'Biofilm Maturation Age',
          unit: 'days',
          min: 0,
          max: 14,
          step: 0.5,
          defaultValue: 5
        },
        modes: [
          { id: 'supragingival', label: 'Supragingival Palisades' },
          { id: 'subgingival', label: 'Subgingival Motile Matrix' },
          { id: 'calculus', label: 'Deep Calculus Mineralization' }
        ],
        partInspectorNotes: {
          pellicle: 'Acquired Pellicle (0.01–1 µm): Acellular salivary glycoprotein/phosphoprotein film; restricts ion transport.',
          pioneer: 'Initial Colonizers (56% total / 95% strep): S. sanguinis, S. oralis, S. mitis attach via adhesins.',
          climax: 'Climax (>7–9 days): Thick EPS matrix lowers O₂, shifting Streptococcus dominance to Actinomyces & obligate anaerobes.'
        }
      },
      {
        id: 'lec21-3d-2',
        title: '3D Oral Micro-Habitat & Surface Niche Map',
        subtitle: 'Smooth, Occlusal Fissure, Approximal, Cervical & Tongue Reservoir',
        learningGoal: 'Click anatomical regions on the 3D tooth & tongue complex to reveal each niche’s oxygen level, dominant flora, and calculus duct proximity.',
        family: 'biofilm-microbiology',
        variant: 'surface-niches',
        initialPromptHint: 'Select Tooth Surface Niche · Compare Oxygen & Dominant Microbiota',
        slider: {
          id: 'oxygen',
          label: 'Local Oxygen Tension',
          unit: '% O₂',
          min: 0,
          max: 21,
          step: 1,
          defaultValue: 8
        },
        modes: [
          { id: 'fissure', label: 'Occlusal Fissure' },
          { id: 'approximal', label: 'Approximal / Cervical' },
          { id: 'smooth', label: 'Smooth Surface' }
        ],
        partInspectorNotes: {
          smooth: 'Smooth Surface: S. mutans, S. salivarius, Actinomyces.',
          fissure: 'Occlusal Fissures: S. mutans, S. sanguinis, Lactobacilli, Actinomyces spp.',
          approximal: 'Approximal & Cervical: Actinomyces spp., Gram-negative bacteria, fewer streptococci, obligate anaerobes.'
        }
      }
    ],
    sandboxes2D: [
      {
        id: 'lec21-2d-1',
        title: 'Lifespan Acquisition & Homeostasis Timeline',
        subtitle: 'Sterile newborn → Vertical transmission → Eruption → Aging/Dentures',
        widgetKey: '21-acquisition',
        learningGoal: 'Trace pioneer species, climax community equilibrium, and aging shifts (yeasts, staphylococci, lactobacilli).'
      },
      {
        id: 'lec21-2d-2',
        title: '5-Stage Biofilm & Physico-Chemical Forces Lab',
        subtitle: 'van der Waals vs Electrostatic Repulsion → Adhesin Lock → Coaggregation',
        widgetKey: '21-biofilm-stages',
        learningGoal: 'Step from minutes (pellicle) through 24h, 7 days, and >9 days anaerobic predominance.'
      },
      {
        id: 'lec21-2d-3',
        title: 'Tooth Surface & Tongue Reservoir Mapper',
        subtitle: '4 Tooth Niches + Tongue Papilla Crypts',
        widgetKey: '21-niches',
        learningGoal: 'Map dominant caries bacteria to Smooth, Occlusal Fissure, Approximal, and Cervical niches.'
      },
      {
        id: 'lec21-2d-4',
        title: 'Sucrose Matrix & Calculus Mineralization Lab',
        subtitle: 'Acid Diffusion Barrier + Supragingival (Saliva) vs Subgingival (Serum)',
        widgetKey: '21-calculus',
        learningGoal: 'Explore how alkaline plaque and bacterial phospholipids initiate mineralization opposite salivary ducts.'
      }
    ],
    quiz: [
      {
        id: 'lec21-q1',
        question: 'Which three streptococcal species account for 95% of initial streptococci and 56% of the total initial microflora on enamel or root surfaces?',
        options: [
          { id: 'a', text: 'S. mutans, S. sobrinus, and Lactobacillus' },
          { id: 'b', text: 'S. sanguinis, S. oralis, and S. mitis' },
          { id: 'c', text: 'Prevotella melaninogenica, Fusobacterium, and Veillonella' },
          { id: 'd', text: 'Actinomyces naeslundii, S. rattus, and Neisseria' }
        ],
        correctOptionId: 'b',
        explanation: 'Initial colonizers on teeth are highly selected—primarily S. sanguinis, S. oralis, and S. mitis (95% of streptococci, 56% of initial microflora).'
      },
      {
        id: 'lec21-q2',
        question: 'In developing coronal dental plaque, what major ecological shift occurs after roughly 9 days of undisturbed maturation?',
        options: [
          { id: 'a', text: 'Strictly aerobic Neisseria completely replaces all rods' },
          { id: 'b', text: 'Thickening deposits lower oxygen concentration, shifting toward facultatively and obligately anaerobic organisms' },
          { id: 'c', text: 'The acquired pellicle disappears permanently' },
          { id: 'd', text: 'Plaque pH becomes permanently sterile' }
        ],
        correctOptionId: 'b',
        explanation: 'Increased biofilm thickness reduces oxygen concentration (anaerobiosis), driving succession from aerobes/facultatives to facultatively and obligately anaerobic species after 9 days.'
      },
      {
        id: 'lec21-q3',
        question: 'Where does supragingival dental calculus most frequently form, and what is its mineral source?',
        options: [
          { id: 'a', text: 'Inside dentin tubules from pulpal fluid' },
          { id: 'b', text: 'Coronal to the gingival margin opposite major salivary gland duct orifices, from calcium-phosphate-saturated saliva' },
          { id: 'c', text: 'Deep within periodontal pockets strictly from blood serum' },
          { id: 'd', text: 'Only on occlusal fissures from dietary starch' }
        ],
        correctOptionId: 'b',
        explanation: 'Supragingival calculus forms coronal to the gingival margin opposite major salivary gland ducts using saliva ions; subgingival calculus derives minerals/organics from blood serum.'
      }
    ]
  },
  {
    id: 'lec-22',
    number: 22,
    shortLabel: 'Lec 22',
    title: 'Diagnosis of Dental Caries',
    arabicTitle: 'تشخيص تسوس الأسنان',
    lecturer: 'Dr. Nada Jafer Radhi',
    sourceLabel: 'Lecture 2 / 5th Stage · Caries Detection Systems',
    pdfPath: './assets/aistudio/lec_22_4c2daf0a.pdf',
    category: 'Caries Diagnostics',
    objectives: [
      'Define Sensitivity vs Specificity and interpret the Caries Iceberg metaphor across D1–D4 and subclinical diagnostic thresholds.',
      'Apply ICDAS visual-tactile rules: clean & dry tooth, avoid sharp explorer probing (prevents cavitation), use blunt/periodontal probe, dental floss, and orthodontic separators.',
      'Evaluate Bite-Wing & Digital Subtraction radiography (superimposition/angulation pitfalls; 6-month vs ≥1-year intervals) and electrical methods (ECM 23 Hz vs multi-frequency EIS).',
      'Explain light & fluorescence physics: Refractive Index (Apatite 1.62, Water 1.33, Air 1.0), FOTI (45° buccal/lingual, 50–85% sens, >95% spec), DIFOTI, QLF (488 nm), DIAGNOdent (655 nm, 0–99, ~18 cutoff), PTR, and Ultrasound.'
    ],
    keyConcepts: [
      {
        id: 'lec22-k1',
        title: 'ICDAS & Sharp Probe Ban',
        metric: 'Dry + Blunt Probe (5–10 min)',
        summary: 'Clean, dry surfaces reveal white spots (air RI 1.0 vs water 1.33 increases scatter). Rigorous sharp probing cavitates intact surfaces and blocks remineralization.'
      },
      {
        id: 'lec22-k2',
        title: 'ECM (23 Hz) vs Multi-Freq EIS',
        metric: 'Porosity ↓ Resistance',
        summary: 'Carious porosity holds more fluid, lowering electrical bulk resistance. ECM uses 23 Hz; EIS scans multiple frequencies for capacitance & impedance.'
      },
      {
        id: 'lec22-k3',
        title: 'Optical & FOTI / DIFOTI',
        metric: 'RI 1.62 vs 1.33 vs 1.0',
        summary: 'White spots back-scatter photons before reaching dentin; brown lesions absorb light. FOTI enters buccal/lingual at 45° pointing apically in darkened room.'
      },
      {
        id: 'lec22-k4',
        title: 'QLF (488 nm) & DIAGNOdent (655 nm)',
        metric: '0–99 Scale · ~18 Threshold',
        summary: 'QLF excites green autofluorescence (drops with demineralization; cannot see interproximal). DIAGNOdent uses 655 nm red laser (~18 enamel/dentin threshold; pen reads occlusal & proximal).'
      }
    ],
    clinicalCaution:
      'All diagnostic systems carry inherent sensitivity/specificity trade-offs and cannot perfectly separate active from arrested lesions alone. Bite-wing intervals shorter than 1 year are seldom indicated except 6 months when unrestored approximal dentin lesions are monitored.',
    sandboxes3D: [
      {
        id: 'lec22-3d-1',
        title: '3D Optical Caries Diagnostic Probe (FOTI, QLF & DIAGNOdent)',
        subtitle: 'Refractive Index Scattering (1.62 / 1.33 / 1.0) & 655 nm Tip Tilting',
        learningGoal: 'Aim a 3D FOTI/DIAGNOdent/QLF probe onto a molar with hidden occlusal/approximal caries, toggle wet vs air-dried pores, and read live fluorescence & shadow contrast.',
        family: 'laser-optics',
        variant: 'diagnostic-light-probe',
        initialPromptHint: 'Scrub Probe Tilt Angle & Toggle Air-Dried vs Wet Enamel Pores',
        slider: {
          id: 'tilt',
          label: 'Probe Angle / Fissure Tilt',
          unit: '°',
          min: 10,
          max: 80,
          step: 5,
          defaultValue: 45
        },
        secondarySlider: {
          id: 'lesionDepth',
          label: 'Lesion Demineralization Depth',
          unit: '%',
          min: 0,
          max: 100,
          step: 10,
          defaultValue: 45
        },
        modes: [
          { id: 'foti', label: 'FOTI (45° Transillumination)' },
          { id: 'qlf', label: 'QLF (488 nm Blue → Green)' },
          { id: 'diagnodent', label: 'DIAGNOdent (655 nm · 0–99)' }
        ],
        partInspectorNotes: {
          whiteSpot: 'White Spot Hydration: Air (RI 1.0) scatters light much more strongly than water (RI 1.33) in apatite (RI 1.62).',
          foti: 'FOTI Optimal Angle: 45° buccal/lingual pointing apically with room lights off; >95% specificity.',
          diagnodent: 'DIAGNOdent (655 nm): Displays 0–99 score (threshold ~18 humid enamel/dentin); misses sterile early white spots lacking bacterial fluorophores.'
        }
      },
      {
        id: 'lec22-3d-2',
        title: '3D Caries Iceberg & ECM/Bite-Wing Depth Inspector',
        subtitle: 'D1–D4 Lesions, Radiographic Proximity & Electrical Impedance Path',
        learningGoal: 'Raise or lower the diagnostic threshold plane across a 3D tooth section to reveal subclinical, D1 intact enamel, D2 enamel cavity, D3 dentin, and D4 pulpal lesions.',
        family: 'tooth-caries-crystal',
        variant: 'iceberg-ecm-depth',
        initialPromptHint: 'Scrub Detection Threshold & Compare Sharp Explorer Damage vs Blunt/ECM',
        slider: {
          id: 'threshold',
          label: 'Diagnostic Depth Sensitivity',
          unit: '%',
          min: 10,
          max: 100,
          step: 10,
          defaultValue: 60
        },
        modes: [
          { id: 'icdas', label: 'ICDAS Visual + Blunt Probe' },
          { id: 'bitewing', label: 'Bite-Wing Radiolucency' },
          { id: 'ecm', label: 'ECM (23 Hz Resistance)' }
        ],
        partInspectorNotes: {
          enamel: 'D1–D2 Enamel: Visual-tactile with non-cavitated criteria yields higher sensitivity than radiographs for early enamel lesions.',
          dentin: 'D3 Dentin: Bite-wings raise sensitivity for obvious dentin caries, though cone angulation/superimposition can mislead.',
          ecm: 'ECM/EIS Porosity: Fluid-filled pores lower bulk resistance; affected by tooth thickness, hydration, temperature, and surface area.'
        }
      }
    ],
    sandboxes2D: [
      {
        id: 'lec22-2d-1',
        title: 'Interactive Caries Iceberg & ROC Threshold',
        subtitle: 'D4 Pulp → D3 Dentin → D2 Enamel Cavity → D1 Intact → Subclinical',
        widgetKey: '22-iceberg',
        learningGoal: 'Shift the diagnostic cutoff level to visualize undetected subsurface lesions and Sensitivity vs Specificity trade-offs.'
      },
      {
        id: 'lec22-2d-2',
        title: 'ICDAS Tactile vs Bite-Wing Radiograph Lab',
        subtitle: 'Sharp vs Blunt Probe Risk · Floss/Separators · 6-mo vs 1-yr Recall',
        widgetKey: '22-visual-xray',
        learningGoal: 'Test why sharp probing converts remineralizable white spots into cavities and how cone angulation distorts bite-wings.'
      },
      {
        id: 'lec22-2d-3',
        title: 'ECM (23 Hz) & Multi-Frequency EIS Meter',
        subtitle: 'Porosity, Hydration, Thickness & Temperature Impedance Lab',
        widgetKey: '22-ecm-eis',
        learningGoal: 'Adjust enamel porosity and hydration to observe electrical bulk resistance drop vs EIS frequency sweeps.'
      },
      {
        id: 'lec22-2d-4',
        title: 'Light, FOTI, QLF, DIAGNOdent, PTR & Ultrasound Lab',
        subtitle: 'RI 1.62/1.33/1.0 · 488 nm vs 655 nm (0–99) · Depth Profiling',
        widgetKey: '22-optical-tools',
        learningGoal: 'Compare all light, fluorescence, photothermal radiometry, and acoustic coupling detection modalities.'
      }
    ],
    quiz: [
      {
        id: 'lec22-q1',
        question: 'Why does a white-spot carious lesion look noticeably whiter after the tooth surface is air-dried?',
        options: [
          { id: 'a', text: 'Air causes bacterial fluorophores to emit green light' },
          { id: 'b', text: 'Replacing water (RI 1.33) in enamel pores with air (RI 1.0) widens the refractive index difference with apatite (RI 1.62), increasing light scattering' },
          { id: 'c', text: 'Drying turns hydroxyapatite into calcium fluoride immediately' },
          { id: 'd', text: 'Absorption becomes higher than scattering when dry' }
        ],
        correctOptionId: 'b',
        explanation: 'Apatite RI is 1.62, water is 1.33, and air is 1.0. Drying replaces pore water with air, maximizing RI contrast and photon back-scattering.'
      },
      {
        id: 'lec22-q2',
        question: 'Why is rigorous probing with a sharp explorer discouraged during visual-tactile examination of early carious lesions?',
        options: [
          { id: 'a', text: 'It lowers the specificity of DIAGNOdent' },
          { id: 'b', text: 'It can fracture intact demineralized surface enamel, causing cavitation, deep bacterial invasion, and loss of remineralization potential' },
          { id: 'c', text: 'It causes superimposition on bite-wing radiographs' },
          { id: 'd', text: 'It dissolves dental calculus' }
        ],
        correctOptionId: 'b',
        explanation: 'Vigorous probing with a sharp probe breaks the intact surface zone of initial lesions, creating cavities that impair remineralization.'
      },
      {
        id: 'lec22-q3',
        question: 'What is a key limitation of the classic QLF (Quantitative Light-induced Fluorescence, 488 nm) system?',
        options: [
          { id: 'a', text: 'It exposes the patient to ionizing radiation' },
          { id: 'b', text: 'It cannot detect or monitor interproximal lesions and is limited to enamel depths of several hundred micrometers' },
          { id: 'c', text: 'It only detects lesions extending into the pulp' },
          { id: 'd', text: 'It requires 655 nm red laser excitation and outputs 0–99 numbers only' }
        ],
        correctOptionId: 'b',
        explanation: 'QLF (488 nm blue → green autofluorescence) quantifies early enamel demineralization longitudinally but cannot detect interproximal lesions and is depth-limited.'
      }
    ]
  },
  {
    id: 'lec-23',
    number: 23,
    shortLabel: 'Lec 23',
    title: 'Dental Caries Development',
    arabicTitle: 'تطور وتقدم تسوس الأسنان',
    lecturer: 'Dr. Nada Jafer Radhi',
    sourceLabel: 'Lecture 1 / 5th Stage · Caries Etiology & Dynamics',
    pdfPath: './assets/aistudio/lec_23_604b4616.pdf',
    category: 'Cariology Fundamentals',
    objectives: [
      'Explain the Keyes 4-factor Venn model (Host, Plaque, Diet/Substrate, Time) and distinguish inner biological determinants from outer socioeconomic confounders.',
      'Analyze tooth susceptibility factors: morphology (erupting molars, protected sites), tooth/surface hierarchy (mandibular 1st molar highest; occlusal > buccal > mesial > distal > lingual), and inorganic composition (96% enamel / 70% dentin).',
      'Model the Enamel Sieve de-/remineralization equilibrium: Hydroxyapatite Ca₁₀(PO₄)₆(OH)₂ vs Fluorapatite Ca₁₀(PO₄)₆F₂ and critical pH 5.5 undersaturation.',
      'Classify caries terminology, the 3 stages of lesion progression (incipient white spot → DEJ/dentin → frank cavitation), active vs arrested root caries, and occlusal groove-fossa caries.'
    ],
    keyConcepts: [
      {
        id: 'lec23-k1',
        title: 'Keyes Venn & Concentric Determinants',
        metric: 'Host + Plaque + Diet + Time',
        summary: 'Caries occurs only where all 4 biological circles overlap. Outer socioeconomic/behavioral factors act as confounders via the inner biological core.'
      },
      {
        id: 'lec23-k2',
        title: 'Enamel Composition & Substitution',
        metric: '96% Inorganic · Ca₁₀(PO₄)₆F₂',
        summary: 'Enamel is 96% inorganic (dentin 70%). Fluoride and zinc incorporation increases acid resistance; magnesium increases caries susceptibility.'
      },
      {
        id: 'lec23-k3',
        title: 'Enamel Sieve Equilibrium',
        metric: 'pH 7.0 vs Critical pH 5.5',
        summary: 'Saliva/biofilm fluid is supersaturated at pH 7; at pH 5.5 undersaturation begins and apatite dissolves into Ca²⁺ & PO₄³⁻. External Ca/P remineralize subsurface voids.'
      },
      {
        id: 'lec23-k4',
        title: 'Tooth & Surface Hierarchy',
        metric: 'Mand. 1st Molar #1',
        summary: 'Most susceptible: Mandibular 1st molar > Maxillary 1st molar > 2nd molars; mandibular incisors/canines least. Mandibular 1st molar surface order: Occlusal > Buccal > Mesial > Distal > Lingual.'
      }
    ],
    clinicalCaution:
      'Initial atomic-level mineral loss begins long before visual cavitation. Vigorous probing of deep occlusal fissures creates microcavities that trap bacteria and accelerate localized enamel breakdown.',
    sandboxes3D: [
      {
        id: 'lec23-3d-1',
        title: '3D Enamel Sieve De-/Remineralization & 3-Stage Lesion',
        subtitle: 'Hydroxyapatite vs Fluorapatite Lattice, Critical pH 5.5 & Cavitation Continuum',
        learningGoal: 'Scrub Plaque pH (4.5 → 7.2) and Fluoride Substitution to watch Ca²⁺/PO₄³⁻ ions leave or enter the enamel crystal sieve across Stages 1, 2, and 3.',
        family: 'tooth-caries-crystal',
        variant: 'enamel-sieve-stages',
        initialPromptHint: 'Scrub Plaque pH & Lesion Stage · Toggle Hydroxyapatite vs Fluorapatite',
        slider: {
          id: 'ph',
          label: 'Plaque Fluid pH',
          unit: 'pH',
          min: 4.5,
          max: 7.2,
          step: 0.1,
          defaultValue: 5.3
        },
        secondarySlider: {
          id: 'fluoride',
          label: 'Fluoride Lattice Substitution',
          unit: '%',
          min: 0,
          max: 100,
          step: 10,
          defaultValue: 40
        },
        modes: [
          { id: 'stage1', label: 'Stage 1: Incipient White Spot' },
          { id: 'stage2', label: 'Stage 2: DEJ / Dentin Front' },
          { id: 'stage3', label: 'Stage 3: Frank Cavitation' }
        ],
        partInspectorNotes: {
          enamel: 'Enamel Sieve (96% Inorganic): Organic matrix & water act as diffusion pathways for acids in and Ca/P ions back out.',
          dentin: 'Dentin (70% Inorganic): Stage 2 discoloration turns brown to black as demineralization reaches DEJ.',
          lesion: 'Fluorapatite Ca₁₀(PO₄)₆F₂: OH⁻ substituted by F⁻ resists dissolution even under steeper acid drops.'
        }
      },
      {
        id: 'lec23-3d-2',
        title: '3D Keyes Venn & Concentric Determinant Sphere',
        subtitle: '4 Intersecting Etiological Spheres + Outer Socioeconomic Shell',
        learningGoal: 'Move the 4 overlapping spheres (Host, Plaque, Substrate, Time) into and out of intersection to test why eliminating any single factor prevents caries.',
        family: 'counseling-diet-ecology',
        variant: 'keyes-concentric',
        initialPromptHint: 'Adjust Factor Overlap & Toggle Outer Confounder Ring Visibility',
        slider: {
          id: 'overlap',
          label: 'Etiological Factor Convergence',
          unit: '%',
          min: 0,
          max: 100,
          step: 10,
          defaultValue: 80
        },
        modes: [
          { id: 'venn', label: '4-Factor Keyes Overlap' },
          { id: 'determinants', label: 'Inner Core vs Outer Confounders' },
          { id: 'erupting', label: 'Partially Erupted Molar Risk' }
        ],
        partInspectorNotes: {
          core: 'Biological Core: Microbial deposit pH, Tooth, Saliva (flow & composition), Fluoride, Diet frequency, Buffer capacity.',
          periphery: 'Outer Periphery: Education, Income, Social Class, Behavior, Attitudes, Knowledge (confounding modifiers).',
          overlap: 'Caries Intersection: Requires susceptible tooth + cariogenic plaque + fermentable substrate + sufficient time.'
        }
      }
    ],
    sandboxes2D: [
      {
        id: 'lec23-2d-1',
        title: 'Interactive Keyes 4-Circle Venn & Determinant Map',
        subtitle: 'Toggle Host, Plaque, Substrate & Time + Inner vs Outer Rings',
        widgetKey: '23-keyes',
        learningGoal: 'Verify that removing any 1 of the 4 intersecting circles prevents caries development.'
      },
      {
        id: 'lec23-2d-2',
        title: 'Enamel Sieve & Crystal Chemistry Lab',
        subtitle: '96% Enamel / 70% Dentin · Ca₁₀(PO₄)₆(OH)₂ vs Ca₁₀(PO₄)₆F₂ · pH 5.5',
        widgetKey: '23-sieve',
        learningGoal: 'Simulate undersaturation below pH 5.5 and ion redeposition during pH recovery.'
      },
      {
        id: 'lec23-2d-3',
        title: 'Tooth & Surface Susceptibility Heatmap',
        subtitle: 'Mandibular 1st Molar → Incisors · Occlusal > Buccal > Mesial > Distal > Lingual',
        widgetKey: '23-susceptibility',
        learningGoal: 'Explore anatomical protected sites, erupting molars prior to functional occlusion, and surface rank.'
      },
      {
        id: 'lec23-2d-4',
        title: 'Caries Terminology & Root/Occlusal Staging Lab',
        subtitle: '8 Caries Types · 3 Stages · Active (Soft/Yellow) vs Arrested (Shiny/Hard)',
        widgetKey: '23-terminology',
        learningGoal: 'Differentiate primary, secondary, arrested, rampant, nursing bottle, and active vs inactive root lesions.'
      }
    ],
    quiz: [
      {
        id: 'lec23-q1',
        question: 'In a mandibular first permanent molar, what is the descending order of caries susceptibility across tooth surfaces?',
        options: [
          { id: 'a', text: 'Lingual > Distal > Mesial > Buccal > Occlusal' },
          { id: 'b', text: 'Occlusal > Buccal > Mesial > Distal > Lingual' },
          { id: 'c', text: 'Mesial > Occlusal > Lingual > Buccal > Distal' },
          { id: 'd', text: 'Distal > Buccal > Occlusal > Lingual > Mesial' }
        ],
        correctOptionId: 'b',
        explanation: 'In mandibular 1st molars, caries susceptibility in descending order is occlusal, buccal, mesial, distal, and lingual.'
      },
      {
        id: 'lec23-q2',
        question: 'Which minor element incorporated into enamel crystals INCREASES susceptibility to caries rather than resistance?',
        options: [
          { id: 'a', text: 'Fluoride' },
          { id: 'b', text: 'Zinc' },
          { id: 'c', text: 'Magnesium' },
          { id: 'd', text: 'Hydroxyl substituted by fluoride' }
        ],
        correctOptionId: 'c',
        explanation: 'Fluoride and zinc increase enamel resistance to caries, whereas magnesium incorporation can increase caries susceptibility.'
      },
      {
        id: 'lec23-q3',
        question: 'How does an arrested (inactive) root-surface carious lesion differ clinically from an active root-surface lesion?',
        options: [
          { id: 'a', text: 'Arrested lesions are always white and soft' },
          { id: 'b', text: 'Arrested lesions appear shiny, smooth, and hard on probing with smooth margins, whereas active lesions are softened/leathery and covered by plaque' },
          { id: 'c', text: 'Arrested lesions never show brownish or black coloration' },
          { id: 'd', text: 'Arrested lesions always expose the dental pulp' }
        ],
        correctOptionId: 'b',
        explanation: 'Active root lesions are softened/leathery and plaque-covered; arrested lesions are shiny, smooth, and hard on moderate probing with smooth cavity margins if cavitated.'
      }
    ]
  },
  {
    id: 'lec-24',
    number: 24,
    shortLabel: 'Lec 24',
    title: 'Fluoride Toxicity (Acute & Chronic)',
    arabicTitle: 'سمية الفلورايد (الحادة والمزمنة)',
    lecturer: 'Assis. Prof. Alhan Ahmed',
    sourceLabel: 'Lec 8 · Fluoride Safety & Fluorosis',
    pdfPath: './assets/aistudio/lec_24_82dad501.pdf',
    category: 'Toxicology & Safety',
    objectives: [
      'Differentiate Acute vs Chronic fluoride toxicity and the 6 compound/host toxicity factors (solubility, compound content e.g. SnF₂ tin ion, route, age, absorption rate, acid-base status).',
      'Identify the Probably Toxic Dose (PTD = 5 mg/kg) and Certainly Lethal Doses (Adult 5–10 g NaF / 32–64 mg F/kg; Children 0.5–1.0 g; <6 yrs 500 mg lethal).',
      'Outline acute poisoning symptoms (8 stages from salivation/GI distress to cardiac arrhythmia & coma) and <5.0 mg/kg vs >5.0 mg/kg calcium antidote response.',
      'Map Dental Fluorosis chronological mineralization windows (central incisor ~3 yrs; Years 0–1, 0–2, 2–5, 5+ posterior shift) and Skeletal Fluorosis joint risks.'
    ],
    keyConcepts: [
      {
        id: 'lec24-k1',
        title: 'PTD & CLD Thresholds',
        metric: 'PTD = 5 mg/kg',
        summary: 'PTD (5 mg/kg) triggers immediate intervention/hospitalization. Adult CLD = 5–10 g NaF (32–64 mg F/kg). Children CLD = 0.5–1.0 g (<6 yrs: 500 mg lethal).'
      },
      {
        id: 'lec24-k2',
        title: 'Calcium Antidote & Response',
        metric: '<5 vs >5 mg/kg',
        summary: '<5 mg/kg: emetic (only if conscious, gag reflex intact, no convulsions), oral 1% CaCl₂ / Ca-gluconate or milk, alkalinize urine + fluids. >5 mg/kg: induce vomiting, milk + 5% Ca-gluconate, hospitalize.'
      },
      {
        id: 'lec24-k3',
        title: 'Dental Fluorosis Windows',
        metric: 'Central Incisor ~3 yrs',
        summary: 'Hypoplasia/hypomineralization during tooth development. Exposure Years 0–2 hits incisors; after age 5, incisors are mineralized so only posterior teeth are affected.'
      },
      {
        id: 'lec24-k4',
        title: 'Skeletal Fluorosis & Renal Risk',
        metric: 'Neck · Knee · Pelvic · Shoulder',
        summary: 'Deposits in neck, knee, pelvic, and shoulder joints mimicking arthritis/spondylitis. High-water consumers and renal disease patients must avoid fluoridated water.'
      }
    ],
    clinicalCaution:
      'Educational reference only—not a clinical triage or dosing tool. Emergency poisoning requires immediate medical/poison-control intervention; emetics are strictly contraindicated if gag reflex is absent, consciousness is impaired, or convulsions occur.',
    sandboxes3D: [
      {
        id: 'lec24-3d-1',
        title: '3D Chronological Dental Fluorosis Mapper',
        subtitle: 'Developing Permanent Dentition Exposure Windows (Years 0–1 to 5+)',
        learningGoal: 'Scrub Child Excess-Fluoride Exposure Age (0 → 7+ years) to see which developing tooth crowns exhibit fluorotic hypomineralization.',
        family: 'saliva-fluoride-systemic',
        variant: 'fluorosis-chronology',
        initialPromptHint: 'Scrub Exposure Age Window (Years 0–7+) to map Anterior vs Posterior Fluorosis',
        slider: {
          id: 'exposureAge',
          label: 'Excess F⁻ Exposure Window',
          unit: 'yrs',
          min: 0,
          max: 7,
          step: 0.5,
          defaultValue: 2
        },
        modes: [
          { id: 'y02', label: 'Years 0–2 (Incisors High Risk)' },
          { id: 'y25', label: 'Years 2–5 (Canines/Premolars)' },
          { id: 'y5plus', label: 'Years 5+ (Posterior Only)' }
        ],
        partInspectorNotes: {
          incisor: 'Central Incisor: Takes approximately 3 years to complete enamel mineralization (high risk Years 0–3).',
          premolar: 'Premolars & 2nd Molars: Develop later; susceptible during Years 2–5+.',
          skeletal: 'After Age 5: Anterior incisors are already mineralized, so excess exposure affects only posterior teeth.'
        }
      },
      {
        id: 'lec24-3d-2',
        title: '3D Calcium Antidote Chelation & Skeletal Joint Model',
        subtitle: 'Gastric F⁻ Binding by Ca²⁺ Antidotes vs Bone Joint Deposition',
        learningGoal: 'Switch between Acute Gastric Chelation (Ca-gluconate / milk binding F⁻ ions) and Chronic Skeletal Joint Deposition (neck, knee, pelvic, shoulder).',
        family: 'saliva-fluoride-systemic',
        variant: 'toxicity-antidote',
        initialPromptHint: 'Adjust Calcium Antidote / Chronic Load · Switch Acute vs Skeletal Mode',
        slider: {
          id: 'doseLevel',
          label: 'Ingested F⁻ / Antidote Balance',
          unit: '%',
          min: 0,
          max: 100,
          step: 10,
          defaultValue: 55
        },
        modes: [
          { id: 'acute-low', label: 'Acute <5 mg/kg (1% Ca / Milk)' },
          { id: 'acute-high', label: 'Acute >5 mg/kg (5% Ca + Hosp)' },
          { id: 'skeletal', label: 'Chronic Skeletal Deposition' }
        ],
        partInspectorNotes: {
          chelation: 'Calcium Antidote: Oral 1%–5% calcium gluconate, calcium chloride, or milk binds free F⁻ in GI tract.',
          snf2: 'Compound Factor: Stannous fluoride (SnF₂) is slightly more toxic than NaF due to high tin ion content.',
          joints: 'Skeletal Fluorosis: Fluoride deposits in neck, knee, pelvic, and shoulder joints mimicking arthritis/spondylitis.'
        }
      }
    ],
    sandboxes2D: [
      {
        id: 'lec24-2d-1',
        title: 'PTD & CLD Threshold Visual Scale',
        subtitle: 'Educational map of 5 mg/kg PTD & Adult/Child CLD + <5 vs >5 mg/kg protocol',
        widgetKey: '24-thresholds',
        learningGoal: 'Explore source-exact PTD/CLD numbers and why <6 yr children have a 500 mg lethal threshold.'
      },
      {
        id: 'lec24-2d-2',
        title: '6 Toxicity Factors & 8-Stage Symptoms Explorer',
        subtitle: 'Solubility, SnF₂ vs NaF, Route, Age, Absorption, Acid-Base → Coma',
        widgetKey: '24-symptoms',
        learningGoal: 'Trace symptom escalation from salivation/nausea/vomiting to cramps, cardiac arrhythmia, and coma.'
      },
      {
        id: 'lec24-2d-3',
        title: 'Dental Fluorosis Chronology Matrix',
        subtitle: 'Figure 1 Interactive: Years 0–1, 0–2, 2–5, 5+ dentition patterns',
        widgetKey: '24-fluorosis',
        learningGoal: 'Predict anterior vs posterior fluorosis patterns from age of chronic excessive fluoride ingestion.'
      },
      {
        id: 'lec24-2d-4',
        title: 'Skeletal Fluorosis & 7-Point Parent Safety Lab',
        subtitle: 'Renal/joint red flags & child home supervision checklist',
        widgetKey: '24-safety',
        learningGoal: 'Audit home fluoride storage, pea-sized supervision, and high-water/renal avoidance rules.'
      }
    ],
    quiz: [
      {
        id: 'lec24-q1',
        question: 'What is the Probably Toxic Dose (PTD) of fluoride that triggers immediate therapeutic intervention and hospitalization?',
        options: [
          { id: 'a', text: '0.5 mg/kg body weight' },
          { id: 'b', text: '5 mg/kg body weight' },
          { id: 'c', text: '32–64 mg/kg body weight' },
          { id: 'd', text: '100 mg/kg body weight' }
        ],
        correctOptionId: 'b',
        explanation: 'The Probably Toxic Dose (PTD) is 5 mg/kg body weight; 32–64 mg F/kg corresponds to the adult Certainly Lethal Dose (5–10 g NaF).'
      },
      {
        id: 'lec24-q2',
        question: 'If a child experiences chronic excessive fluoride exposure ONLY after age 5, which teeth can still develop dental fluorosis?',
        options: [
          { id: 'a', text: 'Only the maxillary central incisors' },
          { id: 'b', text: 'All primary teeth' },
          { id: 'c', text: 'Only the later-developing posterior teeth (premolars and second/third molars)' },
          { id: 'd', text: 'No teeth can ever be affected after age 1' }
        ],
        correctOptionId: 'c',
        explanation: 'Central incisors complete enamel mineralization in roughly 3 years; after age 5, only posterior teeth that develop later are affected.'
      },
      {
        id: 'lec24-q3',
        question: 'Under what condition must vomiting NOT be induced with an emetic during acute fluoride ingestion response?',
        options: [
          { id: 'a', text: 'If the patient has ingested milk' },
          { id: 'b', text: 'If the patient lacks a gag reflex, is unconscious, or is convulsing' },
          { id: 'c', text: 'If the ingested compound was sodium fluoride' },
          { id: 'd', text: 'If the patient is over 18 years old' }
        ],
        correctOptionId: 'b',
        explanation: 'Inducing vomiting should only occur if the patient has a gag reflex, is conscious, and is not convulsing.'
      }
    ]
  },
  {
    id: 'lec-25',
    number: 25,
    shortLabel: 'Lec 25',
    title: 'Professionally Applied Fluorides',
    arabicTitle: 'الفلورايد المطبق مهنياً في العيادة',
    lecturer: 'Assis. Prof. Alhan Ahmed',
    sourceLabel: 'Lec 7 · Clinical Topical Fluorides & SDF',
    pdfPath: './assets/aistudio/lec_25_df91297b.pdf',
    category: 'Clinical Fluoride Therapy',
    objectives: [
      'Compare concentrations, pH, efficacy, preparation, storage, and schedules for 2% NaF (Knutson), 8% SnF₂ (Muhler), 1.23% APF (Brudevold), and 2.26% NaF Varnish (Duraphat).',
      'Explain enamel reaction mechanisms: CaF₂ "choking-off effect", Sn₃F₃PO₄ (tin trifluorophosphate), DCPD hydrolysis → fluorapatite, and glass SiF₂ etching.',
      'Execute safe tray/varnish workflows (≤2 mL / 40% APF tray upright with suction; 0.3–0.5 mL varnish lower arch first without cotton rolls, 4-hr no-eat/brush).',
      'Describe fluoride-releasing restoratives (GIC, RMGIC, compomer), slow-release intraoral devices (copolymer, UK glass bead dome, NaF+HA), and SDF 38%.'
    ],
    keyConcepts: [
      {
        id: 'lec25-k1',
        title: '4 Clinical Topical Benchmarks',
        metric: '9,200 → 22,600 ppm',
        summary: '2% NaF (9,200 ppm, pH 7, 29% eff, ages 3/7/11/13 ×4); 8% SnF₂ (19,500 ppm, pH 2.4–2.8, 32% eff, fresh prep); 1.23% APF (12,300 ppm, pH 3.0, 28% eff); Duraphat (22,600 ppm, 30–45% eff).'
      },
      {
        id: 'lec25-k2',
        title: 'Choking-Off & Glass Etching',
        metric: 'CaF₂ 4-Min Reservoir',
        summary: 'Rapid CaF₂ surface layer blocks immediate F⁻ entry ("choking-off effect"), slowly releasing F⁻ to form fluorapatite over 4 min. NaF & APF etch glass (SiF₂); APF etches porcelain/composite.'
      },
      {
        id: 'lec25-k3',
        title: 'Safe Gel Tray vs Varnish Protocol',
        metric: '40% Tray vs 0.3–0.5 mL',
        summary: 'APF tray: max 2–2.5 g (≤40% volume), upright head forward, suction, 4 min (not 1 min). Varnish: lower arch first, no cotton rolls, 0.3–0.5 mL (3–6 mg F⁻), 4 hr fast.'
      },
      {
        id: 'lec25-k4',
        title: 'SDF 38% & Slow-Release Devices',
        metric: '25% Ag · 5% F · 8% NH₃',
        summary: 'SDF arrests active caries painlessly without anesthesia for pre-cooperative children, disabled, and elderly. Slow-release dome glass beads maintain constant biofilm F⁻.'
      }
    ],
    clinicalCaution:
      'Never store NaF or APF in glass bottles (forms SiF₂ / etches glass), and avoid acidic APF in patients with porcelain or composite restorations. Always enforce 40% tray limits and suction to prevent fluoride ingestion.',
    sandboxes3D: [
      {
        id: 'lec25-3d-1',
        title: '3D Enamel CaF₂ Choking-Off & Fluorapatite Reaction Lab',
        subtitle: '2% NaF vs 8% SnF₂ (Tin Trifluorophosphate) vs 1.23% APF (DCPD) vs Varnish',
        learningGoal: 'Scrub clinical contact time (0 → 4 minutes) to see CaF₂ reservoir formation ("choking-off effect") and conversion into acid-resistant fluorapatite or Sn₃F₃PO₄.',
        family: 'tooth-caries-crystal',
        variant: 'topical-fluoride-reaction',
        initialPromptHint: 'Scrub Application Time (0–4 min) · Switch NaF, SnF₂, APF, Varnish & SDF',
        slider: {
          id: 'minutes',
          label: 'Clinical Contact Time',
          unit: 'min',
          min: 0,
          max: 4,
          step: 0.5,
          defaultValue: 4
        },
        modes: [
          { id: 'naf', label: '2% NaF (9,200 ppm)' },
          { id: 'snf2', label: '8% SnF₂ (19,500 ppm)' },
          { id: 'apf', label: '1.23% APF (12,300 ppm)' },
          { id: 'sdf', label: '38% SDF Arrest' }
        ],
        partInspectorNotes: {
          caf2: 'CaF₂ "Choking-Off Effect": Rapidly precipitated surface CaF₂ acts as a 4-minute slow-leaching F⁻ reservoir.',
          snf2: 'Tin Trifluorophosphate (Sn₃F₃PO₄): Primary caries-resistant product of 8% SnF₂; causes brown staining in hypocalcified areas.',
          apf: 'APF DCPD Pathway: Acid causes initial crystal shrinkage and reactive DCPD before deeper fluorapatite penetration.'
        }
      },
      {
        id: 'lec25-3d-2',
        title: '3D Chairside Tray, Varnish & Slow-Release Delivery Rig',
        subtitle: 'APF 40% Upright Suction Tray vs Duraphat Varnish vs Dome Glass Bead',
        learningGoal: 'Inspect proper 3D delivery geometry: APF foam/gel fill level in upper/lower trays with upright head tilt, vs single-tufted varnish lower-arch-first and buccal slow-release dome.',
        family: 'saliva-fluoride-systemic',
        variant: 'clinical-fluoride-delivery',
        initialPromptHint: 'Switch Delivery Method · Adjust Tray Fill % to test ingestion safety',
        slider: {
          id: 'trayFill',
          label: 'Tray Gel Volume / Varnish Layer',
          unit: '%',
          min: 10,
          max: 100,
          step: 10,
          defaultValue: 40
        },
        modes: [
          { id: 'apf-tray', label: 'APF Gel Tray (≤40% Upright)' },
          { id: 'varnish', label: 'Duraphat Varnish (0.3–0.5 mL)' },
          { id: 'slow-release', label: 'Dome Glass Bead + SDF' }
        ],
        partInspectorNotes: {
          tray: 'APF Tray Safety: ≤2 mL (40% tray capacity), patient upright inclined forward, continuous suction, expectorate 30 s–2 min.',
          varnish: 'Duraphat Varnish: Lower arch first (saliva collects fastest); NO cotton rolls (varnish sticks); 3–6 mg F total; 4-hr fast.',
          dome: 'Slow-Release Devices: Copolymer membrane (US), Glass bead dome (UK), or NaF+HA mixture for constant low-level F⁻.'
        }
      }
    ],
    sandboxes2D: [
      {
        id: 'lec25-2d-1',
        title: '4-Way Topical Fluoride Benchmark Matrix',
        subtitle: '2% NaF · 8% SnF₂ · 1.23% APF · 2.26% Duraphat Varnish',
        widgetKey: '25-benchmarks',
        learningGoal: 'Compare ppm, pH, % caries reduction, preparation (0.2 g/10 mL vs 0.8 g/10 mL vs 20 g/1 L), and staining/etching risks.'
      },
      {
        id: 'lec25-2d-2',
        title: 'Enamel Reaction Chemistry & Storage Lab',
        subtitle: 'CaF₂ Choking-Off · Sn₃F₃PO₄ · DCPD · SiF₂ Glass & Porcelain Etch',
        widgetKey: '25-chemistry',
        learningGoal: 'Test plastic vs glass storage and composite/porcelain restoration contraindications.'
      },
      {
        id: 'lec25-2d-3',
        title: 'Chairside Tray & Varnish Safety Sequencer',
        subtitle: '4-min Timing · Upright Suction · 40% Tray Limit · Lower-Arch-First Varnish',
        widgetKey: '25-workflow',
        learningGoal: 'Execute exact clinical steps and post-op fasting windows (30 min vs 4 hr).'
      },
      {
        id: 'lec25-2d-4',
        title: 'SDF 38%, Slow-Release & Fluoride Restoratives Lab',
        subtitle: '25% Ag / 5% F / 8% NH₃ / 62% H₂O · FAG/SnF₂/YbF · Dome Bead',
        widgetKey: '25-sdf-devices',
        learningGoal: 'Inspect SDF composition/indications, 3 slow-release systems, and fluoride-releasing restorative glasses.'
      }
    ],
    quiz: [
      {
        id: 'lec25-q1',
        question: 'Why must 2% Sodium Fluoride (NaF) be kept untouched on isolated teeth for 4 minutes during Knutson’s technique?',
        options: [
          { id: 'a', text: 'To allow the solution to evaporate completely into silicon fluoride' },
          { id: 'b', text: 'Because rapid CaF₂ layer formation causes a "choking-off effect", and 4 minutes allows fluoride to slowly leach from the CaF₂ reservoir into fluoridated hydroxyapatite' },
          { id: 'c', text: 'Because 1 minute causes porcelain etching' },
          { id: 'd', text: 'Because tin trifluorophosphate takes 4 minutes to dissolve' }
        ],
        correctOptionId: 'b',
        explanation: 'The initial CaF₂ surface layer blocks further rapid F⁻ entry ("choking-off effect") and serves as a reservoir that slowly reacts with hydroxyapatite during the 4-minute contact.'
      },
      {
        id: 'lec25-q2',
        question: 'During fluoride varnish (e.g., Duraphat) application, why are cotton rolls NOT used for isolation and why is the lower arch treated first?',
        options: [
          { id: 'a', text: 'Varnish sticks to cotton rolls, and saliva collects rapidly on the lower arch' },
          { id: 'b', text: 'Cotton rolls etch enamel in the presence of resinous varnish' },
          { id: 'c', text: 'Varnish requires 30 minutes of complete dryness before saliva contact' },
          { id: 'd', text: 'Upper arch enamel cannot absorb 22,600 ppm fluoride' }
        ],
        correctOptionId: 'a',
        explanation: 'Teeth are dried without cotton rolls because varnish sticks to cotton; the lower arch is treated first because saliva collects more rapidly there.'
      },
      {
        id: 'lec25-q3',
        question: 'Why is acidic 1.23% APF gel contraindicated in patients with porcelain or composite restorations?',
        options: [
          { id: 'a', text: 'It turns porcelain dark brown permanently' },
          { id: 'b', text: 'Repeated acidic exposure removes minerals/fillers, causing surface roughening and cosmetic damage' },
          { id: 'c', text: 'It causes immediate cardiac arrhythmia' },
          { id: 'd', text: 'It only works at neutral pH 7.0' }
        ],
        correctOptionId: 'b',
        explanation: 'APF (pH 3.0 with hydrofluoric/phosphoric acid) etches glass containers (SiF₂) and roughens porcelain or composite restorations.'
      }
    ]
  }
];
