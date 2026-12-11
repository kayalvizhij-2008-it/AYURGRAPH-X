from fastapi import APIRouter, Query
from pydantic import BaseModel
from typing import Optional
from app.services.copilot_engine import copilot_engine

router = APIRouter(prefix="/copilot", tags=["AI Research Copilot & Gap Detector"])


class CopilotAskRequest(BaseModel):
    question: str
    plant_id: Optional[str] = None
    compound_id: Optional[str] = None


@router.post("/ask")
def ask_copilot(req: CopilotAskRequest):
    """
    Answer a scientific research question strictly grounded in verified
    AYURGRAPH-X records with explicit provenance and experimental-vs-computational separation.
    """
    return copilot_engine.answer_question(
        question=req.question,
        plant_id=req.plant_id,
        compound_id=req.compound_id,
    )


@router.get("/gaps")
def get_research_gaps(plant_id: Optional[str] = Query(None, description="Optional Plant ID filter")):
    """Detect missing bioactivities, biodiversity gaps, and unverified literature candidates."""
    return {
        "gaps": copilot_engine.detect_research_gaps(plant_id=plant_id),
        "methodology": "Deterministic graph-completeness, ChEMBL bioactivity coverage, IUCN status, and PAINS caveat analysis.",
    }
