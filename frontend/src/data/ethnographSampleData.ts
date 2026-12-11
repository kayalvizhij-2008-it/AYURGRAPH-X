export type EthnoEntityType =
  | "Plant"
  | "PlantPart"
  | "TraditionalUse"
  | "Compound"
  | "Target"
  | "Pathway"
  | "Disease"
  | "EvidenceRecord";

export type SampleEvidenceClassification =
  | "Traditional Knowledge"
  | "Peer-Reviewed Literature"
  | "Curated Database"
  | "Computational Prediction"
  | "Research Hypothesis"
  | "Unverified Connection";

export interface EthnoNode {
  id: string;
  label: string;
  scientificName?: string;
  entity_type: EthnoEntityType;
  description: string;
  provenance: string;
  researchNotes: string;
  attributes: Record<string, string | string[]>;
}

export interface EthnoEdge {
  id: string;
  source: string;
  target: string;
  relationship: string;
  evidence_classification: SampleEvidenceClassification;
  description: string;
}

export interface EthnoGraphDataset {
  badge: string;
  nodes: EthnoNode[];
  edges: EthnoEdge[];
}

export const ETHNOGRAPH_NODES: EthnoNode[] = [
  // ================= 10 MEDICINAL PLANTS =================
  {
    id: "PLANT_TURMERIC",
    label: "Turmeric",
    scientificName: "Curcuma longa",
    entity_type: "Plant",
    description: "Perennial rhizomatous herb in Zingiberaceae widely documented in Ayurveda, Siddha, and Unani traditions.",
    provenance: "Illustrative Sample • Classical Nighantus & Botanical Reference",
    researchNotes: "Bioavailability of isolated curcuminoids differs substantially from traditional lipid/piperine preparations.",
    attributes: {
      family: "Zingiberaceae",
      common_names: ["Turmeric", "Haridra", "Manjal", "Haldi"],
      primary_part: "Rhizome",
      systems: ["Ayurveda", "Siddha", "Unani"],
    },
  },
  {
    id: "PLANT_ASHWAGANDHA",
    label: "Ashwagandha",
    scientificName: "Withania somnifera",
    entity_type: "Plant",
    description: "Adaptogenic shrub in Solanaceae traditionally described as a Medhya Rasayana tonic.",
    provenance: "Illustrative Sample • Charaka Samhita & Botanical Reference",
    researchNotes: "Steroidal lactone profiles vary between roots and leaves across chemotypes.",
    attributes: {
      family: "Solanaceae",
      common_names: ["Ashwagandha", "Amukkuram", "Winter Cherry"],
      primary_part: "Root",
      systems: ["Ayurveda", "Siddha"],
    },
  },
  {
    id: "PLANT_NEEM",
    label: "Neem",
    scientificName: "Azadirachta indica",
    entity_type: "Plant",
    description: "Fast-growing Meliaceae tree traditionally documented for skin, bitter tonic, and antimicrobial preparations.",
    provenance: "Illustrative Sample • Classical Materia Medica",
    researchNotes: "Seed kernel oil and leaf aqueous extracts contain distinct limonoid concentrations.",
    attributes: {
      family: "Meliaceae",
      common_names: ["Neem", "Nimba", "Veppamaram"],
      primary_part: "Leaf & Bark",
      systems: ["Ayurveda", "Siddha", "Unani"],
    },
  },
  {
    id: "PLANT_TULSI",
    label: "Tulsi",
    scientificName: "Ocimum tenuiflorum",
    entity_type: "Plant",
    description: "Aromatic Lamiaceae subshrub revered across South Asian traditional medicine for respiratory and stress resilience.",
    provenance: "Illustrative Sample • Bhavaprakasha Nighantu",
    researchNotes: "Essential oil chemotypes vary in eugenol content depending on Krishna vs Rama cultivars.",
    attributes: {
      family: "Lamiaceae",
      common_names: ["Tulsi", "Holy Basil", "Thulasi"],
      primary_part: "Leaf",
      systems: ["Ayurveda", "Siddha"],
    },
  },
  {
    id: "PLANT_GINGER",
    label: "Ginger",
    scientificName: "Zingiber officinale",
    entity_type: "Plant",
    description: "Cultivated rhizome used both fresh (Adrak) and dried (Shunthi) in classical digestive and soothing preparations.",
    provenance: "Illustrative Sample • Charaka Samhita",
    researchNotes: "Drying dehydrates 6-gingerol into 6-shogaol, shifting receptor interaction profiles.",
    attributes: {
      family: "Zingiberaceae",
      common_names: ["Ginger", "Shunthi", "Inji", "Chukku"],
      primary_part: "Rhizome",
      systems: ["Ayurveda", "Siddha", "Unani"],
    },
  },
  {
    id: "PLANT_AMLA",
    label: "Amla",
    scientificName: "Phyllanthus emblica",
    entity_type: "Plant",
    description: "Deciduous Phyllanthaceae tree whose sour fruit pericarp anchors Triphala and Chyawanprash.",
    provenance: "Illustrative Sample • Charaka Samhita Sutrasthana",
    researchNotes: "High tannin and ascorbate-associated polyphenol matrix requires careful analytical standardization.",
    attributes: {
      family: "Phyllanthaceae",
      common_names: ["Amla", "Amalaki", "Nellikai"],
      primary_part: "Fruit",
      systems: ["Ayurveda", "Siddha"],
    },
  },
  {
    id: "PLANT_ALOE",
    label: "Aloe vera",
    scientificName: "Aloe barbadensis",
    entity_type: "Plant",
    description: "Succulent Asphodelaceae species documented for topical soothing gel and bitter leaf exudate.",
    provenance: "Illustrative Sample • Ethnobotanical & Unani Compendia",
    researchNotes: "Inner mucilage polysaccharides and outer rind anthraquinones (aloin) have distinct safety profiles.",
    attributes: {
      family: "Asphodelaceae",
      common_names: ["Aloe vera", "Kumari", "Sothukathalai"],
      primary_part: "Leaf Gel",
      systems: ["Ayurveda", "Siddha", "Unani"],
    },
  },
  {
    id: "PLANT_BRAHMI",
    label: "Brahmi",
    scientificName: "Bacopa monnieri",
    entity_type: "Plant",
    description: "Creeping wetland Plantaginaceae herb classified as a traditional Medhya cognitive tonic.",
    provenance: "Illustrative Sample • Sushruta Samhita & Ethnobotany",
    researchNotes: "Distinguish Bacopa monnieri from Centella asiatica (Gotu Kola) in regional nomenclature.",
    attributes: {
      family: "Plantaginaceae",
      common_names: ["Brahmi", "Neerbrahmi", "Water Hyssop"],
      primary_part: "Whole Herb",
      systems: ["Ayurveda", "Siddha"],
    },
  },
  {
    id: "PLANT_MORINGA",
    label: "Moringa",
    scientificName: "Moringa oleifera",
    entity_type: "Plant",
    description: "Nutrient-dense Moringaceae tree documented in Tamil Siddha and folk food-medicine traditions.",
    provenance: "Illustrative Sample • Siddha & Ethnobotanical Records",
    researchNotes: "Flavonol glycosides (quercetin, kaempferol) are concentrated in dried leaf preparations.",
    attributes: {
      family: "Moringaceae",
      common_names: ["Moringa", "Shigru", "Murungai"],
      primary_part: "Leaf & Pod",
      systems: ["Siddha", "Ayurveda", "Ethnobotanical"],
    },
  },
  {
    id: "PLANT_GILOY",
    label: "Giloy",
    scientificName: "Tinospora cordifolia",
    entity_type: "Plant",
    description: "Climbing Menispermaceae vine referred to as Guduchi / Amrita in Ayurvedic immune-supportive texts.",
    provenance: "Illustrative Sample • Bhavaprakasha & Ayurvedic Formulary",
    researchNotes: "Botanical authentication is critical to prevent adulteration with hepatotoxic Tinospora crispa.",
    attributes: {
      family: "Menispermaceae",
      common_names: ["Giloy", "Guduchi", "Seenthil Kodi"],
      primary_part: "Stem",
      systems: ["Ayurveda", "Siddha"],
    },
  },

  // ================= 10 PLANT PARTS =================
  { id: "PART_TURMERIC_RHIZOME", label: "Cured Rhizome (Turmeric)", entity_type: "PlantPart", description: "Boiled, sun-dried Curcuma longa rhizome rich in diarylheptanoid curcuminoids.", provenance: "Pharmacognosy Sample", researchNotes: "Standardized processing reduces starch moisture.", attributes: { tissue: "Underground Rhizome" } },
  { id: "PART_ASHWA_ROOT", label: "Dried Root (Ashwagandha)", entity_type: "PlantPart", description: "Harvested Withania somnifera root used in traditional Ksheerapaka milk decoctions.", provenance: "Pharmacognosy Sample", researchNotes: "Root withanolide profile differs from leaf.", attributes: { tissue: "Root" } },
  { id: "PART_NEEM_LEAF", label: "Leaf & Seed Kernel (Neem)", entity_type: "PlantPart", description: "Azadirachta indica leaves and kernels containing limonoid tetranortriterpenoids.", provenance: "Pharmacognosy Sample", researchNotes: "Topical pastes use crushed fresh leaves.", attributes: { tissue: "Leaf / Seed" } },
  { id: "PART_TULSI_LEAF", label: "Fresh Leaf (Tulsi)", entity_type: "PlantPart", description: "Aromatic Ocimum tenuiflorum foliage yielding volatile phenylpropanoids and phenolic acids.", provenance: "Pharmacognosy Sample", researchNotes: "Used as Swarasa juice or warm infusion.", attributes: { tissue: "Foliage" } },
  { id: "PART_GINGER_RHIZOME", label: "Dried Rhizome (Shunthi)", entity_type: "PlantPart", description: "Dehydrated Zingiber officinale rhizome enriched in shogaol dehydration products.", provenance: "Pharmacognosy Sample", researchNotes: "Thermal drying alters pungency profile.", attributes: { tissue: "Rhizome" } },
  { id: "PART_AMLA_FRUIT", label: "Fruit Pericarp (Amla)", entity_type: "PlantPart", description: "Desiccated Phyllanthus emblica pericarp containing hydrolysable tannins and vitamin C.", provenance: "Pharmacognosy Sample", researchNotes: "Key component of Triphala Churna.", attributes: { tissue: "Fruit Pericarp" } },
  { id: "PART_ALOE_GEL", label: "Leaf Parenchyma Gel (Aloe)", entity_type: "PlantPart", description: "Inner translucent gel and outer rind exudate of Aloe barbadensis.", provenance: "Pharmacognosy Sample", researchNotes: "Rind exudate contains anthraquinone aloin.", attributes: { tissue: "Leaf Mucilage" } },
  { id: "PART_BRAHMI_HERB", label: "Aerial Herb (Brahmi)", entity_type: "PlantPart", description: "Whole aerial shoots of Bacopa monnieri processed in medicated ghee (Brahmi Ghrita).", provenance: "Pharmacognosy Sample", researchNotes: "Lipid medium aids saponin dispersion.", attributes: { tissue: "Aerial Parts" } },
  { id: "PART_MORINGA_LEAF", label: "Leaf Powder (Moringa)", entity_type: "PlantPart", description: "Shade-dried Moringa oleifera leaflets rich in flavonoids and micronutrients.", provenance: "Pharmacognosy Sample", researchNotes: "Shade drying preserves flavonol glycosides.", attributes: { tissue: "Leaflets" } },
  { id: "PART_GILOY_STEM", label: "Mature Stem (Giloy)", entity_type: "PlantPart", description: "Fresh or dried Tinospora cordifolia stem slices used for Guduchi Satva and Kwatha.", provenance: "Pharmacognosy Sample", researchNotes: "Host tree (e.g. Neem-grown) influences trace compounds.", attributes: { tissue: "Stem" } },

  // ================= 10 TRADITIONAL KNOWLEDGE NODES =================
  { id: "TU_HARIDRA", label: "Haridra Lepa & Pramehahara (Ayurveda)", entity_type: "TraditionalUse", description: "Traditional-use information: topical paste for swellings/skin care and internal metabolic balance (not clinical validation).", provenance: "Traditional Knowledge • Sushruta Samhita", researchNotes: "Illustrative traditional documentation only.", attributes: { system: "Ayurveda", preparation: "Paste (Lepa) / Powder", status: "Traditional-use record (not clinical proof)" } },
  { id: "TU_RASAYANA", label: "Medhya Rasayana Tonic (Ayurveda)", entity_type: "TraditionalUse", description: "Traditional-use information: milk-processed root preparation for vitality, sleep, and cognitive resilience.", provenance: "Traditional Knowledge • Charaka Samhita", researchNotes: "Historically formulated with milk lipids.", attributes: { system: "Ayurveda", preparation: "Ksheerapaka (Milk Decoction)", status: "Traditional-use record (not clinical proof)" } },
  { id: "TU_KRIMIGHNA", label: "Krimighna Skin & Bitter Wash (Siddha/Ayurveda)", entity_type: "TraditionalUse", description: "Traditional-use information: external leaf decoctions and oils for skin comfort and hygiene.", provenance: "Traditional Knowledge • Classical Texts", researchNotes: "External preparation tradition.", attributes: { system: "Ayurveda / Siddha", preparation: "Tailam (Oil) / Decoction", status: "Traditional-use record (not clinical proof)" } },
  { id: "TU_SHVASA", label: "Shvasa-Kasa Infusion (Ayurveda)", entity_type: "TraditionalUse", description: "Traditional-use information: warm leaf infusion with honey for seasonal respiratory comfort.", provenance: "Traditional Knowledge • Bhavaprakasha", researchNotes: "Aqueous infusion vs essential oil differs.", attributes: { system: "Ayurveda", preparation: "Swarasa / Herbal Infusion", status: "Traditional-use record (not clinical proof)" } },
  { id: "TU_DEEPANA", label: "Deepana-Pachana Digestive Aid (Ayurveda)", entity_type: "TraditionalUse", description: "Traditional-use information: dry ginger powder with warm water for digestive kindling and joint comfort.", provenance: "Traditional Knowledge • Charaka Samhita", researchNotes: "Component of classical Trikatu.", attributes: { system: "Ayurveda", preparation: "Churna (Dry Powder)", status: "Traditional-use record (not clinical proof)" } },
  { id: "TU_CHAKSHUSHYA", label: "Amalaki Rasayana (Ayurveda)", entity_type: "TraditionalUse", description: "Traditional-use information: rejuvenative fruit preparation for general cellular vitality.", provenance: "Traditional Knowledge • Charaka Samhita", researchNotes: "Combined with Bibhitaki and Haritaki in Triphala.", attributes: { system: "Ayurveda", preparation: "Churna / Lehyam", status: "Traditional-use record (not clinical proof)" } },
  { id: "TU_KUMARI", label: "Kumari Gel Topical Soothing (Unani/Ayurveda)", entity_type: "TraditionalUse", description: "Traditional-use information: cooling topical mucilage application for skin soothing.", provenance: "Traditional Knowledge • Unani & Ethnobotany", researchNotes: "Topical use separated from bitter exudate.", attributes: { system: "Unani / Ayurveda", preparation: "Fresh Topical Gel", status: "Traditional-use record (not clinical proof)" } },
  { id: "TU_MEDHYA_BRAHMI", label: "Brahmi Ghrita Memory Tonic (Ayurveda)", entity_type: "TraditionalUse", description: "Traditional-use information: ghee-infused preparation documented for focus and learning.", provenance: "Traditional Knowledge • Sushruta Samhita", researchNotes: "Traditional lipid carrier.", attributes: { system: "Ayurveda", preparation: "Medicated Ghee (Ghrita)", status: "Traditional-use record (not clinical proof)" } },
  { id: "TU_MURUNGAI", label: "Murungai Leaf Culinary Tonic (Siddha)", entity_type: "TraditionalUse", description: "Traditional-use information: dietary leaf soup and decoction for nutritional strength.", provenance: "Traditional Knowledge • Siddha / Ethnobotany", researchNotes: "Food-as-medicine regional practice.", attributes: { system: "Siddha / Ethnobotanical", preparation: "Decoction / Leaf Broth", status: "Traditional-use record (not clinical proof)" } },
  { id: "TU_AMRITA", label: "Guduchi Kwatha Immune Support (Ayurveda)", entity_type: "TraditionalUse", description: "Traditional-use information: stem decoction documented for seasonal resilience and balance.", provenance: "Traditional Knowledge • Ayurvedic Formulary", researchNotes: "Water decoction extracts polar alkaloids & polysaccharides.", attributes: { system: "Ayurveda", preparation: "Kwatha (Decoction)", status: "Traditional-use record (not clinical proof)" } },

  // ================= 14 PHYTOCHEMICALS =================
  { id: "CMP_CURCUMIN", label: "Curcumin", entity_type: "Compound", description: "Diarylheptanoid polyphenol isolated from Curcuma longa rhizomes; flagged for PAINS optical interference in some in vitro screens.", provenance: "Illustrative Sample • PubChem Ref", researchNotes: "Requires orthogonal non-redox assay validation.", attributes: { chemical_class: "Diarylheptanoid", mw: "368.38 g/mol" } },
  { id: "CMP_WITHAFERIN_A", label: "Withaferin A", entity_type: "Compound", description: "Ergostane-type steroidal lactone studied for NF-kB and chaperone signaling modulation.", provenance: "Illustrative Sample • Literature Ref", researchNotes: "High concentrations show non-specific proteotoxic stress.", attributes: { chemical_class: "Steroidal Lactone", mw: "470.6 g/mol" } },
  { id: "CMP_WITHANOLIDES", label: "Withanolides", entity_type: "Compound", description: "Group of C28 steroidal lactones characteristic of Withania somnifera.", provenance: "Illustrative Sample • Phytochemical Class", researchNotes: "Includes Withanolide A and Withanolide D.", attributes: { chemical_class: "Withanolide Class", mw: "~470 g/mol" } },
  { id: "CMP_AZADIRACHTIN", label: "Azadirachtin", entity_type: "Compound", description: "Complex tetranortriterpenoid limonoid prominent in Azadirachta indica seeds and foliage.", provenance: "Illustrative Sample • Natural Product DB", researchNotes: "Low oral absorption; largely studied for cellular signaling.", attributes: { chemical_class: "Limonoid", mw: "720.7 g/mol" } },
  { id: "CMP_EUGENOL", label: "Eugenol", entity_type: "Compound", description: "Volatile phenylpropanoid abundant in Ocimum tenuiflorum leaf essential oil.", provenance: "Illustrative Sample • Essential Oil DB", researchNotes: "Volatile compound with rapid metabolic clearance.", attributes: { chemical_class: "Phenylpropanoid", mw: "164.2 g/mol" } },
  { id: "CMP_6_GINGEROL", label: "6-Gingerol", entity_type: "Compound", description: "Primary phenolic alkanone present in fresh Zingiber officinale rhizome.", provenance: "Illustrative Sample • Phytochemical DB", researchNotes: "Dehydrates to Shogaol upon heating/drying.", attributes: { chemical_class: "Phenolic Alkanone", mw: "294.39 g/mol" } },
  { id: "CMP_SHOGAOL", label: "Shogaol", entity_type: "Compound", description: "6-Shogaol alkenone formed during drying/thermal curing of ginger rhizomes.", provenance: "Illustrative Sample • Phytochemical DB", researchNotes: "Higher lipophilicity than 6-Gingerol.", attributes: { chemical_class: "Alkenone", mw: "276.37 g/mol" } },
  { id: "CMP_GALLIC_ACID", label: "Gallic acid", entity_type: "Compound", description: "Trihydroxybenzoic phenolic acid abundant across Amla and tannin-rich fruits.", provenance: "Illustrative Sample • Phytochemical DB", researchNotes: "Common polyphenol metabolite.", attributes: { chemical_class: "Phenolic Acid", mw: "170.12 g/mol" } },
  { id: "CMP_ASCORBIC_ACID", label: "Ascorbic acid", entity_type: "Compound", description: "Water-soluble antioxidant vitamin present alongside gallotannins in Phyllanthus emblica.", provenance: "Illustrative Sample • Nutrition & Phytochemistry", researchNotes: "Protected from oxidation by co-occurring tannins.", attributes: { chemical_class: "Lactone Enediol", mw: "176.12 g/mol" } },
  { id: "CMP_ALOIN", label: "Aloin", entity_type: "Compound", description: "Anthraquinone C-glycoside located in the outer leaf exudate of Aloe barbadensis.", provenance: "Illustrative Sample • Pharmacognosy DB", researchNotes: "Distinguished from inner gel polysaccharides.", attributes: { chemical_class: "Anthrone Glycoside", mw: "418.39 g/mol" } },
  { id: "CMP_BACOSIDES", label: "Bacosides", entity_type: "Compound", description: "Dammarane-type triterpenoid saponins (including Bacoside A) found in Bacopa monnieri.", provenance: "Illustrative Sample • Phytochemical Class", researchNotes: "Studied in preclinical synaptic plasticity models.", attributes: { chemical_class: "Triterpenoid Saponin", mw: "~768-928 g/mol" } },
  { id: "CMP_QUERCETIN", label: "Quercetin", entity_type: "Compound", description: "Ubiquitous dietary flavonol detected in Moringa oleifera and Phyllanthus emblica.", provenance: "Illustrative Sample • Flavonoid DB", researchNotes: "Conjugated extensively in vivo via glucuronidation.", attributes: { chemical_class: "Flavonol", mw: "302.24 g/mol" } },
  { id: "CMP_KAEMPFEROL", label: "Kaempferol", entity_type: "Compound", description: "Dietary flavonol aglycone identified in Moringa oleifera leaflets.", provenance: "Illustrative Sample • Flavonoid DB", researchNotes: "Frequently co-occurs with Quercetin.", attributes: { chemical_class: "Flavonol", mw: "286.24 g/mol" } },
  { id: "CMP_BERBERINE", label: "Berberine", entity_type: "Compound", description: "Isoquinoline quaternary alkaloid reported in Tinospora cordifolia stems.", provenance: "Illustrative Sample • Alkaloid DB", researchNotes: "Studied for AMPK metabolic activation in preclinical models.", attributes: { chemical_class: "Isoquinoline Alkaloid", mw: "336.36 g/mol" } },

  // ================= 10 BIOLOGICAL TARGETS =================
  { id: "TGT_NFKB", label: "NF-kB", entity_type: "Target", description: "Master inflammatory transcription factor complex regulating cytokine gene expression.", provenance: "Illustrative Sample • Gene Symbol NFKB1", researchNotes: "Central hub in inflammation and cellular stress.", attributes: { category: "Transcription Factor" } },
  { id: "TGT_COX2", label: "COX-2", entity_type: "Target", description: "Inducible prostaglandin-endoperoxide synthase 2 (PTGS2) mediating eicosanoid synthesis.", provenance: "Illustrative Sample • Gene Symbol PTGS2", researchNotes: "Target of non-steroidal anti-inflammatory studies.", attributes: { category: "Oxidoreductase Enzyme" } },
  { id: "TGT_TNFA", label: "TNF-alpha", entity_type: "Target", description: "Pro-inflammatory cytokine (TNF) coordinating immune cell activation and apoptosis signaling.", provenance: "Illustrative Sample • Gene Symbol TNF", researchNotes: "Downstream biomarker in macrophage assays.", attributes: { category: "Cytokine" } },
  { id: "TGT_IL6", label: "IL-6", entity_type: "Target", description: "Interleukin-6 pleiotropic cytokine involved in acute-phase immune and metabolic signaling.", provenance: "Illustrative Sample • Gene Symbol IL6", researchNotes: "Monitored in neuroinflammatory and arthritis assays.", attributes: { category: "Cytokine" } },
  { id: "TGT_NRF2", label: "Nrf2", entity_type: "Target", description: "NFE2L2 transcription factor activating antioxidant response element (ARE) cytoprotective genes.", provenance: "Illustrative Sample • Gene Symbol NFE2L2", researchNotes: "Key regulator of cellular redox homeostasis.", attributes: { category: "Transcription Factor" } },
  { id: "TGT_AMPK", label: "AMPK", entity_type: "Target", description: "AMP-activated protein kinase cellular energy sensor governing glucose and lipid metabolism.", provenance: "Illustrative Sample • Gene Symbol PRKAA1", researchNotes: "Activated by berberine in preclinical hepatocyte models.", attributes: { category: "Serine/Threonine Kinase" } },
  { id: "TGT_EGFR", label: "EGFR", entity_type: "Target", description: "Epidermal growth factor receptor tyrosine kinase regulating proliferation and epithelial repair.", provenance: "Illustrative Sample • Gene Symbol EGFR", researchNotes: "Investigated in exploratory oncology models.", attributes: { category: "Receptor Tyrosine Kinase" } },
  { id: "TGT_BDNF", label: "BDNF", entity_type: "Target", description: "Brain-derived neurotrophic factor supporting synaptic plasticity and neuronal survival.", provenance: "Illustrative Sample • Gene Symbol BDNF", researchNotes: "Preclinical marker in Bacopa and Withania studies.", attributes: { category: "Neurotrophin" } },
  { id: "TGT_ACHE", label: "Acetylcholinesterase", entity_type: "Target", description: "Synaptic enzyme (ACHE) hydrolyzing acetylcholine in cholinergic neurotransmission.", provenance: "Illustrative Sample • Gene Symbol ACHE", researchNotes: "Moderate in vitro inhibition reported for withanolides.", attributes: { category: "Hydrolase Enzyme" } },
  { id: "TGT_PPARG", label: "PPAR-gamma", entity_type: "Target", description: "Nuclear receptor (PPARG) regulating adipogenesis, insulin sensitivity, and inflammation.", provenance: "Illustrative Sample • Gene Symbol PPARG", researchNotes: "Explored computationally for polyphenol interactions.", attributes: { category: "Nuclear Receptor" } },

  // ================= 7 BIOLOGICAL PATHWAYS =================
  { id: "PW_INFLAMMATORY", label: "Inflammatory signalling", entity_type: "Pathway", description: "Cytokine and eicosanoid cascades mediated by NF-kB, COX-2, TNF-alpha, and IL-6.", provenance: "Illustrative Sample • Pathway Ontology", researchNotes: "Cross-talks with oxidative stress pathways.", attributes: { scope: "Immune / Cellular" } },
  { id: "PW_OXIDATIVE", label: "Oxidative stress response", entity_type: "Pathway", description: "Nrf2-ARE mediated induction of glutathione, SOD, and catalase cytoprotective defenses.", provenance: "Illustrative Sample • Pathway Ontology", researchNotes: "Activated by electrophilic polyphenols.", attributes: { scope: "Redox Homeostasis" } },
  { id: "PW_APOPTOSIS", label: "Apoptosis", entity_type: "Pathway", description: "Programmed cell death signaling balancing tissue homeostasis and antiproliferative stress.", provenance: "Illustrative Sample • Pathway Ontology", researchNotes: "Context-dependent in normal vs transformed cells.", attributes: { scope: "Cell Fate" } },
  { id: "PW_CELL_SIGNALLING", label: "Cell signalling", entity_type: "Pathway", description: "Growth factor receptor and kinase phosphorylation cascades (EGFR/MAPK).", provenance: "Illustrative Sample • Pathway Ontology", researchNotes: "Explored in epithelial and proliferative models.", attributes: { scope: "Signal Transduction" } },
  { id: "PW_NEUROPROTECTION", label: "Neuroprotection", entity_type: "Pathway", description: "Cholinergic transmission and neurotrophic (BDNF) maintenance of synaptic resilience.", provenance: "Illustrative Sample • Pathway Ontology", researchNotes: "Blood-brain barrier penetration remains key hurdle.", attributes: { scope: "Neurobiology" } },
  { id: "PW_METABOLIC", label: "Metabolic regulation", entity_type: "Pathway", description: "AMPK and PPAR-gamma coordinated glucose uptake, lipid oxidation, and insulin signaling.", provenance: "Illustrative Sample • Pathway Ontology", researchNotes: "Preclinical metabolic syndrome focus.", attributes: { scope: "Endocrine / Metabolic" } },
  { id: "PW_IMMUNE", label: "Immune response", entity_type: "Pathway", description: "Innate macrophage and adaptive cytokine modulation supporting balanced host defense.", provenance: "Illustrative Sample • Pathway Ontology", researchNotes: "Distinguish immunomodulation from overstimulation.", attributes: { scope: "Immunology" } },

  // ================= 7 RESEARCH AREAS / DISEASE PHENOTYPES =================
  { id: "DIS_INFLAMMATION", label: "Inflammation", entity_type: "Disease", description: "Preclinical chronic and acute inflammatory tissue models.", provenance: "Illustrative Research Area", researchNotes: "Not a clinical treatment claim.", attributes: { domain: "Immunology / Rheumatology" } },
  { id: "DIS_OXIDATIVE", label: "Oxidative stress", entity_type: "Disease", description: "Cellular reactive oxygen species imbalance models.", provenance: "Illustrative Research Area", researchNotes: "Preclinical redox biology.", attributes: { domain: "Cellular Stress" } },
  { id: "DIS_METABOLIC", label: "Metabolic health", entity_type: "Disease", description: "Preclinical glycemic and lipid homeostasis research models.", provenance: "Illustrative Research Area", researchNotes: "Dietary & preclinical metabolic focus.", attributes: { domain: "Metabolism" } },
  { id: "DIS_NEURO", label: "Neurodegeneration", entity_type: "Disease", description: "Preclinical neuroinflammation and cognitive synaptic loss models.", provenance: "Illustrative Research Area", researchNotes: "Requires human PK/BBB verification.", attributes: { domain: "Neurobiology" } },
  { id: "DIS_SKIN", label: "Skin health", entity_type: "Disease", description: "Preclinical dermal repair, keratinocyte signaling, and barrier soothing research.", provenance: "Illustrative Research Area", researchNotes: "Topical formulation research.", attributes: { domain: "Dermatology" } },
  { id: "DIS_IMMUNE", label: "Immune function", entity_type: "Disease", description: "Preclinical host immune modulation and cytokine balance studies.", provenance: "Illustrative Research Area", researchNotes: "Requires standardized extract assays.", attributes: { domain: "Immunology" } },
  { id: "DIS_CANCER", label: "Cancer research", entity_type: "Disease", description: "Exploratory in vitro antiproliferative and apoptosis pathway research (preclinical only).", provenance: "Illustrative Research Area", researchNotes: "Strictly exploratory cell biology; not clinical therapy.", attributes: { domain: "Exploratory Cell Biology" } },

  // ================= 6 EVIDENCE RECORD NODES =================
  { id: "EVD_TRAD_CORPUS", label: "Classical Pharmacopeia Corpus", entity_type: "EvidenceRecord", description: "Historical Ayurvedic, Siddha, and Unani textual documentation of plant parts and preparations.", provenance: "Traditional Knowledge Corpus", researchNotes: "Establishes historical usage, not molecular mechanism.", attributes: { tier: "Traditional Knowledge" } },
  { id: "EVD_LIT_CURCUMIN", label: "Literature: Curcuminoid Assays", entity_type: "EvidenceRecord", description: "Published biochemical and cell-based studies examining curcuminoid COX-2/NF-kB modulation (with PAINS caveats).", provenance: "Peer-Reviewed Literature Sample", researchNotes: "Requires orthogonal non-optical validation.", attributes: { tier: "Peer-Reviewed Literature" } },
  { id: "EVD_DB_WITHANIA", label: "Curated DB: Withanolide Profiles", entity_type: "EvidenceRecord", description: "Curated chemical structures and target records linking Withania lactones to chaperone and cholinergic proteins.", provenance: "Curated Database Sample", researchNotes: "Representative curated entry.", attributes: { tier: "Curated Database" } },
  { id: "EVD_COMP_DOCKING", label: "In Silico Docking Screening", entity_type: "EvidenceRecord", description: "Computational docking and network pharmacology predictions linking flavonoids to PPAR-gamma and EGFR.", provenance: "Computational Prediction Sample", researchNotes: "Unvalidated computationally inferred edges.", attributes: { tier: "Computational Prediction" } },
  { id: "EVD_HYP_NEURO", label: "Neuroprotection Hypothesis Brief", entity_type: "EvidenceRecord", description: "Research hypothesis proposing multi-herb neurotrophic and cholinergic synergy across Bacopa and Withania.", provenance: "Research Hypothesis Sample", researchNotes: "Awaiting comparative wet-lab testing.", attributes: { tier: "Research Hypothesis" } },
  { id: "EVD_UNVERIFIED_SKIN", label: "Exploratory Dermal Link", entity_type: "EvidenceRecord", description: "Preliminary unverified connection between topical botanical saponins/anthrones and epidermal signaling.", provenance: "Unverified Connection Sample", researchNotes: "Requires controlled toxicological and mechanistic verification.", attributes: { tier: "Unverified Connection" } },
];

export const ETHNOGRAPH_EDGES: EthnoEdge[] = [
  // Traditional Use -> Medicinal Plant
  { id: "E_TU_01", source: "TU_HARIDRA", target: "PLANT_TURMERIC", relationship: "DOCUMENTS_USE_OF", evidence_classification: "Traditional Knowledge", description: "Ayurvedic texts document Haridra paste and powder for swellings and metabolic balance." },
  { id: "E_TU_02", source: "TU_RASAYANA", target: "PLANT_ASHWAGANDHA", relationship: "DOCUMENTS_USE_OF", evidence_classification: "Traditional Knowledge", description: "Charaka Samhita describes Ashwagandha root as a Rasayana cognitive tonic." },
  { id: "E_TU_03", source: "TU_KRIMIGHNA", target: "PLANT_NEEM", relationship: "DOCUMENTS_USE_OF", evidence_classification: "Traditional Knowledge", description: "Traditional texts record Neem leaves and bark for topical skin washes." },
  { id: "E_TU_04", source: "TU_SHVASA", target: "PLANT_TULSI", relationship: "DOCUMENTS_USE_OF", evidence_classification: "Traditional Knowledge", description: "Bhavaprakasha records Tulsi leaf infusions for respiratory comfort." },
  { id: "E_TU_05", source: "TU_DEEPANA", target: "PLANT_GINGER", relationship: "DOCUMENTS_USE_OF", evidence_classification: "Traditional Knowledge", description: "Dry ginger (Shunthi) is documented for digestive kindling and soothing." },
  { id: "E_TU_06", source: "TU_CHAKSHUSHYA", target: "PLANT_AMLA", relationship: "DOCUMENTS_USE_OF", evidence_classification: "Traditional Knowledge", description: "Amla pericarp is documented as a foundational rejuvenative fruit." },
  { id: "E_TU_07", source: "TU_KUMARI", target: "PLANT_ALOE", relationship: "DOCUMENTS_USE_OF", evidence_classification: "Traditional Knowledge", description: "Aloe mucilage gel is traditionally applied topically for cooling skin comfort." },
  { id: "E_TU_08", source: "TU_MEDHYA_BRAHMI", target: "PLANT_BRAHMI", relationship: "DOCUMENTS_USE_OF", evidence_classification: "Traditional Knowledge", description: "Brahmi Ghrita is documented in classical Ayurveda for learning and focus." },
  { id: "E_TU_09", source: "TU_MURUNGAI", target: "PLANT_MORINGA", relationship: "DOCUMENTS_USE_OF", evidence_classification: "Traditional Knowledge", description: "Siddha traditions use Moringa leaf broths for vitality and nutrition." },
  { id: "E_TU_10", source: "TU_AMRITA", target: "PLANT_GILOY", relationship: "DOCUMENTS_USE_OF", evidence_classification: "Traditional Knowledge", description: "Guduchi stem decoction is recorded for seasonal immune resilience." },

  // Medicinal Plant -> Plant Part
  { id: "E_PP_01", source: "PLANT_TURMERIC", target: "PART_TURMERIC_RHIZOME", relationship: "HAS_PART", evidence_classification: "Curated Database", description: "Curcuma longa rhizome is the primary pharmacognostic source." },
  { id: "E_PP_02", source: "PLANT_ASHWAGANDHA", target: "PART_ASHWA_ROOT", relationship: "HAS_PART", evidence_classification: "Curated Database", description: "Withania somnifera dried root is used in classical decoctions." },
  { id: "E_PP_03", source: "PLANT_NEEM", target: "PART_NEEM_LEAF", relationship: "HAS_PART", evidence_classification: "Curated Database", description: "Azadirachta indica leaves and seeds yield limonoid fractions." },
  { id: "E_PP_04", source: "PLANT_TULSI", target: "PART_TULSI_LEAF", relationship: "HAS_PART", evidence_classification: "Curated Database", description: "Ocimum tenuiflorum leaves contain volatile phenylpropanoids." },
  { id: "E_PP_05", source: "PLANT_GINGER", target: "PART_GINGER_RHIZOME", relationship: "HAS_PART", evidence_classification: "Curated Database", description: "Zingiber officinale dried rhizome enriches dehydrated shogaols." },
  { id: "E_PP_06", source: "PLANT_AMLA", target: "PART_AMLA_FRUIT", relationship: "HAS_PART", evidence_classification: "Curated Database", description: "Phyllanthus emblica fruit pericarp concentrates tannins and ascorbate." },
  { id: "E_PP_07", source: "PLANT_ALOE", target: "PART_ALOE_GEL", relationship: "HAS_PART", evidence_classification: "Curated Database", description: "Aloe barbadensis leaf parenchyma and rind exudate." },
  { id: "E_PP_08", source: "PLANT_BRAHMI", target: "PART_BRAHMI_HERB", relationship: "HAS_PART", evidence_classification: "Curated Database", description: "Bacopa monnieri aerial shoots yield triterpenoid bacosides." },
  { id: "E_PP_09", source: "PLANT_MORINGA", target: "PART_MORINGA_LEAF", relationship: "HAS_PART", evidence_classification: "Curated Database", description: "Moringa oleifera leaflets accumulate flavonol glycosides." },
  { id: "E_PP_10", source: "PLANT_GILOY", target: "PART_GILOY_STEM", relationship: "HAS_PART", evidence_classification: "Curated Database", description: "Tinospora cordifolia mature stem yields alkaloids and bitter glycosides." },

  // Medicinal Plant -> Phytochemical (all 14 compounds connected)
  { id: "E_PC_01", source: "PLANT_TURMERIC", target: "CMP_CURCUMIN", relationship: "CONTAINS_COMPOUND", evidence_classification: "Curated Database", description: "Turmeric rhizomes contain 3–5% curcuminoids led by Curcumin." },
  { id: "E_PC_02", source: "PLANT_ASHWAGANDHA", target: "CMP_WITHAFERIN_A", relationship: "CONTAINS_COMPOUND", evidence_classification: "Curated Database", description: "Ashwagandha roots and leaves contain the steroidal lactone Withaferin A." },
  { id: "E_PC_03", source: "PLANT_ASHWAGANDHA", target: "CMP_WITHANOLIDES", relationship: "CONTAINS_COMPOUND", evidence_classification: "Curated Database", description: "Ashwagandha accumulates a diverse class of C28 withanolide lactones." },
  { id: "E_PC_04", source: "PLANT_NEEM", target: "CMP_AZADIRACHTIN", relationship: "CONTAINS_COMPOUND", evidence_classification: "Curated Database", description: "Neem kernels and foliage contain the tetranortriterpenoid Azadirachtin." },
  { id: "E_PC_05", source: "PLANT_TULSI", target: "CMP_EUGENOL", relationship: "CONTAINS_COMPOUND", evidence_classification: "Curated Database", description: "Tulsi leaf essential oil is enriched in the phenylpropanoid Eugenol." },
  { id: "E_PC_06", source: "PLANT_GINGER", target: "CMP_6_GINGEROL", relationship: "CONTAINS_COMPOUND", evidence_classification: "Curated Database", description: "Fresh ginger rhizome contains 6-Gingerol as its major pungent phenol." },
  { id: "E_PC_07", source: "PLANT_GINGER", target: "CMP_SHOGAOL", relationship: "CONTAINS_COMPOUND", evidence_classification: "Curated Database", description: "Thermal drying of ginger converts gingerols into 6-Shogaol." },
  { id: "E_PC_08", source: "PLANT_AMLA", target: "CMP_GALLIC_ACID", relationship: "CONTAINS_COMPOUND", evidence_classification: "Curated Database", description: "Amla pericarp contains hydrolysable gallotannins releasing Gallic acid." },
  { id: "E_PC_09", source: "PLANT_AMLA", target: "CMP_ASCORBIC_ACID", relationship: "CONTAINS_COMPOUND", evidence_classification: "Curated Database", description: "Amla fruit is a classical botanical source of Ascorbic acid." },
  { id: "E_PC_10", source: "PLANT_AMLA", target: "CMP_QUERCETIN", relationship: "CONTAINS_COMPOUND", evidence_classification: "Peer-Reviewed Literature", description: "Flavonol Quercetin has been quantified in Phyllanthus emblica fruit extracts." },
  { id: "E_PC_11", source: "PLANT_ALOE", target: "CMP_ALOIN", relationship: "CONTAINS_COMPOUND", evidence_classification: "Curated Database", description: "Aloe leaf exudate contains the anthraquinone glycoside Aloin." },
  { id: "E_PC_12", source: "PLANT_BRAHMI", target: "CMP_BACOSIDES", relationship: "CONTAINS_COMPOUND", evidence_classification: "Curated Database", description: "Bacopa monnieri aerial tissues contain triterpenoid saponin Bacosides." },
  { id: "E_PC_13", source: "PLANT_MORINGA", target: "CMP_QUERCETIN", relationship: "CONTAINS_COMPOUND", evidence_classification: "Curated Database", description: "Moringa leaflets contain high levels of Quercetin glycosides." },
  { id: "E_PC_14", source: "PLANT_MORINGA", target: "CMP_KAEMPFEROL", relationship: "CONTAINS_COMPOUND", evidence_classification: "Curated Database", description: "Moringa leaflets accumulate the dietary flavonol Kaempferol." },
  { id: "E_PC_15", source: "PLANT_GILOY", target: "CMP_BERBERINE", relationship: "CONTAINS_COMPOUND", evidence_classification: "Peer-Reviewed Literature", description: "Tinospora cordifolia stems contain trace isoquinoline alkaloid Berberine." },

  // Phytochemical -> Biological Target (all 10 targets connected)
  { id: "E_CT_01", source: "CMP_CURCUMIN", target: "TGT_NFKB", relationship: "MODULATES", evidence_classification: "Peer-Reviewed Literature", description: "Curcumin suppresses NF-kB nuclear translocation in in vitro inflammatory models (PAINS caveats apply)." },
  { id: "E_CT_02", source: "CMP_CURCUMIN", target: "TGT_COX2", relationship: "INHIBITS", evidence_classification: "Peer-Reviewed Literature", description: "Curcumin downregulates COX-2 expression and prostaglandin synthesis in cell assays." },
  { id: "E_CT_03", source: "CMP_CURCUMIN", target: "TGT_PPARG", relationship: "COMPUTATIONAL_BINDING", evidence_classification: "Computational Prediction", description: "In silico docking suggests putative Curcumin interaction with PPAR-gamma ligand pocket." },
  { id: "E_CT_04", source: "CMP_WITHAFERIN_A", target: "TGT_NFKB", relationship: "INHIBITS", evidence_classification: "Peer-Reviewed Literature", description: "Withaferin A inhibits IKK phosphorylation upstream of NF-kB activation." },
  { id: "E_CT_05", source: "CMP_WITHAFERIN_A", target: "TGT_EGFR", relationship: "PREDICTED_TARGET", evidence_classification: "Computational Prediction", description: "Computational target screening predicts Withaferin A modulation of EGFR kinase signaling." },
  { id: "E_CT_06", source: "CMP_WITHANOLIDES", target: "TGT_ACHE", relationship: "INHIBITS", evidence_classification: "Peer-Reviewed Literature", description: "Withanolide A shows moderate Acetylcholinesterase inhibition and neurite support in vitro." },
  { id: "E_CT_07", source: "CMP_WITHANOLIDES", target: "TGT_BDNF", relationship: "UPREGULATES", evidence_classification: "Research Hypothesis", description: "Preclinical studies propose withanolides enhance BDNF neurotrophic expression." },
  { id: "E_CT_08", source: "CMP_AZADIRACHTIN", target: "TGT_TNFA", relationship: "MODULATES", evidence_classification: "Peer-Reviewed Literature", description: "Azadirachtin attenuates TNF-alpha cytokine release in stimulated cell models." },
  { id: "E_CT_09", source: "CMP_EUGENOL", target: "TGT_COX2", relationship: "INHIBITS", evidence_classification: "Peer-Reviewed Literature", description: "Eugenol inhibits COX-2 enzymatic activity in macrophage cultures." },
  { id: "E_CT_10", source: "CMP_6_GINGEROL", target: "TGT_TNFA", relationship: "DOWNREGULATES", evidence_classification: "Peer-Reviewed Literature", description: "6-Gingerol reduces TNF-alpha and pro-inflammatory mediator release in vitro." },
  { id: "E_CT_11", source: "CMP_SHOGAOL", target: "TGT_NRF2", relationship: "ACTIVATES", evidence_classification: "Peer-Reviewed Literature", description: "6-Shogaol activates Nrf2 antioxidant response signaling in cellular assays." },
  { id: "E_CT_12", source: "CMP_GALLIC_ACID", target: "TGT_IL6", relationship: "DOWNREGULATES", evidence_classification: "Peer-Reviewed Literature", description: "Gallic acid attenuates IL-6 inflammatory cytokine production in vitro." },
  { id: "E_CT_13", source: "CMP_ASCORBIC_ACID", target: "TGT_NRF2", relationship: "SUPPORTS_REDOX", evidence_classification: "Curated Database", description: "Ascorbic acid cooperates with Nrf2-regulated glutathione antioxidant cycling." },
  { id: "E_CT_14", source: "CMP_ALOIN", target: "TGT_IL6", relationship: "MODULATES", evidence_classification: "Unverified Connection", description: "Exploratory cell models suggest Aloin influences IL-6 and epidermal repair markers." },
  { id: "E_CT_15", source: "CMP_BACOSIDES", target: "TGT_BDNF", relationship: "UPREGULATES", evidence_classification: "Peer-Reviewed Literature", description: "Bacosides increase hippocampal BDNF expression in rodent cognitive models." },
  { id: "E_CT_16", source: "CMP_BACOSIDES", target: "TGT_ACHE", relationship: "MODULATES", evidence_classification: "Research Hypothesis", description: "Hypothesized cholinergic modulation via mild Acetylcholinesterase regulation." },
  { id: "E_CT_17", source: "CMP_QUERCETIN", target: "TGT_NRF2", relationship: "ACTIVATES", evidence_classification: "Peer-Reviewed Literature", description: "Quercetin promotes Nrf2 nuclear accumulation and antioxidant enzyme transcription." },
  { id: "E_CT_18", source: "CMP_KAEMPFEROL", target: "TGT_EGFR", relationship: "PREDICTED_TARGET", evidence_classification: "Computational Prediction", description: "In silico kinase profiling predicts Kaempferol interaction with EGFR." },
  { id: "E_CT_19", source: "CMP_BERBERINE", target: "TGT_AMPK", relationship: "ACTIVATES", evidence_classification: "Curated Database", description: "Berberine activates AMPK phosphorylation to regulate cellular energy homeostasis." },

  // Biological Target -> Biological Pathway (all 7 pathways connected)
  { id: "E_TP_01", source: "TGT_NFKB", target: "PW_INFLAMMATORY", relationship: "REGULATES", evidence_classification: "Curated Database", description: "NF-kB drives canonical inflammatory cytokine transcription." },
  { id: "E_TP_02", source: "TGT_COX2", target: "PW_INFLAMMATORY", relationship: "PARTICIPATES_IN", evidence_classification: "Curated Database", description: "COX-2 catalyzes prostaglandin synthesis in inflammatory signalling." },
  { id: "E_TP_03", source: "TGT_TNFA", target: "PW_IMMUNE", relationship: "ACTIVATES", evidence_classification: "Curated Database", description: "TNF-alpha orchestrates innate immune response and macrophage activation." },
  { id: "E_TP_04", source: "TGT_TNFA", target: "PW_APOPTOSIS", relationship: "TRIGGERS", evidence_classification: "Curated Database", description: "TNF receptor signaling can initiate caspase-mediated apoptosis." },
  { id: "E_TP_05", source: "TGT_IL6", target: "PW_IMMUNE", relationship: "SIGNALS_IN", evidence_classification: "Curated Database", description: "IL-6 coordinates acute-phase immune response cascades." },
  { id: "E_TP_06", source: "TGT_NRF2", target: "PW_OXIDATIVE", relationship: "CONTROLS", evidence_classification: "Curated Database", description: "Nrf2 is the master transcriptional regulator of the oxidative stress response." },
  { id: "E_TP_07", source: "TGT_AMPK", target: "PW_METABOLIC", relationship: "GOVERNS", evidence_classification: "Curated Database", description: "AMPK regulates glucose uptake and lipid oxidation in metabolic regulation." },
  { id: "E_TP_08", source: "TGT_PPARG", target: "PW_METABOLIC", relationship: "REGULATES", evidence_classification: "Curated Database", description: "PPAR-gamma coordinates adipocyte differentiation and metabolic regulation." },
  { id: "E_TP_09", source: "TGT_EGFR", target: "PW_CELL_SIGNALLING", relationship: "INITIATES", evidence_classification: "Curated Database", description: "EGFR dimerization initiates proliferative cell signalling cascades." },
  { id: "E_TP_10", source: "TGT_EGFR", target: "PW_APOPTOSIS", relationship: "INFLUENCES", evidence_classification: "Computational Prediction", description: "Dysregulated EGFR signaling cross-talks with survival and apoptosis checkpoints." },
  { id: "E_TP_11", source: "TGT_BDNF", target: "PW_NEUROPROTECTION", relationship: "MEDIATES", evidence_classification: "Curated Database", description: "BDNF supports synaptic plasticity and neuronal survival pathways." },
  { id: "E_TP_12", source: "TGT_ACHE", target: "PW_NEUROPROTECTION", relationship: "MODULATES", evidence_classification: "Curated Database", description: "Acetylcholinesterase governs synaptic acetylcholine clearance." },

  // Biological Pathway -> Research Area (all 7 research areas connected)
  { id: "E_PD_01", source: "PW_INFLAMMATORY", target: "DIS_INFLAMMATION", relationship: "IMPLICATED_IN", evidence_classification: "Peer-Reviewed Literature", description: "Chronic inflammatory signalling underpins preclinical inflammation models." },
  { id: "E_PD_02", source: "PW_OXIDATIVE", target: "DIS_OXIDATIVE", relationship: "PROTECTS_AGAINST", evidence_classification: "Peer-Reviewed Literature", description: "Nrf2 antioxidant activation mitigates cellular oxidative stress." },
  { id: "E_PD_03", source: "PW_METABOLIC", target: "DIS_METABOLIC", relationship: "SUPPORTS", evidence_classification: "Curated Database", description: "Balanced AMPK/PPAR-gamma signaling informs metabolic health research." },
  { id: "E_PD_04", source: "PW_NEUROPROTECTION", target: "DIS_NEURO", relationship: "INVESTIGATED_IN", evidence_classification: "Research Hypothesis", description: "Neurotrophic & cholinergic pathways are studied in neurodegeneration models." },
  { id: "E_PD_05", source: "PW_CELL_SIGNALLING", target: "DIS_SKIN", relationship: "MODULATES", evidence_classification: "Unverified Connection", description: "Epithelial cell signalling is linked exploratorily to skin repair research." },
  { id: "E_PD_06", source: "PW_IMMUNE", target: "DIS_IMMUNE", relationship: "GOVERNS", evidence_classification: "Curated Database", description: "Cytokine balance pathways govern preclinical immune function models." },
  { id: "E_PD_07", source: "PW_APOPTOSIS", target: "DIS_CANCER", relationship: "EXPLORED_IN", evidence_classification: "Research Hypothesis", description: "Apoptosis and growth-factor checkpoints are studied in exploratory cancer research." },

  // Research Area -> Evidence Record (all 6 evidence categories connected)
  { id: "E_DE_01", source: "DIS_INFLAMMATION", target: "EVD_LIT_CURCUMIN", relationship: "SUPPORTED_BY", evidence_classification: "Peer-Reviewed Literature", description: "In vitro curcuminoid and gingerol studies inform inflammatory pathway hypotheses." },
  { id: "E_DE_02", source: "DIS_OXIDATIVE", target: "EVD_TRAD_CORPUS", relationship: "CROSS_REFERENCED_WITH", evidence_classification: "Traditional Knowledge", description: "Rasayana antioxidant traditions cross-referenced with classical texts." },
  { id: "E_DE_03", source: "DIS_METABOLIC", target: "EVD_COMP_DOCKING", relationship: "ANNOTATED_BY", evidence_classification: "Computational Prediction", description: "PPAR-gamma and metabolic target hypotheses include computational screening." },
  { id: "E_DE_04", source: "DIS_NEURO", target: "EVD_HYP_NEURO", relationship: "FRAMED_AS", evidence_classification: "Research Hypothesis", description: "Ashwagandha & Brahmi neuroprotection pathways remain preclinical hypotheses." },
  { id: "E_DE_05", source: "DIS_NEURO", target: "EVD_DB_WITHANIA", relationship: "INDEXED_IN", evidence_classification: "Curated Database", description: "Withanolide target profiles indexed in curated pharmacology databases." },
  { id: "E_DE_06", source: "DIS_SKIN", target: "EVD_UNVERIFIED_SKIN", relationship: "FLAGGED_AS", evidence_classification: "Unverified Connection", description: "Topical Aloe and Neem epidermal mechanisms need controlled verification." },
  { id: "E_DE_07", source: "DIS_IMMUNE", target: "EVD_TRAD_CORPUS", relationship: "CONTEXTUALIZED_BY", evidence_classification: "Traditional Knowledge", description: "Tulsi and Giloy immune traditions documented in classical Ayurveda." },
  { id: "E_DE_08", source: "DIS_CANCER", target: "EVD_COMP_DOCKING", relationship: "EXPLORED_VIA", evidence_classification: "Computational Prediction", description: "EGFR/apoptosis associations are exploratory in silico and in vitro leads only." },
];

export const ETHNOGRAPH_SAMPLE_DATA: EthnoGraphDataset = {
  badge: "ILLUSTRATIVE DEMONSTRATION DATA – NOT CLINICALLY VALIDATED",
  nodes: ETHNOGRAPH_NODES,
  edges: ETHNOGRAPH_EDGES,
};
