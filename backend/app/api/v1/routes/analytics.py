from fastapi import APIRouter
from typing import Dict, Any, List
import httpx
from datetime import datetime, timezone
from app.core.config import settings
from app.data.verified_dataset import (
    VERIFIED_PLANTS,
    VERIFIED_COMPOUNDS,
    VERIFIED_TARGETS,
    VERIFIED_PATHWAYS,
    VERIFIED_DISEASES,
    VERIFIED_EVIDENCE,
    VERIFIED_FORMULATIONS,
    VERIFIED_LITERATURE_SNIPPETS,
)
from app.services.ranking_engine import ranking_engine
from app.services.literature_extractor import literature_extractor
from app.db.database import db_store

router = APIRouter(prefix="/analytics", tags=["Dashboard Analytics, Evidence Gaps & Contradictions"])


@router.get("/overview")
def get_dashboard_overview() -> Dict[str, Any]:
    """
    Calculate real-time dashboard analytics directly from indexed AYURGRAPH-X records.
    Every metric is derived from verified dataset records and SQLite workspace persistence.
    """
    hypotheses = ranking_engine.generate_hypotheses()
    snippets = literature_extractor.get_all_snippets()
    workspace_items = db_store.list_workspace_items()
    voice_history = db_store.list_voice_history(limit=5)
    custom_forms = db_store.load_custom_formulations()

    # Evidence category breakdown
    evidence_dist: Dict[str, int] = {}
    for ev in VERIFIED_EVIDENCE.values():
        cat = ev.category.value
        evidence_dist[cat] = evidence_dist.get(cat, 0) + 1

    # Conservation status distribution
    conservation_dist: Dict[str, int] = {}
    for p in VERIFIED_PLANTS:
        code = p.conservation.status_code if p.conservation else "NE"
        conservation_dist[code] = conservation_dist.get(code, 0) + 1

    # Plant to compound & experimental assay coverage
    plant_coverage = []
    for p in VERIFIED_PLANTS:
        cmps = [c for c in VERIFIED_COMPOUNDS if c.id in p.compound_ids or p.id in c.plant_sources]
        exp_assays = sum(len(c.bioactivities) for c in cmps)
        plant_coverage.append({
            "plant_id": p.id,
            "scientific_name": p.scientific_name,
            "common_name": p.common_names[0] if p.common_names else p.family,
            "compound_count": len(cmps),
            "experimental_assay_count": exp_assays,
            "traditional_use_count": len(p.traditional_uses),
            "conservation_code": p.conservation.status_code if p.conservation else "NE",
        })

    # Target relationship count
    target_rel_count = sum(len(c.bioactivities) for c in VERIFIED_COMPOUNDS)

    return {
        "metrics": {
            "plants": len(VERIFIED_PLANTS),
            "compounds": len(VERIFIED_COMPOUNDS),
            "literature_records": len(snippets),
            "target_relationships": target_rel_count,
            "evidence_records": len(VERIFIED_EVIDENCE),
            "hypotheses": len(hypotheses),
            "conservation_records": sum(1 for p in VERIFIED_PLANTS if p.conservation is not None),
            "formulations": len(VERIFIED_FORMULATIONS) + len(custom_forms),
            "workspace_saved": len(workspace_items),
        },
        "evidence_distribution": [
            {"category": k, "count": v} for k, v in evidence_dist.items()
        ],
        "conservation_distribution": [
            {"status_code": k, "count": v} for k, v in conservation_dist.items()
        ],
        "plant_coverage": plant_coverage,
        "recent_hypotheses": [
            {
                "id": h.id,
                "plant_id": h.plant_id,
                "plant_name": h.plant_name,
                "compound_name": h.compound_name,
                "target_name": h.target_name,
                "score": h.score,
                "score_grade": h.score_grade,
            }
            for h in hypotheses[:5]
        ],
        "recent_voice_queries": voice_history,
        "data_sources": {
            "pubchem": "Configured (Public PUG REST)",
            "chembl": "Configured (EMBL-EBI ChEMBL 34)",
            "gbif": "Configured (GBIF v1)",
            "pubmed": "Configured (NCBI E-utilities)",
            "powo": "Configured (Kew POWO)",
            "elevenlabs": "Active" if bool(settings.ELEVENLABS_API_KEY) else "Credentials Not Configured",
        },
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }


@router.get("/gaps")
def get_evidence_gap_radar() -> Dict[str, Any]:
    """
    Evidence Gap Radar:
    Identifies plants with traditional uses lacking experimental targets,
    compounds without bioactivity records, computational vs experimental gaps,
    and conservation assessment gaps.
    """
    gaps: List[Dict[str, Any]] = []

    # 1. Plants with traditional uses but zero curated experimental target assays
    for p in VERIFIED_PLANTS:
        cmps = [c for c in VERIFIED_COMPOUNDS if c.id in p.compound_ids or p.id in c.plant_sources]
        assays = sum(len(c.bioactivities) for c in cmps)
        if p.traditional_uses and assays == 0:
            gaps.append({
                "id": f"GAP_PLANT_{p.id}",
                "gap_type": "Traditional Use Without Molecular Target Assay",
                "severity": "High",
                "priority_score": 88,
                "entity_type": "Plant",
                "entity_id": p.id,
                "entity_name": p.scientific_name,
                "summary": f"{p.scientific_name} has {len(p.traditional_uses)} documented traditional use(s) and {len(cmps)} indexed phytochemical(s), but 0 curated ChEMBL target assays in the local store.",
                "recommended_action": "Query ChEMBL live bioactivity or schedule target-engagement screening for its major phytochemicals.",
                "url": f"/plants/{p.id}",
            })
        if p.conservation and p.conservation.status_code in ["DD", "VU", "EN", "CR"]:
            gaps.append({
                "id": f"GAP_CONS_{p.id}",
                "gap_type": "Conservation / Cultivation Data Attention",
                "severity": "Medium" if p.conservation.status_code == "DD" else "High",
                "priority_score": 82 if p.conservation.status_code in ["VU", "EN", "CR"] else 64,
                "entity_type": "Plant",
                "entity_id": p.id,
                "entity_name": p.scientific_name,
                "summary": f"Conservation status is '{p.conservation.status_code} ({p.conservation.status_label})': {p.conservation.threat_summary}",
                "recommended_action": p.conservation.cultivation_recommendation,
                "url": f"/bioguard?plant={p.id}",
            })

    # 2. Compounds without curated bioactivity targets
    for c in VERIFIED_COMPOUNDS:
        if not c.bioactivities:
            gaps.append({
                "id": f"GAP_CMP_{c.id}",
                "gap_type": "Compound Lacking Experimental Target Validation",
                "severity": "Medium",
                "priority_score": 72,
                "entity_type": "Compound",
                "entity_id": c.id,
                "entity_name": c.name,
                "summary": f"{c.name} (PubChem CID: {c.pubchem_cid}) has verified physicochemical properties but no curated experimental IC50/Ki assays linked locally.",
                "recommended_action": "Inspect live ChEMBL bioactivity tab in PhytoDiscover or prioritize orthogonal target profiling.",
                "url": f"/phytodiscover?compound={c.id}",
            })

    # 3. Computational / Machine-extracted evidence without experimental replication
    for ev in VERIFIED_EVIDENCE.values():
        if ev.category.value in ["Computational Prediction", "Machine-Extracted Candidate"]:
            gaps.append({
                "id": f"GAP_EVD_{ev.id}",
                "gap_type": f"{ev.category.value} Awaiting Experimental Support",
                "severity": "High",
                "priority_score": 85,
                "entity_type": "Evidence",
                "entity_id": ev.id,
                "entity_name": ev.source_name,
                "summary": ev.supporting_text,
                "recommended_action": ev.limitations or "Requires wet-lab validation or human curator review.",
                "url": "/evidencetrust",
            })

    # 4. Contradictory / PAINS caveats
    for ev in VERIFIED_EVIDENCE.values():
        if ev.contradictory_findings:
            gaps.append({
                "id": f"GAP_CONTRA_{ev.id}",
                "gap_type": "Caveat / Conflicting Finding Requiring Orthogonal Assay",
                "severity": "Medium",
                "priority_score": 76,
                "entity_type": "Evidence",
                "entity_id": ev.id,
                "entity_name": f"{ev.identifier or ev.id}",
                "summary": ev.contradictory_findings,
                "recommended_action": "Review in Contradiction & Consensus Explorer before advancing hypothesis.",
                "url": "/intelligence",
            })

    gaps.sort(key=lambda g: g["priority_score"], reverse=True)
    return {
        "total_gaps": len(gaps),
        "gaps": gaps,
        "caveat": "A missing local database record indicates an indexing or assay-curation gap in AYURGRAPH-X, NOT proof that scientific literature or biological activity does not exist.",
    }


@router.get("/contradictions")
def get_contradiction_explorer() -> Dict[str, Any]:
    """
    Contradiction and Consensus Explorer:
    Surfaces supporting vs contradictory findings, PAINS alerts, study types, and unresolved caveats.
    """
    items: List[Dict[str, Any]] = []
    for ev in VERIFIED_EVIDENCE.values():
        if ev.contradictory_findings or ev.limitations:
            is_pains = "pains" in (ev.contradictory_findings or "").lower() or "interference" in (ev.limitations or "").lower()
            status = "Unresolved Caveat / PAINS Caution" if is_pains else (
                "Partial / Context-Dependent Evidence" if ev.contradictory_findings else "Methodological Limitation Noted"
            )
            items.append({
                "evidence_id": ev.id,
                "identifier": ev.identifier,
                "source_name": ev.source_name,
                "source_url": ev.source_url,
                "publication_date": ev.publication_date,
                "evidence_category": ev.category.value,
                "origin": ev.origin,
                "directness": ev.directness,
                "confidence_grade": ev.confidence_grade,
                "supporting_claim": ev.supporting_text,
                "contradictory_finding": ev.contradictory_findings,
                "limitations": ev.limitations,
                "is_pains_flagged": is_pains,
                "consensus_status": status,
            })

    return {
        "total_records": len(items),
        "pains_flagged_count": sum(1 for i in items if i["is_pains_flagged"]),
        "items": items,
        "methodology_note": "AYURGRAPH-X never declares automated scientific consensus from a limited sample of studies. Experimental binding assays, PAINS alerts, and traditional preparation differences are displayed separately.",
    }


@router.get("/changes")
def get_knowledge_changes() -> Dict[str, Any]:
    """
    Scientific Knowledge Change Tracker:
    Lists recorded source retrievals and researcher curations with timestamps.
    """
    logged = db_store.list_knowledge_changes(limit=20)
    baseline = [
        {
            "id": "BASE_PUBCHEM_2026",
            "source_name": "NCBI PubChem PUG REST",
            "record_type": "CompoundProperties",
            "entity_id": "CMP_016..CMP_019",
            "summary": "Verified physicochemical descriptors & SMILES for Gallic Acid, Ellagic Acid, Chebulinic Acid, and Piperlongumine.",
            "retrieved_at": "2026-12-11T05:24:00Z",
        },
        {
            "id": "BASE_GBIF_2026",
            "source_name": "GBIF Species Backbone",
            "record_type": "TaxonomyKey",
            "entity_id": "PLANT_006..PLANT_010",
            "summary": "Verified GBIF usageKeys for Triphala and Trikatu botanicals (Phyllanthus emblica, Terminalia spp., Piper spp.).",
            "retrieved_at": "2026-12-11T05:24:00Z",
        },
        {
            "id": "BASE_CURATED_2026",
            "source_name": "ChEMBL 34 & PubMed Curated Snapshot",
            "record_type": "EvidenceRegistry",
            "entity_id": "EVD_001..EVD_012",
            "summary": "Baseline verified ethnopharmacological evidence records synchronized.",
            "retrieved_at": "2026-11-06T00:00:00Z",
        },
    ]
    return {
        "refresh_policy": "Periodic snapshot + on-demand live adapter fetch (not continuous real-time streaming).",
        "changes": logged + baseline,
    }


@router.get("/sources/status")
async def check_external_sources_status() -> Dict[str, Any]:
    """Check reachability of external scientific APIs and ElevenLabs configuration without exposing secrets."""
    probes = {
        "pubchem": f"{settings.PUBCHEM_API_BASE}/compound/cid/969516/property/MolecularWeight/JSON",
        "chembl": f"{settings.CHEMBL_API_BASE}/molecule/CHEMBL21650.json",
        "gbif": f"{settings.GBIF_API_BASE}/species/2932944",
        "pubmed": f"{settings.PUBMED_API_BASE}/einfo.fcgi?retmode=json",
    }
    results: Dict[str, Any] = {}
    async with httpx.AsyncClient(timeout=4.0) as client:
        for name, url in probes.items():
            try:
                r = await client.get(url)
                results[name] = {"status": "ONLINE" if r.status_code == 200 else f"HTTP_{r.status_code}", "reachable": r.status_code == 200}
            except Exception:
                results[name] = {"status": "OFFLINE_FALLBACK", "reachable": False}

    results["elevenlabs"] = {
        "status": "CONFIGURED" if bool(settings.ELEVENLABS_API_KEY) else "UNCONFIGURED",
        "reachable": bool(settings.ELEVENLABS_API_KEY),
    }
    return {
        "checked_at": datetime.now(timezone.utc).isoformat(),
        "sources": results,
    }
