from fastapi import APIRouter, HTTPException, Query, Body
from typing import List, Dict, Any, Optional
from pydantic import BaseModel
from app.models.schemas import Formulation, FormulationIngredient
from app.data.verified_dataset import VERIFIED_FORMULATIONS, VERIFIED_PLANTS, VERIFIED_COMPOUNDS
from app.db.database import db_store

router = APIRouter(prefix="/formulations", tags=["FormulaLab & Polyherbal Analysis"])


def _all_formulations() -> List[Formulation]:
    persisted = [Formulation(**payload) for payload in db_store.load_custom_formulations()]
    existing_ids = {f.id for f in VERIFIED_FORMULATIONS}
    merged = list(VERIFIED_FORMULATIONS)
    for pf in persisted:
        if pf.id not in existing_ids:
            merged.append(pf)
    return merged

class CreateFormulationRequest(BaseModel):
    name: str
    traditional_system: str = "Ayurveda"
    reference_text: str
    traditional_indications: List[str]
    plant_ids: List[str]

@router.get("", response_model=List[Formulation])
def list_formulations():
    """List documented polyherbal formulations."""
    return _all_formulations()

@router.get("/compare")
def compare_formulations(
    id_a: str = Query("FORM_001", description="First Formulation ID"),
    id_b: str = Query("FORM_002", description="Second Formulation ID")
):
    """Compare two polyherbal formulations by plants, phytochemical classes, and overlap."""
    all_forms = _all_formulations()
    fa = next((f for f in all_forms if f.id.lower() == id_a.lower() or f.name.lower() == id_a.lower()), None)
    fb = next((f for f in all_forms if f.id.lower() == id_b.lower() or f.name.lower() == id_b.lower()), None)
    if not fa or not fb:
        raise HTTPException(status_code=404, detail="One or both formulations not found")

    plants_a = {ing.plant_id: ing.scientific_name for ing in fa.ingredients}
    plants_b = {ing.plant_id: ing.scientific_name for ing in fb.ingredients}
    cmps_a = {cid for pid in plants_a for p in VERIFIED_PLANTS if p.id == pid for cid in p.compound_ids}
    cmps_b = {cid for pid in plants_b for p in VERIFIED_PLANTS if p.id == pid for cid in p.compound_ids}
    shared_cmp_ids = cmps_a.intersection(cmps_b)

    return {
        "formulation_a": {"id": fa.id, "name": fa.name, "system": fa.traditional_system, "ingredient_count": len(fa.ingredients), "indications": fa.traditional_indications, "shared_classes": fa.shared_compounds},
        "formulation_b": {"id": fb.id, "name": fb.name, "system": fb.traditional_system, "ingredient_count": len(fb.ingredients), "indications": fb.traditional_indications, "shared_classes": fb.shared_compounds},
        "shared_plant_ids": list(set(plants_a.keys()).intersection(set(plants_b.keys()))),
        "shared_compounds": [next((c.name for c in VERIFIED_COMPOUNDS if c.id == cid), cid) for cid in shared_cmp_ids],
        "unique_to_a": [next((c.name for c in VERIFIED_COMPOUNDS if c.id == cid), cid) for cid in (cmps_a - cmps_b)],
        "unique_to_b": [next((c.name for c in VERIFIED_COMPOUNDS if c.id == cid), cid) for cid in (cmps_b - cmps_a)],
        "note": "Computational comparison of curated constituents; does not assert clinical equivalence."
    }

@router.get("/{formulation_id}", response_model=Formulation)
def get_formulation(formulation_id: str):
    """Retrieve single formulation details."""
    for f in _all_formulations():
        if f.id.lower() == formulation_id.lower() or f.name.lower() == formulation_id.lower():
            return f
    raise HTTPException(status_code=404, detail="Formulation not found")

@router.get("/{formulation_id}/analysis")
def analyze_formulation(formulation_id: str):
    """
    Comprehensive constituent overlap, target distribution, and remove-one ingredient matrix.
    Clearly distinguishes computational overlap from pharmacologically proven synergy.
    """
    formulation = None
    for f in _all_formulations():
        if f.id.lower() == formulation_id.lower():
            formulation = f
            break
    if not formulation:
        raise HTTPException(status_code=404, detail="Formulation not found")

    # Map constituents
    ingredient_plants = []
    all_compounds = set()
    plant_compound_map: Dict[str, List[str]] = {}

    for ing in formulation.ingredients:
        plant = next((p for p in VERIFIED_PLANTS if p.id == ing.plant_id), None)
        if plant:
            ingredient_plants.append({
                "plant_id": plant.id,
                "name": plant.scientific_name,
                "scientific_name": plant.scientific_name,
                "part": ing.plant_part,
                "proportion": ing.proportion or "Standard",
                "role": f"{plant.common_names[0] if plant.common_names else plant.family} ({ing.plant_part})",
                "compounds": plant.compound_ids,
                "compounds_count": len(plant.compound_ids),
            })
            plant_compound_map[plant.id] = plant.compound_ids
            all_compounds.update(plant.compound_ids)

    # Remove-one ingredient impact matrix
    remove_one_impact = []
    for ing in formulation.ingredients:
        # compounds remaining if this plant is removed
        remaining = set()
        for other_p_id, c_ids in plant_compound_map.items():
            if other_p_id != ing.plant_id:
                remaining.update(c_ids)
        lost_compounds = list(set(plant_compound_map.get(ing.plant_id, [])) - remaining)
        remove_one_impact.append({
            "ingredient_removed": ing.scientific_name,
            "lost_compounds_count": len(lost_compounds),
            "lost_compounds": [next((c.name for c in VERIFIED_COMPOUNDS if c.id == cid), cid) for cid in lost_compounds],
            "significance_assessment": "Crucial unique bioactive contributor" if len(lost_compounds) > 0 else "Redundant / Synergy buffering constituent"
        })

    return {
        "formulation_id": formulation.id,
        "name": formulation.name,
        "ingredients": ingredient_plants,
        "total_unique_compounds": len(all_compounds),
        "shared_bioactive_classes": formulation.shared_compounds,
        "remove_one_matrix": remove_one_impact,
        "synergy_disclaimer": "Observed constituent overlap represents in silico co-occurrence. It does NOT prove pharmacodynamic synergy or clinical efficacy without isobolographic wet-lab validation."
    }

@router.post("", response_model=Formulation)
def create_custom_formulation(req: CreateFormulationRequest):
    """Create a new research polyherbal formulation."""
    ingredients = []
    for pid in req.plant_ids:
        plant = next((p for p in VERIFIED_PLANTS if p.id == pid), None)
        if plant:
            ingredients.append(FormulationIngredient(
                plant_id=plant.id,
                scientific_name=plant.scientific_name,
                plant_part="Part specified in protocol",
                proportion="Standard"
            ))

    all_forms = _all_formulations()
    new_form = Formulation(
        id=f"CUSTOM_FORM_{len(all_forms)+1}",
        name=req.name,
        traditional_system=req.traditional_system,
        reference_text=req.reference_text,
        traditional_indications=req.traditional_indications,
        ingredients=ingredients,
        compound_count=sum(len(next((p.compound_ids for p in VERIFIED_PLANTS if p.id == ing.plant_id), [])) for ing in ingredients),
        shared_compounds=["Polyphenols", "Tannins"]
    )
    db_store.save_custom_formulation(new_form.id, new_form.model_dump())
    db_store.record_knowledge_change(
        source_name="FormulaLab Workspace",
        record_type="CustomFormulation",
        entity_id=new_form.id,
        summary=f"Created custom formulation '{new_form.name}' with {len(ingredients)} botanical ingredients.",
    )
    return new_form
