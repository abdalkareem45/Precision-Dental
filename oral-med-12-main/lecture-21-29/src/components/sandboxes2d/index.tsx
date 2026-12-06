import React from 'react';
import {
  Lec21ExogenousTimeline2D,
  Lec21HpaAxis2D,
  Lec21SyndromesLab2D,
  Lec21SystemicDdx2D,
} from './Lec21Sandboxes2D';
import {
  Lec22ClinicalTriage2D,
  Lec22HpvImmuno2D,
  Lec22RadiationSimulator2D,
  Lec22ScreeningComparator2D,
} from './Lec22Sandboxes2D';
import {
  Lec23LohCascade2D,
  Lec23SiteIncidence2D,
  Lec23SynergyRisk2D,
  Lec23TnmCalculator2D,
} from './Lec23Sandboxes2D';
import {
  Lec24DentureLesions2D,
  Lec24DrugHyperplasia2D,
  Lec24GingivalLumps2D,
  Lec24VariantsAtlas2D,
} from './Lec24Sandboxes2D';
import {
  Lec25HpvKaLab2D,
  Lec25Men2bNeuro2D,
  Lec25Syndromes2D,
  Lec25VascularClassifier2D,
} from './Lec25Sandboxes2D';
import {
  Lec26BfolComparator2D,
  Lec26CystsMap2D,
  Lec26GiantCellLab2D,
  Lec26TumorsLab2D,
} from './Lec26Sandboxes2D';
import {
  Lec27LupusSubtypes2D,
  Lec27SclerodermaCrest2D,
  Lec27SjogrenAddison2D,
  Lec27SleChecklist2D,
} from './Lec27Sandboxes2D';
import {
  Lec28RaFlowchart2D,
  Lec28RaVsOa2D,
  Lec28SjogrenCare2D,
  Lec28TmjEvolution2D,
} from './Lec28Sandboxes2D';
import {
  Lec29CrohnLabs2D,
  Lec29GbsTriage2D,
  Lec29IbdComparator2D,
  Lec29MsTrigeminal2D,
} from './Lec29Sandboxes2D';

export interface Sandbox2DMeta {
  id: string;
  title: string;
  subtitle: string;
  badgeText: string;
  Component: React.FC;
}

export const SANDBOXES_2D_BY_ID: Record<string, Sandbox2DMeta> = {
  'lec21-2d-hpa-axis': {
    id: 'lec21-2d-hpa-axis',
    title: 'HPA-Axis & POMC / α-MSH Melanogenesis Simulator',
    subtitle: 'Adjust 21-hydroxylase autoimmune destruction to track ACTH/α-MSH and serum Na⁺/K⁺/Cortisol',
    badgeText: 'Lecture 21 · 2D Lab 1',
    Component: Lec21HpaAxis2D,
  },
  'lec21-2d-yellow-brown-ddx': {
    id: 'lec21-2d-yellow-brown-ddx',
    title: 'Systemic Pigmentation & Yellow-Skin Differential Lab',
    subtitle: 'Contrast PBC, Carotenemia (spares oral mucosa), Vitamin B12, Hemochromatosis & Graves',
    badgeText: 'Lecture 21 · 2D Lab 2',
    Component: Lec21SystemicDdx2D,
  },
  'lec21-2d-syndrome-spots': {
    id: 'lec21-2d-syndrome-spots',
    title: 'Pigmented Macule & Genetic Syndrome Explorer',
    subtitle: 'Compare Peutz-Jeghers (STK11), NF-1 (Crowe sign & macromelanosomes), HIV & Labial Vitiligo',
    badgeText: 'Lecture 21 · 2D Lab 3',
    Component: Lec21SyndromesLab2D,
  },
  'lec21-2d-exogenous-timeline': {
    id: 'lec21-2d-exogenous-timeline',
    title: 'Ecchymosis 2-Week Resolution & Ochronosis Guardrail',
    subtitle: 'Track hemoglobin-to-hemosiderin fade & chronic hydroquinone exogenous ochronosis',
    badgeText: 'Lecture 21 · 2D Lab 4',
    Component: Lec21ExogenousTimeline2D,
  },
  'lec22-2d-screening-comparator': {
    id: 'lec22-2d-screening-comparator',
    title: 'Oral Cancer Adjunctive Aid vs Gold Standard Comparator',
    subtitle: 'Compare Toluidine Blue, VELscope, ViziLite & OralCDx against definitive tissue biopsy',
    badgeText: 'Lecture 22 · 2D Lab 1',
    Component: Lec22ScreeningComparator2D,
  },
  'lec22-2d-14day-triage': {
    id: 'lec22-2d-14day-triage',
    title: '14-Day Ulcer Return & Lymph Node Biopsy Decision Lab',
    subtitle: 'Avoid false-positives with 14-day wait and select FNA/CNB instead of open nodal biopsy',
    badgeText: 'Lecture 22 · 2D Lab 2',
    Component: Lec22ClinicalTriage2D,
  },
  'lec22-2d-radiation-fraction': {
    id: 'lec22-2d-radiation-fraction',
    title: 'Radiation Fractionation & Acute Mucositis Tradeoff Lab',
    subtitle: 'Contrast conventional daily RT vs 2×/day hyperfractionation across water radiolysis & DNA repair',
    badgeText: 'Lecture 22 · 2D Lab 3',
    Component: Lec22RadiationSimulator2D,
  },
  'lec22-2d-hpv-immunotherapy': {
    id: 'lec22-2d-hpv-immunotherapy',
    title: 'HPV-16 Prognosis, Keytruda (Pembrolizumab) & Vaccine Window',
    subtitle: 'Explore HPV+ vs HPV- pathways, first-line immunotherapy & ages 9–45 prevention',
    badgeText: 'Lecture 22 · 2D Lab 4',
    Component: Lec22HpvImmuno2D,
  },
  'lec23-2d-synergy-risk': {
    id: 'lec23-2d-synergy-risk',
    title: 'Tobacco-Alcohol Synergy & Cessation Decay Simulator',
    subtitle: 'Inspect carcinogen permeability synergy, 1-yr recurrence (18% vs 30%) & 5–10 yr quit benefit',
    badgeText: 'Lecture 23 · 2D Lab 1',
    Component: Lec23SynergyRisk2D,
  },
  'lec23-2d-loh-cascade': {
    id: 'lec23-2d-loh-cascade',
    title: 'Chromosome Arm LOH (3p, 9p, 17p) & Two-Hit Progression Map',
    subtitle: 'Inspect key tumor suppressor arms, oncogenes (EGFR/Ras) & epigenetic silencing',
    badgeText: 'Lecture 23 · 2D Lab 2',
    Component: Lec23LohCascade2D,
  },
  'lec23-2d-site-incidence': {
    id: 'lec23-2d-site-incidence',
    title: 'Oral Cavity vs Oropharynx & High-Risk OPMD Atlas',
    subtitle: 'Differentiate anterior oral subsites, lip UV etiology (not HSV), PVL & HSCT 20× risk',
    badgeText: 'Lecture 23 · 2D Lab 3',
    Component: Lec23SiteIncidence2D,
  },
  'lec23-2d-tnm-calculator': {
    id: 'lec23-2d-tnm-calculator',
    title: 'AJCC TNM Oral Cancer Staging Simulator',
    subtitle: 'Combine T, N & M parameters to compute Stage I–IV and apply pre-biopsy node palpation rule',
    badgeText: 'Lecture 23 · 2D Lab 4',
    Component: Lec23TnmCalculator2D,
  },
  'lec24-2d-variants-atlas': {
    id: 'lec24-2d-variants-atlas',
    title: 'Normal Variants Visual Differential Switcher',
    subtitle: 'Contrast Fordyce spots (80%), Leukoedema stretch test, Waldeyer lymphoid aggregates & geographic tongue',
    badgeText: 'Lecture 24 · 2D Lab 1',
    Component: Lec24VariantsAtlas2D,
  },
  'lec24-2d-gingival-lump-matrix': {
    id: 'lec24-2d-gingival-lump-matrix',
    title: 'Reactive Gingival Lump Histologic Differential Matrix',
    subtitle: 'Separate Pyogenic Granuloma, POF, PGCG & Irritation/Giant Cell Fibroma',
    badgeText: 'Lecture 24 · 2D Lab 2',
    Component: Lec24GingivalLumps2D,
  },
  'lec24-2d-denture-lesions': {
    id: 'lec24-2d-denture-lesions',
    title: 'Denture-Induced Hyperplasia & Candida Palate Explorer',
    subtitle: 'Compare flange-split Epulis Fissuratum against overripe-berry Inflammatory Papillary Hyperplasia',
    badgeText: 'Lecture 24 · 2D Lab 3',
    Component: Lec24DentureLesions2D,
  },
  'lec24-2d-drug-enlargement': {
    id: 'lec24-2d-drug-enlargement',
    title: 'Drug-Induced Gingival Enlargement Fibrosis Profiler',
    subtitle: 'Compare Phenytoin (50%, most fibrosis), Cyclosporine (25–30%, least) & Nifedipine (5–20%)',
    badgeText: 'Lecture 24 · 2D Lab 4',
    Component: Lec24DrugHyperplasia2D,
  },
  'lec25-2d-vascular-classifier': {
    id: 'lec25-2d-vascular-classifier',
    title: 'ISSVA Hemangioma vs Vascular Malformation Growth Curve',
    subtitle: 'Contrast 50% involuting infantile hemangiomas vs lifelong high/low-flow malformations',
    badgeText: 'Lecture 25 · 2D Lab 1',
    Component: Lec25VascularClassifier2D,
  },
  'lec25-2d-vascular-syndromes': {
    id: 'lec25-2d-vascular-syndromes',
    title: 'Vascular & Neurocutaneous Syndrome Matcher',
    subtitle: 'Sturge-Weber, Klippel-Trénaunay jaw asymmetry, Osler-Weber-Rendu, Maffucci & VHL',
    badgeText: 'Lecture 25 · 2D Lab 2',
    Component: Lec25Syndromes2D,
  },
  'lec25-2d-men2b-urgent': {
    id: 'lec25-2d-men2b-urgent',
    title: 'MEN 2B Urgent Thyroid Pathway & Neural Tumors Lab',
    subtitle: 'RET Met918Thr <1 yr thyroidectomy alert, MNTI urinary VMA & traumatic vs palisaded neuromas',
    badgeText: 'Lecture 25 · 2D Lab 3',
    Component: Lec25Men2bNeuro2D,
  },
  'lec25-2d-hpv-ka-differential': {
    id: 'lec25-2d-hpv-ka-differential',
    title: 'HPV Epithelial Lesions & Keratoacanthoma SCC Mimicry Lab',
    subtitle: 'HPV 6/11 vs 2/57, keratoacanthoma keratin pearls & granular cell tumor PEH trap',
    badgeText: 'Lecture 25 · 2D Lab 4',
    Component: Lec25HpvKaLab2D,
  },
  'lec26-2d-bfol-comparator': {
    id: 'lec26-2d-bfol-comparator',
    title: 'BFOL Radiographic-Histologic Integrator (FD, OF & COD)',
    subtitle: 'Step through Stage 1–3 COD and Florid COD extraction/implant osteomyelitis precautions',
    badgeText: 'Lecture 26 · 2D Lab 1',
    Component: Lec26BfolComparator2D,
  },
  'lec26-2d-giant-cell-lab': {
    id: 'lec26-2d-giant-cell-lab',
    title: 'Giant Cell & Metabolic Bone Chemistry Panel (Ca, P, ALP, PTH)',
    subtitle: 'Compare CGCG hyperparathyroidism rule-out, ABC (USP6), Cherubism & Paget disease',
    badgeText: 'Lecture 26 · 2D Lab 2',
    Component: Lec26GiantCellLab2D,
  },
  'lec26-2d-odontogenic-cysts': {
    id: 'lec26-2d-odontogenic-cysts',
    title: 'Odontogenic & Non-Odontogenic Jaw Cyst Classifier',
    subtitle: 'Radicular, Dentigerous, OKC (Gorlin-Goltz), Botryoid, GOC, Gorlin & Traumatic Bone Cyst',
    badgeText: 'Lecture 26 · 2D Lab 3',
    Component: Lec26CystsMap2D,
  },
  'lec26-2d-odontogenic-tumors': {
    id: 'lec26-2d-odontogenic-tumors',
    title: 'Odontogenic Tumors & Gardner Syndrome Colonic Alert',
    subtitle: 'AOT ("two-thirds tumor"), Pindborg amyloid, Compound vs Complex Odontoma & Gardner osteomas',
    badgeText: 'Lecture 26 · 2D Lab 4',
    Component: Lec26TumorsLab2D,
  },
  'lec27-2d-sle-checklist': {
    id: 'lec27-2d-sle-checklist',
    title: 'SLE 11 ARA Criteria & Dental Surgical Threshold Simulator',
    subtitle: 'Test ANC <1000/mm³, Platelets <50,000/mm³, Warfarin INR 2–3.5 & Prednisone HPA suppression',
    badgeText: 'Lecture 27 · 2D Lab 1',
    Component: Lec27SleChecklist2D,
  },
  'lec27-2d-lupus-subtypes': {
    id: 'lec27-2d-lupus-subtypes',
    title: 'Lupus Erythematosus Subtypes & Drug-Induced Triggers',
    subtitle: 'Acute butterfly rash sparing nasolabial folds, subacute, discoid brush-border & >80 drugs',
    badgeText: 'Lecture 27 · 2D Lab 2',
    Component: Lec27LupusSubtypes2D,
  },
  'lec27-2d-scleroderma-crest': {
    id: 'lec27-2d-scleroderma-crest',
    title: 'CREST & Systemic Sclerosis Oral-Systemic Builder',
    subtitle: 'Explore C-R-E-S-T components, ACA (90%) vs Anti-Scl-70 & uniform PDL widening',
    badgeText: 'Lecture 27 · 2D Lab 3',
    Component: Lec27SclerodermaCrest2D,
  },
  'lec27-2d-sjogren-addison': {
    id: 'lec27-2d-sjogren-addison',
    title: 'Sjögren’s Flow Meter & Addisonian Crisis Emergency Drill',
    subtitle: 'Evaluate <0.5 mL/min hyposalivation & acute IV hydrocortisone adrenal crisis protocol',
    badgeText: 'Lecture 27 · 2D Lab 4',
    Component: Lec27SjogrenAddison2D,
  },
  'lec28-2d-ra-flowchart': {
    id: 'lec28-2d-ra-flowchart',
    title: 'RA Diagnostic & 8-Flag Severity Decision Flowchart',
    subtitle: 'Assess 12-wk swelling, ≥3 synovitis joints, RF/anti-CCP (80%) & Methotrexate/anti-TNF selection',
    badgeText: 'Lecture 28 · 2D Lab 1',
    Component: Lec28RaFlowchart2D,
  },
  'lec28-2d-ra-vs-oa': {
    id: 'lec28-2d-ra-vs-oa',
    title: 'Rheumatoid Arthritis vs Osteoarthritis Clinical Matrix',
    subtitle: 'Contrast Bouchard (PIP) vs Heberden (DIP) nodes, serology, and DMARD infection cautions',
    badgeText: 'Lecture 28 · 2D Lab 2',
    Component: Lec28RaVsOa2D,
  },
  'lec28-2d-tmj-evolution': {
    id: 'lec28-2d-tmj-evolution',
    title: 'TMJ Radiographic Progression & Appliance Ladder',
    subtitle: 'Compare acute space widening vs chronic condylar flattening & prosthetic ankylosis management',
    badgeText: 'Lecture 28 · 2D Lab 3',
    Component: Lec28TmjEvolution2D,
  },
  'lec28-2d-sjogren-care': {
    id: 'lec28-2d-sjogren-care',
    title: 'Sjögren’s Comprehensive Oral & Lymphoma Surveillance Protocol',
    subtitle: 'Build dental care plan: Pilocarpine 5 mg, topical fluoride, 0.2% CHX, antifungals & lymphoma screening',
    badgeText: 'Lecture 28 · 2D Lab 4',
    Component: Lec28SjogrenCare2D,
  },
  'lec29-2d-ibd-comparator': {
    id: 'lec29-2d-ibd-comparator',
    title: 'Ulcerative Colitis vs Crohn’s Oral-GI Differential Matrix',
    subtitle: 'Compare mucosal vs transmural layers, pyostomatitis vegetans vs cobblestone tags & granulomas',
    badgeText: 'Lecture 29 · 2D Lab 1',
    Component: Lec29IbdComparator2D,
  },
  'lec29-2d-crohn-labs': {
    id: 'lec29-2d-crohn-labs',
    title: 'Crohn’s Malabsorption Segment & 7-Lab Pre-Op Checklist',
    subtitle: 'Duodenum (Ca, Fe, Folate) vs Terminal Ileum (B12, Bile salts) & WBC >15,000/cm³ alert',
    badgeText: 'Lecture 29 · 2D Lab 2',
    Component: Lec29CrohnLabs2D,
  },
  'lec29-2d-ms-trigeminal': {
    id: 'lec29-2d-ms-trigeminal',
    title: 'Multiple Sclerosis Trigeminal Neuralgia Differential Lab',
    subtitle: 'Identify 30% persistent bilateral pain lacking trigger zones, lateral jump sign & Carbamazepine tx',
    badgeText: 'Lecture 29 · 2D Lab 3',
    Component: Lec29MsTrigeminal2D,
  },
  'lec29-2d-gbs-triage': {
    id: 'lec29-2d-gbs-triage',
    title: 'Guillain-Barré Ascending Paralysis & Emergency Airway Triage',
    subtitle: 'Track toes-upward weakness, bilateral CN VII palsy, plasmapheresis & prednisone trap',
    badgeText: 'Lecture 29 · 2D Lab 4',
    Component: Lec29GbsTriage2D,
  },
};
