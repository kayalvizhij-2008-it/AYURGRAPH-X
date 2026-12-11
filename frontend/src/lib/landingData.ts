export type IntegrationStatus = "LIVE" | "CACHED" | "VERIFIED SAMPLE" | "NOT CONNECTED";

export interface PathwayStageRecord {
  stage_index: number;
  code: string;
  stage_name: string;
  entity_id: string;
  entity_name: string;
  entity_type: string;
  summary: string;
  evidence_classification: string;
  citation: string;
  citation_url?: string;
  metadata: Record<string, string | number>;
}

export interface PathwayCaseStudy {
  id: string;
  label: string;
  plant_id: string;
  disease_id: string;
  title: string;
  overall_confidence: string;
  source_status: IntegrationStatus;
  stages: PathwayStageRecord[];
}

export const PATHWAY_CASE_STUDIES: PathwayCaseStudy[] = [
  {
    id: "ashwagandha",
    label: "Withania somnifera → Withaferin A → NFKB1",
    plant_id: "PLANT_001",
    disease_id: "DIS_001",
    title: "Withania somnifera → NFKB1 → Neuroinflammation",
    overall_confidence: "High (In vitro binding + murine neuroprotection models; human BBB PK gap noted)",
    source_status: "VERIFIED SAMPLE",
    stages: [
      {
        stage_index: 1,
        code: "01",
        stage_name: "Traditional Use",
        entity_id: "TU_002",
        entity_name: "Medhya Rasayana (Cognitive Tonic)",
        entity_type: "TraditionalUse",
        summary:
          "Documented in classical Ayurvedic treatises as a Medhya Rasayana supporting cognitive stability, sleep regulation, and resilience against debility.",
        evidence_classification: "Tier 2 — Curated Database / Classical Pharmacopeia",
        citation: "Charaka Samhita Chikitsasthana 1.1 • IMPPAT-PLANT: 412",
        citation_url: "https://cb.imsc.res.in/imppat/",
        metadata: {
          System: "Ayurveda",
          Text: "Charaka Samhita Chikitsasthana 1.1",
          Formulation: "Ksheerapaka / Churna",
          Attribution: "Classical South Asian Pharmacopeia",
        },
      },
      {
        stage_index: 2,
        code: "02",
        stage_name: "Medicinal Plant",
        entity_id: "PLANT_001",
        entity_name: "Withania somnifera (L.) Dunal",
        entity_type: "Plant",
        summary:
          "Accepted Solanaceae species (Ashwagandha, Indian Ginseng) verified against taxonomic backbone records and synonym baselines.",
        evidence_classification: "Tier 2 — Curated Botanical Taxonomy",
        citation: "POWO: urn:lsid:ipni.org:names:821634-1 • GBIF: 2932944",
        citation_url: "https://www.gbif.org/species/2932944",
        metadata: {
          Family: "Solanaceae",
          Basionym: "Physalis somnifera L.",
          "GBIF Taxon Key": 2932944,
          "IUCN Status": "Least Concern (LC)",
        },
      },
      {
        stage_index: 3,
        code: "03",
        stage_name: "Plant Part",
        entity_id: "PART_WS_ROOT",
        entity_name: "Dried Root (Radix) & Leaf",
        entity_type: "PlantPart",
        summary:
          "Pharmacognostic localization of bioactive steroidal lactones concentrated within dried root cortical tissue and aerial leaves.",
        evidence_classification: "Tier 2 — Curated Pharmacognosy",
        citation: "Charaka Samhita / Phytochemical Localization",
        metadata: {
          "Primary Organ": "Dried Root (Radix)",
          "Secondary Organ": "Leaf",
          "Traditional Prep": "Milk-lipid decoction (Ksheerapaka)",
          "Modern Extract": "Hydroalcoholic percolation",
        },
      },
      {
        stage_index: 4,
        code: "04",
        stage_name: "Phytochemical",
        entity_id: "CMP_001",
        entity_name: "Withaferin A",
        entity_type: "Compound",
        summary:
          "Prototype ergostane-type steroidal lactone (withanolide) structurally resolved with normalized PubChem and ChEMBL chemical identifiers.",
        evidence_classification: "Tier 2 — Curated Chemical Structure",
        citation: "PubChem CID: 265237 • ChEMBL: CHEMBL259795",
        citation_url: "https://pubchem.ncbi.nlm.nih.gov/compound/265237",
        metadata: {
          Formula: "C28H38O6",
          "Molecular Weight": "470.6 g/mol",
          "PubChem CID": 265237,
          "ChEMBL ID": "CHEMBL259795",
        },
      },
      {
        stage_index: 5,
        code: "05",
        stage_name: "Molecular Target",
        entity_id: "TGT_001",
        entity_name: "NFKB1 (p105/p50) & HSP90AA1",
        entity_type: "Target",
        summary:
          "Experimentally reported direct inhibition of IKK-mediated NF-kappaB activation (IC50 = 1.2 uM) and competitive HSP90AA1 binding (Ki = 240 nM).",
        evidence_classification: "Tier 1 — Direct Experimental Evidence",
        citation: "PMID: 19800773 • ChEMBL Assay: CHEMBL829104",
        citation_url: "https://pubmed.ncbi.nlm.nih.gov/19800773/",
        metadata: {
          "UniProt ID": "P19838 / P07900",
          "NFKB1 IC50": "1.2 uM (Inhibition)",
          "HSP90AA1 Ki": "0.24 uM (SPR Binding)",
          Organism: "Homo sapiens",
        },
      },
      {
        stage_index: 6,
        code: "06",
        stage_name: "Biological Pathway",
        entity_id: "PW_001",
        entity_name: "NF-kappa B Signaling Cascade",
        entity_type: "Pathway",
        summary:
          "Downstream attenuation of pro-inflammatory microglial transcriptional cytokines (TNF, IL-1b, IL-6) and chaperone client stabilization.",
        evidence_classification: "Tier 2 — Curated Pathway Annotation",
        citation: "Reactome: R-HSA-5676594",
        citation_url: "https://reactome.org/content/detail/R-HSA-5676594",
        metadata: {
          Database: "Reactome",
          "Pathway ID": "R-HSA-5676594",
          Mechanism: "IKK phosphorylation suppression",
          "Secondary Pathway": "R-HSA-3371556 (Hsp90 Cycle)",
        },
      },
      {
        stage_index: 7,
        code: "07",
        stage_name: "Disease Evidence",
        entity_id: "DIS_001",
        stage_label_override: "Neurodegenerative Neuroinflammation",
        entity_name: "Neurodegenerative Neuroinflammation",
        entity_type: "Disease",
        summary:
          "Preclinical amyloid-beta synaptic toxicity and cortical neuron models indicate reduced neuroinflammatory cascades; human clinical confirmation remains limited.",
        evidence_classification: "Tier 3 — Peer-Reviewed Preclinical Literature",
        citation: "PMID: 22020297 • MeSH: D019636",
        citation_url: "https://pubmed.ncbi.nlm.nih.gov/22020297/",
        metadata: {
          "MeSH ID": "MESH:D019636",
          Model: "Murine cortical neurons & xenografts",
          Caveat: "Low oral bioavailability without lipid carrier",
          "High-Dose Note": ">10 uM proteotoxic stress observed",
        },
      } as PathwayStageRecord,
      {
        stage_index: 8,
        code: "08",
        stage_name: "Research Hypothesis",
        entity_id: "HYP_001",
        entity_name: "Testable Microglial Attenuation Hypothesis",
        entity_type: "ResearchHypothesis",
        summary:
          "Prioritized hypothesis: evaluate brain-penetrant lipid formulations of Withaferin A via CETSA target engagement in human microglial assays. Computational score does not constitute clinical proof.",
        evidence_classification: "Tier 6 — Explainable Research Hypothesis",
        citation: "AYURGRAPH-X Hypothesis Studio • Score 86.5 (Preclinical)",
        metadata: {
          "Composite Score": "86.5 / 100 (Grade A Basis)",
          "Missing Link": "Human CSF PK & BBB permeability",
          "Next Assay": "CETSA NFKB1 engagement in microglia",
          Boundary: "Preclinical hypothesis only",
        },
      },
    ],
  },
  {
    id: "curcuma",
    label: "Curcuma longa → Curcumin → PTGS2",
    plant_id: "PLANT_002",
    disease_id: "DIS_002",
    title: "Curcuma longa → PTGS2 / ALOX5 → Inflammatory Arthritis",
    overall_confidence: "High (Direct IC50 enzymatic inhibition; PAINS assay & bioavailability caveats flagged)",
    source_status: "VERIFIED SAMPLE",
    stages: [
      {
        stage_index: 1,
        code: "01",
        stage_name: "Traditional Use",
        entity_id: "TU_004",
        entity_name: "Vranaropana & Shothahara",
        entity_type: "TraditionalUse",
        summary: "Classical Ayurvedic indication for joint swelling, topical wound care, and chronic inflammatory disorders.",
        evidence_classification: "Tier 2 — Classical Pharmacopeia",
        citation: "Sushruta Samhita Sutrasthana 37",
        metadata: { System: "Ayurveda", Text: "Sushruta Samhita 37", Prep: "Lepa / Haridra Khanda" },
      },
      {
        stage_index: 2,
        code: "02",
        stage_name: "Medicinal Plant",
        entity_id: "PLANT_002",
        entity_name: "Curcuma longa L.",
        entity_type: "Plant",
        summary: "Domesticated Zingiberaceae cultigen (Haridra / Turmeric) curated with botanical synonyms.",
        evidence_classification: "Tier 2 — Botanical Taxonomy",
        citation: "POWO: urn:lsid:ipni.org:names:796451-1 • GBIF: 2757623",
        citation_url: "https://www.gbif.org/species/2757623",
        metadata: { Family: "Zingiberaceae", Synonym: "Curcuma domestica Valeton", "Conservation": "Cultigen (DD)" },
      },
      {
        stage_index: 3,
        code: "03",
        stage_name: "Plant Part",
        entity_id: "PART_CL_RHIZOME",
        entity_name: "Cured Rhizome",
        entity_type: "PlantPart",
        summary: "Boiled and sun-dried underground rhizome yielding diarylheptanoid curcuminoid fractions.",
        evidence_classification: "Tier 2 — Pharmacognosy",
        citation: "Curated Rhizome Fractionation",
        metadata: { Organ: "Rhizome", Content: "3-5% Curcuminoids" },
      },
      {
        stage_index: 4,
        code: "04",
        stage_name: "Phytochemical",
        entity_id: "CMP_004",
        entity_name: "Curcumin",
        entity_type: "Compound",
        summary: "Principal diarylheptanoid diketone with documented Pan-Assay Interference (PAINS) caution in optical assays.",
        evidence_classification: "Tier 2 — Curated Chemical Identity",
        citation: "PubChem CID: 969516 • ChEMBL: CHEMBL21650",
        citation_url: "https://pubchem.ncbi.nlm.nih.gov/compound/969516",
        metadata: { Formula: "C21H20O6", "Molecular Weight": "368.38 g/mol", "PAINS Flag": "Redox/Optical caution" },
      },
      {
        stage_index: 5,
        code: "05",
        stage_name: "Molecular Target",
        entity_id: "TGT_004",
        entity_name: "PTGS2 (COX-2) & ALOX5",
        entity_type: "Target",
        summary: "Measured enzymatic inhibition of PTGS2 (IC50 = 3.2 uM) and competitive inhibition of ALOX5 (IC50 = 0.7 uM).",
        evidence_classification: "Tier 1 — Direct Experimental Evidence",
        citation: "PMID: 11751489 • PMID: 17502390",
        citation_url: "https://pubmed.ncbi.nlm.nih.gov/11751489/",
        metadata: { "PTGS2 IC50": "3.2 uM", "ALOX5 IC50": "0.7 uM", UniProt: "P35354 / P09917" },
      },
      {
        stage_index: 6,
        code: "06",
        stage_name: "Biological Pathway",
        entity_id: "PW_004",
        entity_name: "Arachidonic Acid & Eicosanoid Biosynthesis",
        entity_type: "Pathway",
        summary: "Dual suppression of prostaglandin E2 and leukotriene synthesis cascades.",
        evidence_classification: "Tier 2 — Reactome Pathway",
        citation: "Reactome: R-HSA-2142753",
        citation_url: "https://reactome.org/content/detail/R-HSA-2142753",
        metadata: { Database: "Reactome", ID: "R-HSA-2142753" },
      },
      {
        stage_index: 7,
        code: "07",
        stage_name: "Disease Evidence",
        entity_id: "DIS_002",
        entity_name: "Inflammatory Arthropathies",
        entity_type: "Disease",
        summary: "Synovial fibroblast and rodent arthritis models show attenuation, constrained by rapid systemic glucuronidation.",
        evidence_classification: "Tier 3 — Peer-Reviewed Literature",
        citation: "MeSH: D001172 • PMID: 11751489",
        metadata: { MeSH: "MESH:D001172", Limitation: "Rapid Phase II glucuronidation" },
      },
      {
        stage_index: 8,
        code: "08",
        stage_name: "Research Hypothesis",
        entity_id: "HYP_002",
        entity_name: "Orthogonal Dual-Pathway Assay Validation",
        entity_type: "ResearchHypothesis",
        summary: "Evaluate SPR binding orthogonally to rule out optical PAINS interference and quantify synovial concentrations.",
        evidence_classification: "Tier 6 — Explainable Research Hypothesis",
        citation: "AYURGRAPH-X Hypothesis Studio • Score 83.0 (Preclinical)",
        metadata: { "Composite Score": "83.0 / 100", Validation: "SPR orthogonal verification" },
      },
    ],
  },
];

export interface CompoundShowcaseItem {
  id: string;
  name: string;
  formula: string;
  iupac_name: string;
  canonical_smiles: string;
  pubchem_cid: number;
  chembl_id: string;
  chemical_class: string;
  plant_source_name: string;
  plant_part: string;
  properties: {
    molecular_weight: number;
    logp: number;
    h_bond_donors: number;
    h_bond_acceptors: number;
    tpsa: number;
    rotatable_bonds: number;
  };
  bioactivities: {
    id: string;
    target_id: string;
    target_name: string;
    assay_type: string;
    activity_type: string;
    activity_value: number;
    activity_unit: string;
    pubmed_id: string;
    chembl_assay_id: string;
  }[];
  caution?: string;
}

export const SHOWCASE_COMPOUNDS: CompoundShowcaseItem[] = [
  {
    id: "CMP_001",
    name: "Withaferin A",
    formula: "C28H38O6",
    iupac_name: "(4beta,5beta,6beta,22R)-4,27-dihydroxy-5,6:22,26-diepoxyergosta-2,24-diene-1,26-dione",
    canonical_smiles: "CC12CCC3C(C1CCC2(C4=CC(=O)C(=CO4)C)O)C5(C6CC(C=CC6=O)O5)C",
    pubchem_cid: 265237,
    chembl_id: "CHEMBL259795",
    chemical_class: "Steroidal Lactone (Withanolide)",
    plant_source_name: "Withania somnifera",
    plant_part: "Root, Leaf",
    properties: {
      molecular_weight: 470.6,
      logp: 3.4,
      h_bond_donors: 2,
      h_bond_acceptors: 6,
      tpsa: 96.2,
      rotatable_bonds: 1,
    },
    bioactivities: [
      {
        id: "BIO_001",
        target_id: "TGT_001",
        target_name: "Nuclear Factor NF-kappa-B p105 (NFKB1)",
        assay_type: "Inhibition",
        activity_type: "IC50",
        activity_value: 1.2,
        activity_unit: "uM",
        pubmed_id: "19800773",
        chembl_assay_id: "CHEMBL829104",
      },
      {
        id: "BIO_002",
        target_id: "TGT_002",
        target_name: "Heat Shock Protein 90-alpha (HSP90AA1)",
        assay_type: "Binding",
        activity_type: "Ki",
        activity_value: 0.24,
        activity_unit: "uM",
        pubmed_id: "16709705",
        chembl_assay_id: "CHEMBL864119",
      },
    ],
    caution: "Non-specific proteotoxic stress reported in cell lines above 10 uM.",
  },
  {
    id: "CMP_004",
    name: "Curcumin",
    formula: "C21H20O6",
    iupac_name: "(1E,6E)-1,7-bis(4-hydroxy-3-methoxyphenyl)hepta-1,6-diene-3,5-dione",
    canonical_smiles: "COC1=C(C=CC(=C1)C=CC(=O)CC(=O)C=CC2=CC(=C(C=C2)O)OC)O",
    pubchem_cid: 969516,
    chembl_id: "CHEMBL21650",
    chemical_class: "Diarylheptanoid / Curcuminoid",
    plant_source_name: "Curcuma longa",
    plant_part: "Rhizome",
    properties: {
      molecular_weight: 368.38,
      logp: 3.2,
      h_bond_donors: 2,
      h_bond_acceptors: 6,
      tpsa: 93.1,
      rotatable_bonds: 8,
    },
    bioactivities: [
      {
        id: "BIO_004",
        target_id: "TGT_004",
        target_name: "Prostaglandin G/H Synthase 2 (PTGS2 / COX-2)",
        assay_type: "Inhibition",
        activity_type: "IC50",
        activity_value: 3.2,
        activity_unit: "uM",
        pubmed_id: "11751489",
        chembl_assay_id: "CHEMBL616643",
      },
      {
        id: "BIO_005",
        target_id: "TGT_005",
        target_name: "Arachidonate 5-Lipoxygenase (ALOX5)",
        assay_type: "Inhibition",
        activity_type: "IC50",
        activity_value: 0.7,
        activity_unit: "uM",
        pubmed_id: "17502390",
        chembl_assay_id: "CHEMBL768221",
      },
    ],
    caution: "PAINS alert in optical/redox high-throughput screens; requires orthogonal assay confirmation.",
  },
  {
    id: "CMP_014",
    name: "6-Shogaol",
    formula: "C17H24O3",
    iupac_name: "(E)-1-(4-hydroxy-3-methoxyphenyl)dec-4-en-3-one",
    canonical_smiles: "CCCCCC=CC(=O)CCC1=CC(=C(C=C1)O)OC",
    pubchem_cid: 5281794,
    chembl_id: "CHEMBL479907",
    chemical_class: "Alkenone",
    plant_source_name: "Zingiber officinale",
    plant_part: "Dried Rhizome (Shunthi)",
    properties: {
      molecular_weight: 276.37,
      logp: 3.8,
      h_bond_donors: 1,
      h_bond_acceptors: 3,
      tpsa: 46.5,
      rotatable_bonds: 9,
    },
    bioactivities: [
      {
        id: "BIO_009",
        target_id: "TGT_006",
        target_name: "Transient Receptor Potential Vanilloid 1 (TRPV1)",
        assay_type: "Functional Agonism",
        activity_type: "EC50",
        activity_value: 1.8,
        activity_unit: "uM",
        pubmed_id: "20486950",
        chembl_assay_id: "CHEMBL912441",
      },
    ],
  },
  {
    id: "CMP_008",
    name: "Gedunin",
    formula: "C28H34O7",
    iupac_name: "[(1S,2S,7R,9S,10R,13S,14R,17S)-9-acetyloxy-2-(furan-3-yl)-1,5,10,14-tetramethyl-11,16-dioxo-15-oxapentacyclo[11.5.0.0^{1,10}.0^{2,7}.0^{13,17}]octadeca-3,5-dien-7-yl] acetate",
    canonical_smiles: "CC(=O)OC1CC2(C3CC4C(C3(CCC2C(=O)O1)C)(CCC(=O)C4=C)C)C",
    pubchem_cid: 120045,
    chembl_id: "CHEMBL420311",
    chemical_class: "Limonoid",
    plant_source_name: "Azadirachta indica",
    plant_part: "Bark, Seed",
    properties: {
      molecular_weight: 482.6,
      logp: 3.8,
      h_bond_donors: 0,
      h_bond_acceptors: 7,
      tpsa: 89.5,
      rotatable_bonds: 2,
    },
    bioactivities: [
      {
        id: "BIO_006",
        target_id: "TGT_002",
        target_name: "Heat Shock Protein 90-alpha (HSP90AA1)",
        assay_type: "Binding",
        activity_type: "Ki",
        activity_value: 1.1,
        activity_unit: "uM",
        pubmed_id: "16472851",
        chembl_assay_id: "CHEMBL789012",
      },
    ],
  },
  {
    id: "CMP_010",
    name: "Eugenol",
    formula: "C10H12O2",
    iupac_name: "2-methoxy-4-prop-2-enylphenol",
    canonical_smiles: "COC1=C(C=CC(=C1)CC=C)O",
    pubchem_cid: 3314,
    chembl_id: "CHEMBL14828",
    chemical_class: "Phenylpropanoid",
    plant_source_name: "Ocimum tenuiflorum",
    plant_part: "Leaf essential oil",
    properties: {
      molecular_weight: 164.2,
      logp: 2.4,
      h_bond_donors: 1,
      h_bond_acceptors: 2,
      tpsa: 29.5,
      rotatable_bonds: 3,
    },
    bioactivities: [
      {
        id: "BIO_007",
        target_id: "TGT_004",
        target_name: "Prostaglandin G/H Synthase 2 (PTGS2)",
        assay_type: "Inhibition",
        activity_type: "IC50",
        activity_value: 9.5,
        activity_unit: "uM",
        pubmed_id: "12587689",
        chembl_assay_id: "CHEMBL623411",
      },
    ],
  },
];

export interface TriphalaIngredientNode {
  id: string;
  sanskrit: string;
  scientificName: string;
  part: string;
  proportion: string;
  phytochemicals: string[];
  note: string;
}

export const TRIPHALA_DATA: {
  formulationId: string;
  name: string;
  reference: string;
  ingredients: TriphalaIngredientNode[];
  phytochemicals: { name: string; chemClass: string; cid?: number; sharedBy: string[] }[];
} = {
  formulationId: "FORM_001",
  name: "Triphala Churna",
  reference: "Charaka Samhita Chikitsasthana 1.2:18",
  ingredients: [
    {
      id: "amalaki",
      sanskrit: "Amalaki",
      scientificName: "Phyllanthus emblica",
      part: "Dried Pericarp",
      proportion: "1 part",
      phytochemicals: ["Gallic Acid", "Ellagic Acid", "Corilagin", "Emblicanin A"],
      note: "Provides hydrolysable gallotannins overlapping with both Terminalia species alongside unique ascorbic/ellagitannin derivatives.",
    },
    {
      id: "bibhitaki",
      sanskrit: "Bibhitaki",
      scientificName: "Terminalia bellirica",
      part: "Dried Pericarp",
      proportion: "1 part",
      phytochemicals: ["Gallic Acid", "Ellagic Acid", "Corilagin", "Belleric Acid"],
      note: "Shares core polyphenolic tannin scaffold while contributing distinct oleanane triterpenoids.",
    },
    {
      id: "haritaki",
      sanskrit: "Haritaki",
      scientificName: "Terminalia chebula",
      part: "Dried Pericarp",
      proportion: "1 part",
      phytochemicals: ["Gallic Acid", "Ellagic Acid", "Chebulic Acid", "Chebulagic Acid"],
      note: "Introduces chebulic-acid-derived ellagitannins (Chebulic Acid, Chebulagic Acid) unique to the Terminalia chebula fraction.",
    },
  ],
  phytochemicals: [
    { name: "Gallic Acid", chemClass: "Phenolic Acid", cid: 370, sharedBy: ["amalaki", "bibhitaki", "haritaki"] },
    { name: "Ellagic Acid", chemClass: "Dilactone Polyphenol", cid: 5281855, sharedBy: ["amalaki", "bibhitaki", "haritaki"] },
    { name: "Corilagin", chemClass: "Ellagitannin", cid: 73568, sharedBy: ["amalaki", "bibhitaki"] },
    { name: "Chebulic Acid", chemClass: "Hydrolysable Tannin", cid: 71308174, sharedBy: ["haritaki"] },
    { name: "Emblicanin A", chemClass: "Gallotannin", sharedBy: ["amalaki"] },
    { name: "Belleric Acid", chemClass: "Triterpenoid", sharedBy: ["bibhitaki"] },
    { name: "Chebulagic Acid", chemClass: "Benzopyran Tannin", cid: 442674, sharedBy: ["haritaki"] },
  ],
};

export interface EvidenceTierRecord {
  tier: number;
  title: string;
  grade: string;
  explanation: string;
  provenanceExample: string;
  verificationStatus: string;
  sourceName: string;
  sourceUrl?: string;
  caveat: string;
}

export const EVIDENCE_PYRAMID_TIERS: EvidenceTierRecord[] = [
  {
    tier: 1,
    title: "Direct Experimental Evidence",
    grade: "Tier 1 • Grade A",
    explanation:
      "Quantitative binding kinetics, enzyme inhibition (IC50, Ki, EC50), SPR, or patch-clamp electrophysiology measured directly in wet-lab bioassays.",
    provenanceExample: "Withaferin A inhibits NFKB1 (IC50 = 1.2 uM) and binds HSP90AA1 (Ki = 240 nM).",
    verificationStatus: "Experimentally Verified • Reproducible Assay Conditions",
    sourceName: "PMID: 19800773 / ChEMBL259795",
    sourceUrl: "https://pubmed.ncbi.nlm.nih.gov/19800773/",
    caveat: "In vitro affinity does not establish human systemic bioavailability.",
  },
  {
    tier: 2,
    title: "Curated Database Evidence",
    grade: "Tier 2 • Grade B",
    explanation:
      "Expert-curated records from peer-maintained biological, chemical, taxonomic, and ethnobotanical repositories with stable identifiers.",
    provenanceExample: "Withania somnifera cataloged in IMPPAT 3.0 & Kew POWO (urn:lsid:ipni.org:names:821634-1).",
    verificationStatus: "Curated Database Record • Schema Normalized",
    sourceName: "IMPPAT 3.0 / PubChem / ChEMBL 34",
    sourceUrl: "https://cb.imsc.res.in/imppat/",
    caveat: "Historical pharmacopeial curation reflects traditional use, not clinical RCTs.",
  },
  {
    tier: 3,
    title: "Peer-Reviewed Literature",
    grade: "Tier 3 • Grade B",
    explanation:
      "Mechanistic, cellular, or animal model observations published in indexed biomedical journals with traceable PMIDs and DOIs.",
    provenanceExample: "Withanolide A stimulates neurite outgrowth in cortical neurons (PMID: 22020297).",
    verificationStatus: "Peer-Reviewed Journal Citation • Traceable PMID",
    sourceName: "Journal of Ethnopharmacology (PMID: 22020297)",
    sourceUrl: "https://pubmed.ncbi.nlm.nih.gov/22020297/",
    caveat: "Preclinical rodent primary cultures require independent human translational study.",
  },
  {
    tier: 4,
    title: "Computational Prediction",
    grade: "Tier 4 • Grade C",
    explanation:
      "Network pharmacology overlaps, remove-one ingredient sensitivity scores, or in silico target inference derived from graph topology.",
    provenanceExample: "Triphala constituent overlap across Gallic Acid and Ellagic Acid nodes.",
    verificationStatus: "Computational Inference • Never Treated as Wet-Lab Proof",
    sourceName: "AYURGRAPH-X NetworkX Engine",
    caveat: "In silico co-occurrence never establishes biological synergy without isobolographic validation.",
  },
  {
    tier: 5,
    title: "Machine-Extracted Candidate",
    grade: "Tier 5 • Grade D",
    explanation:
      "Automated entity and relationship candidates extracted from PubMed abstracts awaiting researcher Accept, Reject, or Correct triage.",
    provenanceExample: "SNIP_001: Withaferin A —[targets]→ NFKB1 / HSP90AA1 (PMID: 36891044).",
    verificationStatus: "Pending Human Review (Accept / Reject / Correct)",
    sourceName: "Knowledge Miner NLP Pipeline",
    sourceUrl: "/miner",
    caveat: "Machine extraction may misclassify indirect downstream effects as direct binding.",
  },
  {
    tier: 6,
    title: "Unverified Hypothesis",
    grade: "Tier 6 • Grade E",
    explanation:
      "Explainable multi-factor research proposals generated to guide future wet-lab validation, explicitly highlighting missing links and PAINS alerts.",
    provenanceExample: "HYP_001: Brain-penetrant Withaferin A CETSA engagement in human microglia.",
    verificationStatus: "Hypothesis Only • Experimental Verification Required",
    sourceName: "Hypothesis Studio Ranking Engine",
    sourceUrl: "/hypotheses",
    caveat: "Must never be interpreted as medical safety, clinical efficacy, or treatment advice.",
  },
];

export interface DataSourceRegistryItem {
  id: string;
  name: string;
  category: string;
  description: string;
  licence: string;
  url: string;
  defaultStatus: IntegrationStatus;
}

export const DATA_SOURCES_REGISTRY: DataSourceRegistryItem[] = [
  {
    id: "imppat",
    name: "IMPPAT",
    category: "Ethnobotany & Phytochemistry",
    description: "Indian Medicinal Plants, Phytochemistry And Therapeutics reference citations and formulation mappings.",
    licence: "CC BY-NC-ND 4.0",
    url: "https://cb.imsc.res.in/imppat/",
    defaultStatus: "VERIFIED SAMPLE",
  },
  {
    id: "pubchem",
    name: "PubChem",
    category: "Chemical Identity",
    description: "NCBI PUG REST resolution of compound CIDs, canonical SMILES, IUPAC names, and 2D structure depictions.",
    licence: "Public Domain (NLM / NIH)",
    url: "https://pubchem.ncbi.nlm.nih.gov/",
    defaultStatus: "VERIFIED SAMPLE",
  },
  {
    id: "chembl",
    name: "ChEMBL",
    category: "Experimental Bioactivity",
    description: "EMBL-EBI bioactivity assays (IC50, Ki, EC50), target UniProt mappings, and assay provenance.",
    licence: "CC BY-SA 3.0",
    url: "https://www.ebi.ac.uk/chembl/",
    defaultStatus: "VERIFIED SAMPLE",
  },
  {
    id: "pubmed",
    name: "PubMed",
    category: "Biomedical Literature",
    description: "NCBI E-utilities literature search, abstract metadata retrieval, and traceable PMID citation grounding.",
    licence: "US Gov Public Domain / NLM",
    url: "https://pubmed.ncbi.nlm.nih.gov/",
    defaultStatus: "VERIFIED SAMPLE",
  },
  {
    id: "gbif",
    name: "GBIF",
    category: "Biodiversity Occurrence",
    description: "Global Biodiversity Information Facility species backbone keys and protected geographic occurrence lookups.",
    licence: "CC0 / CC BY 4.0",
    url: "https://www.gbif.org/",
    defaultStatus: "VERIFIED SAMPLE",
  },
  {
    id: "powo",
    name: "Kew POWO",
    category: "Botanical Taxonomy",
    description: "Plants of the World Online / IPNI taxonomic LSIDs and botanical synonym records stored in curated profiles.",
    licence: "Kew Data Licensing / CC BY",
    url: "https://powo.science.kew.org/",
    defaultStatus: "VERIFIED SAMPLE",
  },
  {
    id: "iucn",
    name: "IUCN Red List",
    category: "Conservation Assessments",
    description: "Threat categories (LC, DD, VU, EN) and cultivation-first advisories; direct external IUCN API is not wired.",
    licence: "IUCN Non-Commercial Research",
    url: "https://www.iucnredlist.org/",
    defaultStatus: "NOT CONNECTED",
  },
  {
    id: "opentargets",
    name: "Open Targets",
    category: "Target-Disease Evidence",
    description: "Target-disease genetic and pathway evidence schema alignment; live GraphQL adapter is not yet connected.",
    licence: "CC0 1.0 Universal",
    url: "https://platform.opentargets.org/",
    defaultStatus: "NOT CONNECTED",
  },
];

export const FALLBACK_GRAPH = {
  nodes: [
    { id: "TU_002", label: "Medhya Rasayana [Ayurveda]", entity_type: "TraditionalUse", attributes: { citation: "Charaka Samhita Chikitsasthana 1.1", system: "Ayurveda" } },
    { id: "PLANT_001", label: "Withania somnifera", entity_type: "Plant", attributes: { family: "Solanaceae", powo_id: "urn:lsid:ipni.org:names:821634-1" } },
    { id: "PLANT_001_ROOT", label: "Withania somnifera (Root)", entity_type: "PlantPart", attributes: { part_name: "Root" } },
    { id: "CMP_001", label: "Withaferin A", entity_type: "Compound", attributes: { pubchem_cid: 265237, chembl_id: "CHEMBL259795", mw: 470.6 } },
    { id: "CMP_002", label: "Withanolide A", entity_type: "Compound", attributes: { pubchem_cid: 11294368, chembl_id: "CHEMBL515714", mw: 470.6 } },
    { id: "TGT_001", label: "NFKB1 (p50/p105)", entity_type: "Target", attributes: { uniprot_id: "P19838", chembl_id: "CHEMBL2050" } },
    { id: "TGT_002", label: "HSP90AA1", entity_type: "Target", attributes: { uniprot_id: "P07900", chembl_id: "CHEMBL3880" } },
    { id: "TGT_003", label: "ACHE", entity_type: "Target", attributes: { uniprot_id: "P22303", chembl_id: "CHEMBL220" } },
    { id: "PW_001", label: "NF-kappa B Signaling Pathway", entity_type: "Pathway", attributes: { external_id: "R-HSA-5676594", database: "Reactome" } },
    { id: "PW_002", label: "Cellular Stress & Chaperone Cycle", entity_type: "Pathway", attributes: { external_id: "R-HSA-3371556", database: "Reactome" } },
    { id: "DIS_001", label: "Microglial Neuroinflammation", entity_type: "Disease", attributes: { mesh_id: "MESH:D019636", therapeutic_area: "Neurology" } },
    { id: "PLANT_002", label: "Curcuma longa", entity_type: "Plant", attributes: { family: "Zingiberaceae" } },
    { id: "CMP_004", label: "Curcumin", entity_type: "Compound", attributes: { pubchem_cid: 969516, chembl_id: "CHEMBL21650", mw: 368.38 } },
    { id: "TGT_004", label: "PTGS2 (COX-2)", entity_type: "Target", attributes: { uniprot_id: "P35354", chembl_id: "CHEMBL230" } },
    { id: "PW_004", label: "Arachidonic Acid Metabolism", entity_type: "Pathway", attributes: { external_id: "R-HSA-2142753", database: "Reactome" } },
    { id: "DIS_002", label: "Chronic Inflammatory Arthropathies", entity_type: "Disease", attributes: { mesh_id: "MESH:D001172", therapeutic_area: "Immunology" } },
  ],
  edges: [
    { id: "e_tu_p1", source: "TU_002", target: "PLANT_001", relationship: "TRADITIONALLY_USED_FOR", evidence_grade: "B", evidence_id: "EVD_006" },
    { id: "e_p1_part", source: "PLANT_001", target: "PLANT_001_ROOT", relationship: "HAS_PART", evidence_grade: "A" },
    { id: "e_p1_c1", source: "PLANT_001", target: "CMP_001", relationship: "CONTAINS_COMPOUND", evidence_grade: "A" },
    { id: "e_p1_c2", source: "PLANT_001", target: "CMP_002", relationship: "CONTAINS_COMPOUND", evidence_grade: "A" },
    { id: "e_c1_t1", source: "CMP_001", target: "TGT_001", relationship: "TARGETS (IC50 1.2 uM)", evidence_grade: "A", evidence_id: "EVD_001" },
    { id: "e_c1_t2", source: "CMP_001", target: "TGT_002", relationship: "TARGETS (Ki 240 nM)", evidence_grade: "A", evidence_id: "EVD_002" },
    { id: "e_c2_t3", source: "CMP_002", target: "TGT_003", relationship: "TARGETS (IC50 21.5 uM)", evidence_grade: "B", evidence_id: "EVD_003" },
    { id: "e_t1_pw1", source: "TGT_001", target: "PW_001", relationship: "INVOLVED_IN", evidence_grade: "A" },
    { id: "e_t2_pw2", source: "TGT_002", target: "PW_002", relationship: "INVOLVED_IN", evidence_grade: "A" },
    { id: "e_t1_d1", source: "TGT_001", target: "DIS_001", relationship: "ASSOCIATED_WITH", evidence_grade: "B" },
    { id: "e_t2_d1", source: "TGT_002", target: "DIS_001", relationship: "ASSOCIATED_WITH", evidence_grade: "B" },
    { id: "e_t3_d1", source: "TGT_003", target: "DIS_001", relationship: "ASSOCIATED_WITH", evidence_grade: "B" },
    { id: "e_p2_c4", source: "PLANT_002", target: "CMP_004", relationship: "CONTAINS_COMPOUND", evidence_grade: "A" },
    { id: "e_c4_t4", source: "CMP_004", target: "TGT_004", relationship: "TARGETS (IC50 3.2 uM)", evidence_grade: "A", evidence_id: "EVD_004" },
    { id: "e_t4_pw4", source: "TGT_004", target: "PW_004", relationship: "INVOLVED_IN", evidence_grade: "A" },
    { id: "e_t4_d2", source: "TGT_004", target: "DIS_002", relationship: "ASSOCIATED_WITH", evidence_grade: "B" },
  ],
};

export const FALLBACK_BIODIVERSITY_SPECIES = [
  {
    plant_id: "PLANT_001",
    scientific_name: "Withania somnifera",
    family: "Solanaceae",
    common_name: "Ashwagandha",
    status_code: "LC",
    status_label: "Least Concern",
    assessment_year: 2021,
    is_sensitive_species: false,
    threat_summary:
      "Widely cultivated commercially across Central India; wild populations face local over-collection in dry stony habitats.",
    cultivation_recommendation:
      "Prioritize farm-grown GACP roots to preserve wild genetic diversity.",
    geographic_distribution: ["India (MP, Rajasthan, Gujarat)", "Sri Lanka", "Mediterranean Basin", "East Africa"],
    occurrences: [
      { key: 101, country: "India", country_code: "IN", state_province: "Madhya Pradesh", latitude: 23.18, longitude: 79.98, year: 2021, basis_of_record: "HUMAN_OBSERVATION", coordinate_fuzzed: false },
      { key: 102, country: "India", country_code: "IN", state_province: "Rajasthan", latitude: 26.91, longitude: 75.78, year: 2020, basis_of_record: "PRESERVED_SPECIMEN", coordinate_fuzzed: false },
      { key: 103, country: "India", country_code: "IN", state_province: "Gujarat", latitude: 22.25, longitude: 71.19, year: 2022, basis_of_record: "HUMAN_OBSERVATION", coordinate_fuzzed: false },
      { key: 104, country: "Sri Lanka", country_code: "LK", state_province: "Central Province", latitude: 7.29, longitude: 80.63, year: 2019, basis_of_record: "HUMAN_OBSERVATION", coordinate_fuzzed: false },
    ],
  },
  {
    plant_id: "PLANT_002",
    scientific_name: "Curcuma longa",
    family: "Zingiberaceae",
    common_name: "Turmeric",
    status_code: "DD",
    status_label: "Data Deficient / Domesticated Cultigen",
    assessment_year: 2019,
    is_sensitive_species: false,
    threat_summary:
      "Regarded as a sterile triploid cultigen known solely in cultivation; no wild ancestral populations documented under extinction threat.",
    cultivation_recommendation: "Sustain heirloom agro-biodiversity varieties through organic cluster cultivation.",
    geographic_distribution: ["India (AP, TN, Kerala, Odisha)", "Southeast Asia", "Indonesia"],
    occurrences: [
      { key: 201, country: "India", country_code: "IN", state_province: "Tamil Nadu", latitude: 11.34, longitude: 77.71, year: 2022, basis_of_record: "HUMAN_OBSERVATION", coordinate_fuzzed: false },
      { key: 202, country: "India", country_code: "IN", state_province: "Kerala", latitude: 11.25, longitude: 75.78, year: 2021, basis_of_record: "PRESERVED_SPECIMEN", coordinate_fuzzed: false },
      { key: 203, country: "India", country_code: "IN", state_province: "Odisha", latitude: 20.29, longitude: 85.82, year: 2023, basis_of_record: "HUMAN_OBSERVATION", coordinate_fuzzed: false },
    ],
  },
  {
    plant_id: "PLANT_003",
    scientific_name: "Azadirachta indica",
    family: "Meliaceae",
    common_name: "Neem",
    status_code: "LC",
    status_label: "Least Concern",
    assessment_year: 2020,
    is_sensitive_species: false,
    threat_summary: "Extremely widespread and drought-hardy across agroforestry domains.",
    cultivation_recommendation: "Encourage social forestry and sustainable seed harvest protocols.",
    geographic_distribution: ["Indian Subcontinent", "Myanmar", "Tropical Africa"],
    occurrences: [
      { key: 301, country: "India", country_code: "IN", state_province: "Karnataka", latitude: 12.97, longitude: 77.59, year: 2022, basis_of_record: "HUMAN_OBSERVATION", coordinate_fuzzed: false },
      { key: 302, country: "India", country_code: "IN", state_province: "Maharashtra", latitude: 19.07, longitude: 72.87, year: 2021, basis_of_record: "HUMAN_OBSERVATION", coordinate_fuzzed: false },
      { key: 303, country: "Myanmar", country_code: "MM", state_province: "Mandalay", latitude: 21.95, longitude: 96.08, year: 2020, basis_of_record: "PRESERVED_SPECIMEN", coordinate_fuzzed: false },
    ],
  },
];
