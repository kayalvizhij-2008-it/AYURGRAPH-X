from fastapi import APIRouter, Query, Body
from typing import List, Optional
from pydantic import BaseModel
from app.models.schemas import ResearchHypothesis
from app.services.ranking_engine import ranking_engine

router = APIRouter(prefix="/hypotheses", tags=["Hypothesis Studio & Explainable Discovery"])

class HypothesisQueryRequest(BaseModel):
    plant_id: Optional[str] = None
    disease_id: Optional[str] = None
    min_confidence: Optional[float] = 50.0

class CustomHypothesisRequest(BaseModel):
    research_question: str = ""
    plant_id: str = "PLANT_001"
    compound_id: Optional[str] = None
    target_id: Optional[str] = None
    pathway_id: Optional[str] = None
    disease_id: Optional[str] = None

@router.get("", response_model=List[ResearchHypothesis])
def get_ranked_hypotheses(
    plant_id: Optional[str] = Query(None, description="Filter by Plant ID"),
    disease_id: Optional[str] = Query(None, description="Filter by Disease ID")
):
    """
    Generate and rank research hypotheses using the explainable multi-factor ranking algorithm.
    """
    return ranking_engine.generate_hypotheses(plant_id=plant_id, disease_id=disease_id)

@router.post("/generate", response_model=List[ResearchHypothesis])
def generate_custom_hypotheses(req: HypothesisQueryRequest):
    """Generate hypotheses for user-specified constraints."""
    return ranking_engine.generate_hypotheses(plant_id=req.plant_id, disease_id=req.disease_id)

@router.post("/custom", response_model=ResearchHypothesis)
def synthesize_custom_hypothesis(req: CustomHypothesisRequest):
    """Build and score a custom hypothesis connecting chosen plant, compound, target, pathway, and disease."""
    return ranking_engine.generate_custom_hypothesis(
        research_question=req.research_question,
        plant_id=req.plant_id,
        compound_id=req.compound_id,
        target_id=req.target_id,
        pathway_id=req.pathway_id,
        disease_id=req.disease_id,
    )
