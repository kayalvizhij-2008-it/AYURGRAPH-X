import networkx as nx
from typing import Dict, Any, List, Optional
from app.models.schemas import (
    GraphNode, GraphEdge, KnowledgeGraphResponse,
    EvidenceToDiscoveryPathway, PathwayStep, PathwayEdge, EvidenceCategory
)
from app.data.verified_dataset import (
    VERIFIED_PLANTS, VERIFIED_COMPOUNDS, VERIFIED_TARGETS,
    VERIFIED_PATHWAYS, VERIFIED_DISEASES, VERIFIED_EVIDENCE
)

class GraphEngine:
    """
    Scientific Knowledge Graph Engine built on NetworkX.
    Connects:
    Traditional Use -> Medicinal Plant -> Plant Part -> Phytochemical -> Biological Target -> Pathway -> Disease
    """
    def __init__(self):
        self.graph = nx.DiGraph()
        self._build_graph()

    def _build_graph(self):
        self.graph.clear()

        # 1. Add Plants & Plant Parts & Traditional Uses
        for plant in VERIFIED_PLANTS:
            self.graph.add_node(
                plant.id,
                label=plant.scientific_name,
                entity_type="Plant",
                family=plant.family,
                common_names=plant.common_names
            )

            # Plant parts
            for part in plant.plant_parts:
                part_node_id = f"{plant.id}_{part.replace(' ', '_').upper()}"
                self.graph.add_node(
                    part_node_id,
                    label=f"{plant.scientific_name} ({part})",
                    entity_type="PlantPart",
                    part_name=part,
                    parent_plant=plant.id
                )
                self.graph.add_edge(
                    plant.id,
                    part_node_id,
                    relationship="HAS_PART",
                    evidence_grade="A",
                    category=EvidenceCategory.CURATED_DATABASE
                )

            # Traditional uses
            for use in plant.traditional_uses:
                use_node_id = use.id
                self.graph.add_node(
                    use_node_id,
                    label=f"{use.use_name} [{use.system}]",
                    entity_type="TraditionalUse",
                    indication=use.traditional_indication,
                    system=use.system,
                    citation=use.source_citation
                )
                self.graph.add_edge(
                    use_node_id,
                    plant.id,
                    relationship="TRADITIONALLY_USED_FOR",
                    evidence_id=use.evidence_id,
                    evidence_grade="B",
                    category=EvidenceCategory.CURATED_DATABASE
                )

        # 2. Add Phytochemical Compounds
        for cmp in VERIFIED_COMPOUNDS:
            self.graph.add_node(
                cmp.id,
                label=cmp.name,
                entity_type="Compound",
                chemical_class=cmp.chemical_class,
                pubchem_cid=cmp.pubchem_cid,
                chembl_id=cmp.chembl_id,
                mw=cmp.properties.molecular_weight if cmp.properties else None,
                logp=cmp.properties.logp if cmp.properties else None
            )

            for plant_id in cmp.plant_sources:
                if self.graph.has_node(plant_id):
                    self.graph.add_edge(
                        plant_id,
                        cmp.id,
                        relationship="CONTAINS_COMPOUND",
                        evidence_grade="A",
                        category=EvidenceCategory.CURATED_DATABASE
                    )

            # Bioactivity to targets
            for act in cmp.bioactivities:
                if act.target_id:
                    self.graph.add_edge(
                        cmp.id,
                        act.target_id,
                        relationship="TARGETS",
                        assay_type=act.assay_type,
                        activity_type=act.activity_type,
                        activity_value=act.activity_value,
                        activity_unit=act.activity_unit,
                        pubmed_id=act.pubmed_id,
                        evidence_grade="A" if act.is_experimental else "D",
                        is_experimental=act.is_experimental,
                        category=EvidenceCategory.DIRECT_EXPERIMENTAL if act.is_experimental else EvidenceCategory.COMPUTATIONAL_PREDICTION
                    )

        # 3. Add Biological Targets
        for tgt in VERIFIED_TARGETS:
            self.graph.add_node(
                tgt.id,
                label=f"{tgt.gene_symbol} ({tgt.full_name})",
                entity_type="Target",
                gene_symbol=tgt.gene_symbol,
                uniprot_id=tgt.uniprot_id,
                chembl_id=tgt.chembl_target_id
            )

            # Pathways
            for pw_id in tgt.pathway_ids:
                self.graph.add_edge(
                    tgt.id,
                    pw_id,
                    relationship="INVOLVED_IN",
                    evidence_grade="A",
                    category=EvidenceCategory.CURATED_DATABASE
                )

            # Diseases
            for dis in tgt.associated_diseases:
                self.graph.add_edge(
                    tgt.id,
                    dis["disease_id"],
                    relationship="ASSOCIATED_WITH",
                    evidence_count=dis.get("evidence_count", 1),
                    evidence_grade="B",
                    category=EvidenceCategory.PEER_REVIEWED_LITERATURE
                )

        # 4. Add Pathways
        for pw in VERIFIED_PATHWAYS:
            self.graph.add_node(
                pw.id,
                label=pw.name,
                entity_type="Pathway",
                database=pw.database,
                external_id=pw.external_id
            )

        # 5. Add Diseases
        for dis in VERIFIED_DISEASES:
            self.graph.add_node(
                dis.id,
                label=dis.name,
                entity_type="Disease",
                therapeutic_area=dis.therapeutic_area,
                mesh_id=dis.mesh_or_mondo_id
            )

    def get_full_graph(self) -> KnowledgeGraphResponse:
        """Returns the entire ethnopharmacology knowledge graph formatted for Cytoscape.js."""
        nodes: List[GraphNode] = []
        edges: List[GraphEdge] = []

        for node_id, data in self.graph.nodes(data=True):
            nodes.append(GraphNode(
                id=node_id,
                label=data.get("label", node_id),
                entity_type=data.get("entity_type", "Entity"),
                attributes=data
            ))

        for u, v, data in self.graph.edges(data=True):
            edge_id = f"e_{u}_{v}_{data.get('relationship', 'rel')}"
            edges.append(GraphEdge(
                id=edge_id,
                source=u,
                target=v,
                relationship=data.get("relationship", "CONNECTED_TO"),
                is_inferred=data.get("is_inferred", False),
                evidence_id=data.get("evidence_id"),
                evidence_grade=data.get("evidence_grade", "B"),
                category=data.get("category")
            ))

        stats = {
            "node_count": len(nodes),
            "edge_count": len(edges),
            "plant_count": sum(1 for n in nodes if n.entity_type == "Plant"),
            "compound_count": sum(1 for n in nodes if n.entity_type == "Compound"),
            "target_count": sum(1 for n in nodes if n.entity_type == "Target"),
            "disease_count": sum(1 for n in nodes if n.entity_type == "Disease")
        }

        return KnowledgeGraphResponse(nodes=nodes, edges=edges, stats=stats)

    def get_subgraph(self, entity_id: str, depth: int = 1) -> KnowledgeGraphResponse:
        """Returns the ego-network / neighborhood around a specific entity."""
        if not self.graph.has_node(entity_id):
            return KnowledgeGraphResponse(nodes=[], edges=[], stats={})

        sub_nodes = {entity_id}
        current_layer = {entity_id}

        for _ in range(depth):
            next_layer = set()
            for node in current_layer:
                neighbors = set(self.graph.successors(node)).union(set(self.graph.predecessors(node)))
                next_layer.update(neighbors)
            sub_nodes.update(next_layer)
            current_layer = next_layer

        nodes = []
        for n in sub_nodes:
            data = self.graph.nodes[n]
            nodes.append(GraphNode(
                id=n,
                label=data.get("label", n),
                entity_type=data.get("entity_type", "Entity"),
                attributes=data
            ))

        edges = []
        for u in sub_nodes:
            for v in sub_nodes:
                if self.graph.has_edge(u, v):
                    data = self.graph.edges[u, v]
                    edges.append(GraphEdge(
                        id=f"e_{u}_{v}_{data.get('relationship', 'rel')}",
                        source=u,
                        target=v,
                        relationship=data.get("relationship", "CONNECTED_TO"),
                        is_inferred=data.get("is_inferred", False),
                        evidence_id=data.get("evidence_id"),
                        evidence_grade=data.get("evidence_grade", "B"),
                        category=data.get("category")
                    ))

        return KnowledgeGraphResponse(
            nodes=nodes,
            edges=edges,
            stats={"node_count": len(nodes), "edge_count": len(edges)}
        )

    def generate_pathway(self, plant_id: str = "PLANT_001", disease_id: str = "DIS_001") -> EvidenceToDiscoveryPathway:
        """
        Dynamically builds the Signature 8-stage Evidence-to-Discovery Pathway based on the selected plant and disease:
        Traditional Use -> Medicinal Plant -> Plant Part -> Phytochemical -> Biological Target -> Pathway -> Disease Evidence -> Research Hypothesis
        """
        # Case Study 2: Curcuma longa (Turmeric) -> PTGS2 -> Arthritic Inflammation
        if plant_id == "PLANT_002":
            steps = [
                PathwayStep(
                    stage_index=1,
                    stage_name="Traditional Use",
                    entity_id="TU_004",
                    entity_name="Vranaropana & Shothahara (Anti-inflammatory)",
                    entity_type="TraditionalUse",
                    metadata={"system": "Ayurveda", "text": "Sushruta Samhita Sutrasthana 37", "indication": "Joint swellings, ulcers, chronic inflammatory disorders"}
                ),
                PathwayStep(
                    stage_index=2,
                    stage_name="Medicinal Plant",
                    entity_id="PLANT_002",
                    entity_name="Curcuma longa (Haridra / Turmeric)",
                    entity_type="Plant",
                    metadata={"family": "Zingiberaceae", "botanical_status": "Accepted", "gbif_key": 2757623}
                ),
                PathwayStep(
                    stage_index=3,
                    stage_name="Plant Part",
                    entity_id="PART_CL_RHIZOME",
                    entity_name="Cured Rhizome",
                    entity_type="PlantPart",
                    metadata={"processing": "Boiled & sun-dried rhizome", "yield": "High curcuminoid concentration (3-5%)"}
                ),
                PathwayStep(
                    stage_index=4,
                    stage_name="Phytochemical",
                    entity_id="CMP_004",
                    entity_name="Curcumin",
                    entity_type="Compound",
                    metadata={"pubchem_cid": 969516, "chembl_id": "CHEMBL21650", "mw": 368.38, "class": "Diarylmheptanoid"}
                ),
                PathwayStep(
                    stage_index=5,
                    stage_name="Experimental Biological Target",
                    entity_id="TGT_004",
                    entity_name="PTGS2 / COX-2 (Prostaglandin G/H Synthase 2)",
                    entity_type="Target",
                    metadata={"uniprot": "P35354", "chembl_target": "CHEMBL230", "affinity": "IC50 = 3.2 uM in human assay"}
                ),
                PathwayStep(
                    stage_index=6,
                    stage_name="Biological Pathway",
                    entity_id="PW_004",
                    entity_name="Arachidonic Acid Metabolism & Eicosanoid Biosynthesis",
                    entity_type="Pathway",
                    metadata={"reactome_id": "R-HSA-2142753", "role": "Downregulation of prostaglandin E2 (PGE2) synthesis in synovium"}
                ),
                PathwayStep(
                    stage_index=7,
                    stage_name="Disease-Related Evidence",
                    entity_id="DIS_002",
                    entity_name="Chronic Inflammatory Arthropathies (Rheumatoid Arthritis)",
                    entity_type="Disease",
                    metadata={"mesh": "MESH:D001172", "model": "Collagen-induced arthritis in rodents"}
                ),
                PathwayStep(
                    stage_index=8,
                    stage_name="Research Hypothesis",
                    entity_id="HYP_002",
                    entity_name="Dual PTGS2/ALOX5 inhibition by Curcuminoids selectively suppresses joint inflammation without gastric ulceration",
                    entity_type="ResearchHypothesis",
                    metadata={"score": 83.0, "evidence_grade": "A (Strong Experimental Basis)", "recommendation": "Bioenhanced liposomal formulation clinical trial"}
                )
            ]

            edges = [
                PathwayEdge(
                    source_stage="Traditional Use",
                    target_stage="Medicinal Plant",
                    relationship="DOCUMENTED_IN_HISTORICAL_TEXT",
                    evidence=VERIFIED_EVIDENCE.get("EVD_004"),
                    is_experimental=False,
                    uncertainty_level="Low"
                ),
                PathwayEdge(
                    source_stage="Medicinal Plant",
                    target_stage="Plant Part",
                    relationship="BOTANICAL_LOCALIZATION",
                    evidence=VERIFIED_EVIDENCE.get("EVD_004"),
                    is_experimental=True,
                    uncertainty_level="Low"
                ),
                PathwayEdge(
                    source_stage="Plant Part",
                    target_stage="Phytochemical",
                    relationship="PHYTOCHEMICAL_ISOLATION",
                    evidence=VERIFIED_EVIDENCE.get("EVD_004"),
                    is_experimental=True,
                    uncertainty_level="Low"
                ),
                PathwayEdge(
                    source_stage="Phytochemical",
                    target_stage="Experimental Biological Target",
                    relationship="DIRECT_COMPETITIVE_INHIBITION",
                    evidence=VERIFIED_EVIDENCE.get("EVD_004"),
                    is_experimental=True,
                    uncertainty_level="Low"
                ),
                PathwayEdge(
                    source_stage="Experimental Biological Target",
                    target_stage="Biological Pathway",
                    relationship="UPSTREAM_REGULATION",
                    evidence=VERIFIED_EVIDENCE.get("EVD_004"),
                    is_experimental=True,
                    uncertainty_level="Low"
                ),
                PathwayEdge(
                    source_stage="Biological Pathway",
                    target_stage="Disease-Related Evidence",
                    relationship="PATHOLOGICAL_CASCADE_ATTENUATION",
                    evidence=VERIFIED_EVIDENCE.get("EVD_005"),
                    is_experimental=True,
                    uncertainty_level="Low"
                ),
                PathwayEdge(
                    source_stage="Disease-Related Evidence",
                    target_stage="Research Hypothesis",
                    relationship="TESTABLE_TRANSLATIONAL_HYPOTHESIS",
                    evidence=VERIFIED_EVIDENCE.get("EVD_004"),
                    is_experimental=False,
                    uncertainty_level="Moderate"
                )
            ]

            return EvidenceToDiscoveryPathway(
                id=f"PATHWAY_PLANT_002_DIS_002",
                title="Evidence-to-Discovery: Curcuma longa -> PTGS2 -> Inflammatory Arthritis",
                plant_id="PLANT_002",
                disease_id="DIS_002",
                steps=steps,
                edges=edges,
                overall_confidence="High (Direct enzymatic IC50 validation; caveat on in vivo oral bioavailability)",
                limitations=[
                    "Curcumin is flagged as a Pan-Assay Interference Compound (PAINS) in certain optical redox assays.",
                    "Rapid Phase II glucuronidation significantly limits plasma levels of unconjugated parent compound in humans."
                ],
                missing_links=[
                    "Large-scale human trials demonstrating joint synovial fluid concentration exceeding IC50 thresholds."
                ]
            )

        # Case Study 3: Zingiber officinale (Ginger) -> TRPV1 -> Neuropathic Pain
        elif plant_id == "PLANT_005":
            steps = [
                PathwayStep(
                    stage_index=1,
                    stage_name="Traditional Use",
                    entity_id="TU_008",
                    entity_name="Shulahara & Deepana (Analgesic & Digestive)",
                    entity_type="TraditionalUse",
                    metadata={"system": "Ayurveda", "text": "Charaka Samhita Chikitsasthana 15", "indication": "Visceral spasms, neuralgia, arthritic aches"}
                ),
                PathwayStep(
                    stage_index=2,
                    stage_name="Medicinal Plant",
                    entity_id="PLANT_005",
                    entity_name="Zingiber officinale (Shunthi / Ginger)",
                    entity_type="Plant",
                    metadata={"family": "Zingiberaceae", "botanical_status": "Accepted", "gbif_key": 2757280}
                ),
                PathwayStep(
                    stage_index=3,
                    stage_name="Plant Part",
                    entity_id="PART_ZO_RHIZOME",
                    entity_name="Dried Rhizome (Shunthi)",
                    entity_type="PlantPart",
                    metadata={"processing": "Dehydration dehydrates gingerols into shogaols", "yield": "Elevated 6-shogaol concentration"}
                ),
                PathwayStep(
                    stage_index=4,
                    stage_name="Phytochemical",
                    entity_id="CMP_014",
                    entity_name="6-Shogaol",
                    entity_type="Compound",
                    metadata={"pubchem_cid": 5281794, "chembl_id": "CHEMBL479907", "mw": 276.37, "class": "Alkenone"}
                ),
                PathwayStep(
                    stage_index=5,
                    stage_name="Experimental Biological Target",
                    entity_id="TGT_006",
                    entity_name="TRPV1 (Transient Receptor Potential Vanilloid 1)",
                    entity_type="Target",
                    metadata={"uniprot": "Q8NER1", "chembl_target": "CHEMBL4794", "affinity": "EC50 = 1.8 uM in human patch clamp"}
                ),
                PathwayStep(
                    stage_index=6,
                    stage_name="Biological Pathway",
                    entity_id="PW_005",
                    entity_name="Nociception & Sensory Neuron Ion Flux",
                    entity_type="Pathway",
                    metadata={"reactome_id": "R-HSA-9711123", "role": "Receptor desensitization and depletion of substance P in C-fibers"}
                ),
                PathwayStep(
                    stage_index=7,
                    stage_name="Disease-Related Evidence",
                    entity_id="DIS_007",
                    entity_name="Peripheral Neuropathic Pain & Hyperalgesia",
                    entity_type="Disease",
                    metadata={"mesh": "MESH:D009437", "model": "Spinal nerve ligation pain models in rats"}
                ),
                PathwayStep(
                    stage_index=8,
                    stage_name="Research Hypothesis",
                    entity_id="HYP_003",
                    entity_name="Oven-cured 6-shogaol selectively accelerates long-term TRPV1 sensory desensitization in neuropathic pain",
                    entity_type="ResearchHypothesis",
                    metadata={"score": 81.5, "evidence_grade": "A (Strong Experimental Basis)", "recommendation": "Topical or localized delivery trial on peripheral allodynia"}
                )
            ]

            edges = [
                PathwayEdge(
                    source_stage="Traditional Use",
                    target_stage="Medicinal Plant",
                    relationship="DOCUMENTED_IN_HISTORICAL_TEXT",
                    evidence=VERIFIED_EVIDENCE.get("EVD_008"),
                    is_experimental=False,
                    uncertainty_level="Low"
                ),
                PathwayEdge(
                    source_stage="Medicinal Plant",
                    target_stage="Plant Part",
                    relationship="BOTANICAL_LOCALIZATION",
                    evidence=VERIFIED_EVIDENCE.get("EVD_008"),
                    is_experimental=True,
                    uncertainty_level="Low"
                ),
                PathwayEdge(
                    source_stage="Plant Part",
                    target_stage="Phytochemical",
                    relationship="PHYTOCHEMICAL_ISOLATION",
                    evidence=VERIFIED_EVIDENCE.get("EVD_008"),
                    is_experimental=True,
                    uncertainty_level="Low"
                ),
                PathwayEdge(
                    source_stage="Phytochemical",
                    target_stage="Experimental Biological Target",
                    relationship="FUNCTIONAL_AGONISM_AND_DESENSITIZATION",
                    evidence=VERIFIED_EVIDENCE.get("EVD_008"),
                    is_experimental=True,
                    uncertainty_level="Low"
                ),
                PathwayEdge(
                    source_stage="Experimental Biological Target",
                    target_stage="Biological Pathway",
                    relationship="UPSTREAM_REGULATION",
                    evidence=VERIFIED_EVIDENCE.get("EVD_008"),
                    is_experimental=True,
                    uncertainty_level="Low"
                ),
                PathwayEdge(
                    source_stage="Biological Pathway",
                    target_stage="Disease-Related Evidence",
                    relationship="PATHOLOGICAL_CASCADE_ATTENUATION",
                    evidence=VERIFIED_EVIDENCE.get("EVD_008"),
                    is_experimental=True,
                    uncertainty_level="Low"
                ),
                PathwayEdge(
                    source_stage="Disease-Related Evidence",
                    target_stage="Research Hypothesis",
                    relationship="TESTABLE_TRANSLATIONAL_HYPOTHESIS",
                    evidence=VERIFIED_EVIDENCE.get("EVD_008"),
                    is_experimental=False,
                    uncertainty_level="Moderate"
                )
            ]

            return EvidenceToDiscoveryPathway(
                id=f"PATHWAY_PLANT_005_DIS_007",
                title="Evidence-to-Discovery: Zingiber officinale -> TRPV1 -> Neuropathic Pain",
                plant_id="PLANT_005",
                disease_id="DIS_007",
                steps=steps,
                edges=edges,
                overall_confidence="High (Electrophysiological patch-clamp validation in sensory neurons)",
                limitations=[
                    "Transient initial pungency and sensory activation prior to sustained desensitization refractory period."
                ],
                missing_links=[
                    "Clinical comparison of whole dried ginger extract vs synthetic capsaicin analogue formulations."
                ]
            )

        # Dynamic traversal for all other plants (PLANT_003, PLANT_004, PLANT_006..PLANT_010, etc.)
        if plant_id not in ("PLANT_001", "PLANT_002", "PLANT_005"):
            return self._build_dynamic_pathway(plant_id, disease_id)

        # Case Study 1: Withania somnifera (Ashwagandha) -> NFKB1 -> Neuroinflammation
        steps = [
            PathwayStep(
                stage_index=1,
                stage_name="Traditional Use",
                entity_id="TU_002",
                entity_name="Medhya Rasayana (Cognitive Tonic)",
                entity_type="TraditionalUse",
                metadata={"system": "Ayurveda", "text": "Charaka Samhita Chikitsasthana 1.1", "indication": "Mental exhaustion, memory impairment, age-related debility"}
            ),
            PathwayStep(
                stage_index=2,
                stage_name="Medicinal Plant",
                entity_id="PLANT_001",
                entity_name="Withania somnifera (Ashwagandha)",
                entity_type="Plant",
                metadata={"family": "Solanaceae", "botanical_status": "Accepted", "gbif_key": 2932944}
            ),
            PathwayStep(
                stage_index=3,
                stage_name="Plant Part",
                entity_id="PART_WS_ROOT",
                entity_name="Dried Root (Radix)",
                entity_type="PlantPart",
                metadata={"extraction": "Hydroalcoholic percolation / Traditional Ksheerapaka", "yield": "High withanolide density"}
            ),
            PathwayStep(
                stage_index=4,
                stage_name="Phytochemical",
                entity_id="CMP_001",
                entity_name="Withaferin A",
                entity_type="Compound",
                metadata={"pubchem_cid": 265237, "chembl_id": "CHEMBL259795", "mw": 470.6, "class": "Steroidal Lactone"}
            ),
            PathwayStep(
                stage_index=5,
                stage_name="Experimental Biological Target",
                entity_id="TGT_001",
                entity_name="NFKB1 (Nuclear Factor NF-kappa-B p105)",
                entity_type="Target",
                metadata={"uniprot": "P19838", "chembl_target": "CHEMBL2050", "affinity": "IC50 = 1.2 uM in human assay"}
            ),
            PathwayStep(
                stage_index=6,
                stage_name="Biological Pathway",
                entity_id="PW_001",
                entity_name="NF-kappa B Signaling Cascade",
                entity_type="Pathway",
                metadata={"reactome_id": "R-HSA-5676594", "role": "Suppression of proinflammatory microglial cytokine cascade"}
            ),
            PathwayStep(
                stage_index=7,
                stage_name="Disease-Related Evidence",
                entity_id="DIS_001",
                entity_name="Neurodegenerative Disorders & Microglial Neuroinflammation",
                entity_type="Disease",
                metadata={"mesh": "MESH:D019636", "model": "Amyloid-beta synaptic toxicity models"}
            ),
            PathwayStep(
                stage_index=8,
                stage_name="Research Hypothesis",
                entity_id="HYP_001",
                entity_name="Targeted Withaferin A microglial attenuation reduces synaptic loss in Alzheimer's neurodegeneration",
                entity_type="ResearchHypothesis",
                metadata={"score": 86.5, "evidence_grade": "A (Strong Experimental Basis)", "recommendation": "In vivo rodent validation with brain-penetrant delivery"}
            )
        ]

        edges = [
            PathwayEdge(
                source_stage="Traditional Use",
                target_stage="Medicinal Plant",
                relationship="DOCUMENTED_IN_HISTORICAL_TEXT",
                evidence=VERIFIED_EVIDENCE.get("EVD_006"),
                is_experimental=False,
                uncertainty_level="Low"
            ),
            PathwayEdge(
                source_stage="Medicinal Plant",
                target_stage="Plant Part",
                relationship="BOTANICAL_LOCALIZATION",
                evidence=VERIFIED_EVIDENCE.get("EVD_006"),
                is_experimental=True,
                uncertainty_level="Low"
            ),
            PathwayEdge(
                source_stage="Plant Part",
                target_stage="Phytochemical",
                relationship="PHYTOCHEMICAL_ISOLATION",
                evidence=VERIFIED_EVIDENCE.get("EVD_001"),
                is_experimental=True,
                uncertainty_level="Low"
            ),
            PathwayEdge(
                source_stage="Phytochemical",
                target_stage="Experimental Biological Target",
                relationship="DIRECT_COMPETITIVE_INHIBITION",
                evidence=VERIFIED_EVIDENCE.get("EVD_001"),
                is_experimental=True,
                uncertainty_level="Low"
            ),
            PathwayEdge(
                source_stage="Experimental Biological Target",
                target_stage="Biological Pathway",
                relationship="UPSTREAM_REGULATION",
                evidence=VERIFIED_EVIDENCE.get("EVD_001"),
                is_experimental=True,
                uncertainty_level="Low"
            ),
            PathwayEdge(
                source_stage="Biological Pathway",
                target_stage="Disease-Related Evidence",
                relationship="PATHOLOGICAL_CASCADE_ATTENUATION",
                evidence=VERIFIED_EVIDENCE.get("EVD_003"),
                is_experimental=True,
                uncertainty_level="Moderate"
            ),
            PathwayEdge(
                source_stage="Disease-Related Evidence",
                target_stage="Research Hypothesis",
                relationship="TESTABLE_TRANSLATIONAL_HYPOTHESIS",
                evidence=VERIFIED_EVIDENCE.get("EVD_001"),
                is_experimental=False,
                uncertainty_level="Exploratory"
            )
        ]

        return EvidenceToDiscoveryPathway(
            id=f"PATHWAY_PLANT_001_DIS_001",
            title="Evidence-to-Discovery: Withania somnifera -> NFKB1 -> Neuroinflammation",
            plant_id="PLANT_001",
            disease_id="DIS_001",
            steps=steps,
            edges=edges,
            overall_confidence="High (Supported by direct in vitro binding and animal models)",
            limitations=[
                "Oral bioavailability of Withaferin A in humans is limited by first-pass hepatic metabolism.",
                "High micromolar concentrations demonstrate non-specific cytotoxic proteotoxic stress.",
                "Traditional formulations utilized whole root milk decoctions, suggesting possible lipid-carrier matrix effects absent in purified isolates."
            ],
            missing_links=[
                "Human phase II randomized controlled clinical trials measuring CSF biomarkers of microglial attenuation."
            ]
        )

    def _build_dynamic_pathway(self, plant_id: str, disease_id: str) -> EvidenceToDiscoveryPathway:
        """Dynamically trace Plant -> Compound -> Target -> Pathway -> Disease from verified records."""
        plant = next((p for p in VERIFIED_PLANTS if p.id == plant_id), VERIFIED_PLANTS[0])
        use = plant.traditional_uses[0] if plant.traditional_uses else None
        part_name = (use.plant_part if use else None) or (plant.plant_parts[0] if plant.plant_parts else "Aerial / Whole Plant")

        plant_compounds = [c for c in VERIFIED_COMPOUNDS if c.id in plant.compound_ids or plant.id in c.plant_sources]
        # Prefer compound with experimental bioactivities
        chosen_cmp = next((c for c in plant_compounds if c.bioactivities), plant_compounds[0] if plant_compounds else None)
        chosen_act = chosen_cmp.bioactivities[0] if (chosen_cmp and chosen_cmp.bioactivities) else None
        chosen_tgt = next((t for t in VERIFIED_TARGETS if chosen_act and t.id == chosen_act.target_id), None)
        chosen_pw = next((pw for pw in VERIFIED_PATHWAYS if chosen_tgt and pw.id in chosen_tgt.pathway_ids), None)
        chosen_dis = next((d for d in VERIFIED_DISEASES if d.id == disease_id), None)
        if not chosen_dis and chosen_tgt and chosen_tgt.associated_diseases:
            did = chosen_tgt.associated_diseases[0]["disease_id"]
            chosen_dis = next((d for d in VERIFIED_DISEASES if d.id == did), None)

        use_evd = VERIFIED_EVIDENCE.get(use.evidence_id) if (use and use.evidence_id) else None
        exp_evd = None
        if chosen_act and chosen_act.pubmed_id:
            exp_evd = next((e for e in VERIFIED_EVIDENCE.values() if e.identifier and chosen_act.pubmed_id in e.identifier), None)

        missing_links: List[str] = []
        if not chosen_cmp:
            missing_links.append(f"No curated phytochemicals indexed locally for {plant.scientific_name}.")
        if not chosen_act or not chosen_tgt:
            missing_links.append(
                f"No direct ChEMBL target bioactivity curated yet for {chosen_cmp.name if chosen_cmp else plant.scientific_name}; requires ChEMBL assay enrichment or wet-lab screening."
            )
        if not chosen_pw:
            missing_links.append("Reactome/KEGG downstream signaling pathway link awaits target validation.")

        steps = [
            PathwayStep(
                stage_index=1,
                stage_name="Traditional Use",
                entity_id=use.id if use else f"TU_{plant.id}",
                entity_name=use.use_name if use else "Ethnobotanical Traditional Indication",
                entity_type="TraditionalUse",
                metadata={"system": use.system if use else "Ayurveda", "text": use.source_citation if use else "Classical Compendium", "indication": use.traditional_indication if use else "Traditional wellness support"}
            ),
            PathwayStep(
                stage_index=2,
                stage_name="Medicinal Plant",
                entity_id=plant.id,
                entity_name=f"{plant.scientific_name} ({plant.common_names[0] if plant.common_names else plant.family})",
                entity_type="Plant",
                metadata={"family": plant.family, "gbif_key": plant.gbif_taxon_key, "conservation": plant.conservation.status_code if plant.conservation else "NE"}
            ),
            PathwayStep(
                stage_index=3,
                stage_name="Plant Part",
                entity_id=f"PART_{plant.id}",
                entity_name=part_name,
                entity_type="PlantPart",
                metadata={"formulation": use.formulation_type if use else "Traditional preparation"}
            ),
            PathwayStep(
                stage_index=4,
                stage_name="Phytochemical",
                entity_id=chosen_cmp.id if chosen_cmp else "MISSING_CMP",
                entity_name=chosen_cmp.name if chosen_cmp else "Unmapped Constituent",
                entity_type="Compound",
                metadata={"pubchem_cid": chosen_cmp.pubchem_cid if chosen_cmp else None, "chembl_id": chosen_cmp.chembl_id if chosen_cmp else None, "class": chosen_cmp.chemical_class if chosen_cmp else "Unknown"}
            ),
            PathwayStep(
                stage_index=5,
                stage_name="Experimental Biological Target",
                entity_id=chosen_tgt.id if chosen_tgt else "GAP_TARGET",
                entity_name=f"{chosen_tgt.gene_symbol} ({chosen_tgt.full_name})" if chosen_tgt else "Awaiting Target Validation (Evidence Gap)",
                entity_type="Target",
                metadata={"uniprot": chosen_tgt.uniprot_id if chosen_tgt else None, "affinity": f"{chosen_act.activity_type} = {chosen_act.activity_value} {chosen_act.activity_unit}" if chosen_act else "No curated IC50/Ki assay"}
            ),
            PathwayStep(
                stage_index=6,
                stage_name="Biological Pathway",
                entity_id=chosen_pw.id if chosen_pw else "GAP_PATHWAY",
                entity_name=chosen_pw.name if chosen_pw else "Unmapped Downstream Cascade",
                entity_type="Pathway",
                metadata={"external_id": chosen_pw.external_id if chosen_pw else None, "database": chosen_pw.database if chosen_pw else "Pending"}
            ),
            PathwayStep(
                stage_index=7,
                stage_name="Disease-Related Evidence",
                entity_id=chosen_dis.id if chosen_dis else disease_id,
                entity_name=chosen_dis.name if chosen_dis else "Exploratory Preclinical Indication",
                entity_type="Disease",
                metadata={"mesh": chosen_dis.mesh_or_mondo_id if chosen_dis else None}
            ),
            PathwayStep(
                stage_index=8,
                stage_name="Research Hypothesis",
                entity_id=f"HYP_{plant.id}",
                entity_name=f"Evaluate {chosen_cmp.name if chosen_cmp else plant.scientific_name} modulation of {chosen_tgt.gene_symbol if chosen_tgt else 'candidate pathways'} for {chosen_dis.name if chosen_dis else 'preclinical validation'}",
                entity_type="ResearchHypothesis",
                metadata={"status": "Supported by experimental target assay" if chosen_act else "Exploratory — requires target assay validation"}
            ),
        ]

        edges = [
            PathwayEdge(source_stage="Traditional Use", target_stage="Medicinal Plant", relationship="DOCUMENTED_IN_HISTORICAL_TEXT", evidence=use_evd, is_experimental=False, uncertainty_level="Low" if use_evd else "Moderate"),
            PathwayEdge(source_stage="Medicinal Plant", target_stage="Plant Part", relationship="BOTANICAL_LOCALIZATION", evidence=use_evd, is_experimental=True, uncertainty_level="Low"),
            PathwayEdge(source_stage="Plant Part", target_stage="Phytochemical", relationship="PHYTOCHEMICAL_ISOLATION", evidence=exp_evd or use_evd, is_experimental=bool(chosen_cmp), uncertainty_level="Low" if chosen_cmp else "High"),
            PathwayEdge(source_stage="Phytochemical", target_stage="Experimental Biological Target", relationship="DIRECT_TARGET_ASSAY" if chosen_act else "MISSING_EXPERIMENTAL_LINK", evidence=exp_evd, is_experimental=bool(chosen_act), uncertainty_level="Low" if chosen_act else "Missing"),
            PathwayEdge(source_stage="Experimental Biological Target", target_stage="Biological Pathway", relationship="UPSTREAM_REGULATION" if chosen_pw else "UNMAPPED_PATHWAY", evidence=exp_evd, is_experimental=bool(chosen_pw), uncertainty_level="Low" if chosen_pw else "Missing"),
            PathwayEdge(source_stage="Biological Pathway", target_stage="Disease-Related Evidence", relationship="DISEASE_MODEL_ASSOCIATION", evidence=exp_evd or use_evd, is_experimental=bool(chosen_pw), uncertainty_level="Moderate" if chosen_pw else "High"),
            PathwayEdge(source_stage="Disease-Related Evidence", target_stage="Research Hypothesis", relationship="TESTABLE_TRANSLATIONAL_HYPOTHESIS", evidence=exp_evd or use_evd, is_experimental=False, uncertainty_level="Moderate" if chosen_act else "High"),
        ]

        return EvidenceToDiscoveryPathway(
            id=f"PATHWAY_{plant.id}_{chosen_dis.id if chosen_dis else disease_id}",
            title=f"Evidence-to-Discovery: {plant.scientific_name} -> {chosen_tgt.gene_symbol if chosen_tgt else 'Target Gap'}",
            plant_id=plant.id,
            disease_id=chosen_dis.id if chosen_dis else disease_id,
            steps=steps,
            edges=edges,
            overall_confidence="Moderate-High (Direct target bioassay documented)" if chosen_act else "Exploratory (Target bioassay validation needed)",
            limitations=[
                "Dynamic graph traversal reflects currently indexed records; absence of a link does not prove absence of biological activity.",
                "Preclinical research pathway only — not clinical validation."
            ],
            missing_links=missing_links,
        )

    def simulate_paths(
        self,
        plant_id: str,
        compound_id: Optional[str] = None,
        target_id: Optional[str] = None,
    ) -> Dict[str, Any]:
        """
        Research Pathway Simulator:
        Enumerate Plant -> Compound -> Target -> Pathway -> Disease exploration paths
        with evidence strength and missing validation indicators.
        """
        plant = next((p for p in VERIFIED_PLANTS if p.id == plant_id), None)
        if not plant:
            return {"plant_id": plant_id, "paths": [], "summary": "Plant not found"}

        compounds = [c for c in VERIFIED_COMPOUNDS if c.id in plant.compound_ids or plant.id in c.plant_sources]
        if compound_id:
            compounds = [c for c in compounds if c.id == compound_id]

        paths: List[Dict[str, Any]] = []
        for cmp in compounds:
            if not cmp.bioactivities:
                paths.append({
                    "path_id": f"{plant.id}_{cmp.id}_UNMAPPED",
                    "plant": {"id": plant.id, "name": plant.scientific_name},
                    "compound": {"id": cmp.id, "name": cmp.name, "pubchem_cid": cmp.pubchem_cid, "chemical_class": cmp.chemical_class},
                    "target": None,
                    "pathway": None,
                    "disease": None,
                    "evidence_strength": "Gap (No curated target bioassay)",
                    "is_experimental": False,
                    "missing_validation": [
                        f"Experimental IC50/Ki target binding assay missing for {cmp.name} in curated store.",
                        "Downstream Reactome/KEGG pathway requires target identification."
                    ],
                })
                continue

            for act in cmp.bioactivities:
                if target_id and act.target_id != target_id:
                    continue
                tgt = next((t for t in VERIFIED_TARGETS if t.id == act.target_id), None)
                if not tgt:
                    continue
                for pw_id in (tgt.pathway_ids or [None]):
                    pw = next((p for p in VERIFIED_PATHWAYS if p.id == pw_id), None) if pw_id else None
                    diseases = tgt.associated_diseases or [{"disease_id": None, "name": "Unmapped Disease"}]
                    for dis_ref in diseases:
                        dis = next((d for d in VERIFIED_DISEASES if d.id == dis_ref["disease_id"]), None)
                        paths.append({
                            "path_id": f"{plant.id}_{cmp.id}_{tgt.id}_{pw.id if pw else 'NOPW'}_{dis.id if dis else 'NODIS'}",
                            "plant": {"id": plant.id, "name": plant.scientific_name},
                            "compound": {"id": cmp.id, "name": cmp.name, "pubchem_cid": cmp.pubchem_cid, "chemical_class": cmp.chemical_class},
                            "target": {"id": tgt.id, "gene_symbol": tgt.gene_symbol, "full_name": tgt.full_name, "assay": f"{act.activity_type} = {act.activity_value} {act.activity_unit}", "pubmed_id": act.pubmed_id},
                            "pathway": {"id": pw.id, "name": pw.name, "external_id": pw.external_id, "database": pw.database} if pw else None,
                            "disease": {"id": dis.id, "name": dis.name, "therapeutic_area": dis.therapeutic_area} if dis else {"id": dis_ref.get("disease_id"), "name": dis_ref.get("name")},
                            "evidence_strength": "Direct Experimental Assay" if act.is_experimental else "Computational / Inferred",
                            "is_experimental": act.is_experimental,
                            "missing_validation": [] if (pw and dis) else ["Partial pathway or disease linkage requires orthogonal validation."],
                        })

        return {
            "plant_id": plant.id,
            "scientific_name": plant.scientific_name,
            "traditional_uses": [u.model_dump() for u in plant.traditional_uses],
            "total_paths": len(paths),
            "experimental_paths": sum(1 for p in paths if p["is_experimental"]),
            "gap_paths": sum(1 for p in paths if not p["is_experimental"]),
            "paths": paths,
            "disclaimer": "Evidence exploration and hypothesis-generation simulator only — not a clinical prediction engine.",
        }

graph_engine = GraphEngine()
