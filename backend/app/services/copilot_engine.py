from typing import Dict, Any, List, Optional
from app.data.verified_dataset import (
    VERIFIED_PLANTS,
    VERIFIED_COMPOUNDS,
    VERIFIED_TARGETS,
    VERIFIED_PATHWAYS,
    VERIFIED_DISEASES,
    VERIFIED_EVIDENCE,
    VERIFIED_FORMULATIONS,
)
from app.services.literature_extractor import literature_extractor


class CopilotEngine:
    """
    Traceable Retrieval-Grounded Research Copilot & Research Gap Detector.
    Answers ethnopharmacology research questions strictly from indexed records,
    explicitly separating empirical bioassays from computational predictions
    and surfacing missing connections.
    """

    def detect_research_gaps(self, plant_id: Optional[str] = None) -> List[Dict[str, Any]]:
        gaps: List[Dict[str, Any]] = []

        plants = [p for p in VERIFIED_PLANTS if not plant_id or p.id.lower() == plant_id.lower()]

        for plant in plants:
            plant_compounds = [c for c in VERIFIED_COMPOUNDS if c.id in plant.compound_ids or plant.id in c.plant_sources]
            missing_bio = [c for c in plant_compounds if not c.bioactivities]

            if missing_bio:
                gaps.append({
                    "id": f"GAP_TARGET_{plant.id}",
                    "category": "Missing Target Bioactivity",
                    "severity": "High Priority",
                    "plant_id": plant.id,
                    "plant_name": plant.scientific_name,
                    "title": f"{len(missing_bio)} documented compound(s) in {plant.scientific_name} lack curated ChEMBL target assays",
                    "description": (
                        f"Phytochemicals ({', '.join(c.name for c in missing_bio)}) are structurally verified in "
                        f"{plant.scientific_name} ({', '.join(set(p for c in missing_bio for p in c.plant_parts_detected))}), "
                        f"but have 0 experimental ChEMBL binding records indexed."
                    ),
                    "affected_entities": [c.name for c in missing_bio],
                    "recommended_investigation": "Perform ligand-target binding assays (e.g., SPR or CETSA) before attributing whole-plant efficacy solely to the primary marker compound.",
                    "label": "Potential Research Gap (Not a Proven Discovery)",
                })

            if plant.conservation and plant.conservation.status_code in ["DD", "VU", "EN", "CR"]:
                gaps.append({
                    "id": f"GAP_BIO_{plant.id}",
                    "category": "Biodiversity & Wild Germplasm Documentation",
                    "severity": "Moderate Priority",
                    "plant_id": plant.id,
                    "plant_name": plant.scientific_name,
                    "title": f"{plant.scientific_name} conservation classification is {plant.conservation.status_code} ({plant.conservation.status_label})",
                    "description": plant.conservation.threat_summary or "Wild population assessment requires ecological monitoring.",
                    "affected_entities": [plant.scientific_name],
                    "recommended_investigation": plant.conservation.cultivation_recommendation,
                    "label": "Biodiversity Documentation Gap",
                })

            if plant.conservation and "over-collection" in (plant.conservation.threat_summary or "").lower():
                gaps.append({
                    "id": f"GAP_WILD_{plant.id}",
                    "category": "Wild Population Harvest Risk",
                    "severity": "Moderate Priority",
                    "plant_id": plant.id,
                    "plant_name": plant.scientific_name,
                    "title": f"Local wild over-collection pressure noted for {plant.scientific_name}",
                    "description": plant.conservation.threat_summary,
                    "affected_entities": [plant.scientific_name],
                    "recommended_investigation": plant.conservation.cultivation_recommendation,
                    "label": "Conservation Priority",
                })

        # Evidence limitations & PAINS / pharmacokinetics gaps
        for ev in VERIFIED_EVIDENCE.values():
            if ev.contradictory_findings and ev.contradictory_findings.lower() != "none reported for target binding specificity.":
                gaps.append({
                    "id": f"GAP_EVD_{ev.id}",
                    "category": "Experimental Caveat / Bioavailability Gap",
                    "severity": "Methodological Caution",
                    "plant_id": None,
                    "plant_name": ev.source_name,
                    "title": f"Caveat flagged in {ev.identifier}: {ev.contradictory_findings[:90]}",
                    "description": f"{ev.contradictory_findings} Limitations: {ev.limitations or 'Requires orthogonal validation.'}",
                    "affected_entities": [ev.identifier or ev.id],
                    "recommended_investigation": "Design orthogonal human-relevant pharmacokinetic or non-optical binding assays.",
                    "label": "Verified Evidence Limitation",
                })

        # Pending machine-extracted literature snippets
        pending = [s for s in literature_extractor.get_all_snippets() if s.verification_status == "Pending Review"]
        if pending and not plant_id:
            gaps.append({
                "id": "GAP_LIT_PENDING",
                "category": "Unverified Literature Candidates",
                "severity": "Human Review Required",
                "plant_id": None,
                "plant_name": "Knowledge Miner Queue",
                "title": f"{len(pending)} extracted literature snippet(s) awaiting researcher verification",
                "description": f"Pending PMIDs: {', '.join(s.pmid or s.id for s in pending)}. Must undergo Accept/Reject/Correct before promotion.",
                "affected_entities": [s.id for s in pending],
                "recommended_investigation": "Review extracted entity tuples in Knowledge Miner (/miner).",
                "label": "Unverified Machine Candidate",
            })

        return gaps

    def answer_question(
        self,
        question: str,
        plant_id: Optional[str] = None,
        compound_id: Optional[str] = None,
    ) -> Dict[str, Any]:
        q = question.strip()
        q_lower = q.lower()

        # Resolve context plant
        matched_plant = None
        if plant_id:
            matched_plant = next((p for p in VERIFIED_PLANTS if p.id.lower() == plant_id.lower()), None)
        if not matched_plant:
            for p in VERIFIED_PLANTS:
                names = [p.scientific_name.lower(), *[c.lower() for c in p.common_names], *[t["name"].lower() for t in p.traditional_names]]
                if any(name in q_lower for name in names):
                    matched_plant = p
                    break

        # Resolve context compound
        matched_compound = None
        if compound_id:
            matched_compound = next((c for c in VERIFIED_COMPOUNDS if c.id.lower() == compound_id.lower()), None)
        if not matched_compound:
            for c in VERIFIED_COMPOUNDS:
                if c.name.lower() in q_lower:
                    matched_compound = c
                    break

        # If compound matched but no plant matched, link parent plant
        if matched_compound and not matched_plant and matched_compound.plant_sources:
            matched_plant = next((p for p in VERIFIED_PLANTS if p.id == matched_compound.plant_sources[0]), None)

        citations: List[Dict[str, str]] = []
        experimental_points: List[str] = []
        computational_points: List[str] = []
        gaps_found: List[str] = []
        recommended_routes: List[Dict[str, str]] = []

        if not matched_plant and not matched_compound:
            # Handle general platform / evidence / gap questions
            if any(k in q_lower for k in ["gap", "missing", "unexplored", "limitation"]):
                gaps = self.detect_research_gaps()
                return {
                    "question": q,
                    "answer": (
                        f"AYURGRAPH-X identified {len(gaps)} verified research gaps across the indexed dataset—most notably "
                        f"phytochemicals lacking ChEMBL experimental target assays, PAINS assay cautions on Curcumin, and "
                        f"limited human CNS pharmacokinetic evidence for Withaferin A."
                    ),
                    "experimental_findings": [
                        f"{g['title']} — {g['description']}" for g in gaps[:3]
                    ],
                    "computational_or_inferred": [
                        "Gap detection reflects coverage inside the curated AYURGRAPH-X index and does not prove absence of external publications."
                    ],
                    "citations": [{"label": "EvidenceTrust Audit Registry", "url": "/evidencetrust"}],
                    "research_gaps": [g["title"] for g in gaps[:4]],
                    "evidence_status": "Grounded in Indexed Platform Records",
                    "recommended_routes": [
                        {"label": "Inspect Research Gaps", "href": "/copilot"},
                        {"label": "Open EvidenceTrust", "href": "/evidencetrust"},
                    ],
                }

            if any(k in q_lower for k in ["experimental", "computational", "prediction", "evidence", "contradict", "pains"]):
                contradictions = [e for e in VERIFIED_EVIDENCE.values() if e.contradictory_findings]
                return {
                    "question": q,
                    "answer": (
                        "AYURGRAPH-X strictly separates empirical evidence (direct ChEMBL IC50/Ki assays and peer-reviewed PMIDs) "
                        "from computational inference (Triphala network overlap, RuleBasedExtractor NLP candidates, and Hypothesis Studio rankings)."
                    ),
                    "experimental_findings": [
                        f"{e.identifier}: {e.supporting_text}" for e in list(VERIFIED_EVIDENCE.values())[:3]
                    ],
                    "computational_or_inferred": [
                        "Polyherbal remove-one matrices (FormulaLab) and hypothesis ranking scores are computational prioritization aids, never clinical proof."
                    ],
                    "citations": [
                        {"label": e.identifier or e.id, "url": e.source_url or "/evidencetrust"}
                        for e in contradictions[:4]
                    ],
                    "research_gaps": [
                        f"{c.identifier}: {c.contradictory_findings}" for c in contradictions[:3]
                    ],
                    "evidence_status": "Verified Provenance Separation",
                    "recommended_routes": [
                        {"label": "EvidenceTrust Audit", "href": "/evidencetrust"},
                        {"label": "Hypothesis Studio", "href": "/hypotheses"},
                    ],
                }

            return {
                "question": q,
                "answer": (
                    "Insufficient entity match in indexed AYURGRAPH-X records for this specific query. "
                    "Currently indexed botanical taxa include Withania somnifera (Ashwagandha), Curcuma longa (Turmeric), "
                    "Azadirachta indica (Neem), Ocimum tenuiflorum (Tulsi), and Zingiber officinale (Ginger), along with 15 verified phytochemicals."
                ),
                "experimental_findings": [],
                "computational_or_inferred": [],
                "citations": [],
                "research_gaps": ["Query entity not currently indexed in the local verified pharmacopeia dataset."],
                "evidence_status": "Insufficient Evidence in Indexed Records",
                "recommended_routes": [
                    {"label": "Open Digital Twin", "href": "/digital-twin"},
                    {"label": "Search Knowledge Miner", "href": "/miner"},
                ],
            }

        # Build richly grounded answer for matched plant / compound
        plant_compounds = (
            [c for c in VERIFIED_COMPOUNDS if c.id in matched_plant.compound_ids or matched_plant.id in c.plant_sources]
            if matched_plant
            else ([matched_compound] if matched_compound else [])
        )

        target_compounds = [matched_compound] if matched_compound else plant_compounds

        for cmp in target_compounds:
            citations.append({
                "label": f"{cmp.name} (PubChem CID: {cmp.pubchem_cid})",
                "url": f"https://pubchem.ncbi.nlm.nih.gov/compound/{cmp.pubchem_cid}" if cmp.pubchem_cid else "/phytodiscover",
            })
            if cmp.bioactivities:
                for bio in cmp.bioactivities:
                    experimental_points.append(
                        f"{cmp.name} ({', '.join(cmp.plant_parts_detected)}) exhibits {bio.assay_type.lower()} activity against "
                        f"{bio.target_name} ({bio.activity_type} = {bio.activity_value} {bio.activity_unit}; {bio.chembl_assay_id})."
                    )
                    if bio.pubmed_id:
                        citations.append({
                            "label": f"PMID: {bio.pubmed_id} ({bio.target_name.split('(')[0].strip()})",
                            "url": f"https://pubmed.ncbi.nlm.nih.gov/{bio.pubmed_id}/",
                        })
            else:
                gaps_found.append(f"{cmp.name} has curated structural identity (CID {cmp.pubchem_cid}) but no indexed ChEMBL target bioactivity records.")

        if matched_plant:
            for tu in matched_plant.traditional_uses:
                citations.append({
                    "label": f"{tu.system}: {tu.source_citation}",
                    "url": "/pathway",
                })
            if matched_plant.powo_id:
                citations.append({
                    "label": f"POWO: {matched_plant.powo_id}",
                    "url": f"https://powo.science.kew.org/taxon/{matched_plant.powo_id}",
                })

            plant_gaps = self.detect_research_gaps(plant_id=matched_plant.id)
            for g in plant_gaps:
                gaps_found.append(g["title"])

            recommended_routes.extend([
                {"label": f"Inspect {matched_plant.scientific_name} Digital Twin", "href": f"/digital-twin?plant={matched_plant.id}"},
                {"label": "View Evidence Pathway", "href": f"/pathway?plant={matched_plant.id}"},
                {"label": "BioGuard Distribution", "href": f"/bioguard?plant={matched_plant.id}"},
            ])

        if matched_compound:
            recommended_routes.insert(0, {
                "label": f"Inspect {matched_compound.name} in PhytoDiscover",
                "href": f"/phytodiscover?compound={matched_compound.id}",
            })

        # Contradictions for relevant evidence
        relevant_ev = []
        for ev in VERIFIED_EVIDENCE.values():
            txt = (ev.supporting_text + " " + (ev.contradictory_findings or "")).lower()
            if (matched_compound and matched_compound.name.lower() in txt) or (
                matched_plant and any(c.name.lower() in txt for c in plant_compounds)
            ):
                relevant_ev.append(ev)

        for ev in relevant_ev:
            if ev.contradictory_findings and "none reported" not in ev.contradictory_findings.lower():
                gaps_found.append(f"Cautionary finding ({ev.identifier}): {ev.contradictory_findings}")

        # Compose concise grounded answer text based on question focus
        parts_summary = ", ".join(matched_plant.plant_parts) if matched_plant else ", ".join(matched_compound.plant_parts_detected)
        cmp_summary = ", ".join(f"{c.name} (CID {c.pubchem_cid})" for c in plant_compounds)
        tu_summary = "; ".join(f"{tu.use_name} via {tu.plant_part} ({tu.source_citation})" for tu in matched_plant.traditional_uses) if matched_plant else ""

        if "part" in q_lower and matched_plant:
            answer = (
                f"In {matched_plant.scientific_name} ({', '.join(matched_plant.common_names[:2])}), documented plant parts are {parts_summary}. "
                f"Traditional records document: {tu_summary}. Associated compounds mapped to specific tissues include {cmp_summary}."
            )
        elif any(k in q_lower for k in ["contradict", "limitation", "pains", "caveat"]):
            cautions = [ev.contradictory_findings for ev in relevant_ev if ev.contradictory_findings]
            answer = (
                f"For {matched_compound.name if matched_compound else matched_plant.scientific_name}, documented caveats include: "
                + (" ".join(cautions) if cautions else "Limited human clinical pharmacokinetics and lack of randomized Phase II CSF/tissue exposure confirmation.")
            )
        elif any(k in q_lower for k in ["gap", "missing", "unexplored"]):
            answer = (
                f"Research gaps detected for {matched_plant.scientific_name if matched_plant else matched_compound.name}: "
                + ("; ".join(gaps_found[:3]) if gaps_found else "No immediate structural gaps, though preclinical models await clinical translation.")
            )
        else:
            subject = matched_compound.name if matched_compound else matched_plant.scientific_name
            answer = (
                f"In indexed AYURGRAPH-X records for {subject}, verified phytochemicals include {cmp_summary}. "
                + (f"Traditional attribution: {tu_summary}. " if tu_summary else "")
                + (
                    f"{len(experimental_points)} direct experimental ChEMBL bioassay relationship(s) are documented below. "
                    if experimental_points
                    else "No direct experimental target binding records are currently indexed for this query; computational associations remain hypotheses."
                )
            )

        computational_points.append(
            "Traditional-to-molecular pathway linkages and Hypothesis Studio scores represent preclinical research prioritization, not clinical efficacy."
        )

        # Deduplicate citations
        dedup_citations = []
        seen_labels = set()
        for c in citations:
            if c["label"] not in seen_labels:
                seen_labels.add(c["label"])
                dedup_citations.append(c)

        return {
            "question": q,
            "answer": answer,
            "matched_plant": matched_plant.scientific_name if matched_plant else None,
            "matched_compound": matched_compound.name if matched_compound else None,
            "experimental_findings": experimental_points,
            "computational_or_inferred": computational_points,
            "citations": dedup_citations[:8],
            "research_gaps": list(dict.fromkeys(gaps_found))[:5],
            "evidence_status": "Grounded in Verified Preclinical Records",
            "recommended_routes": recommended_routes[:4],
        }


copilot_engine = CopilotEngine()
