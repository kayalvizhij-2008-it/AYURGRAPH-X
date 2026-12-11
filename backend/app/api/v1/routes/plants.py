from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from app.models.schemas import Plant, Compound
from app.data.verified_dataset import VERIFIED_PLANTS, VERIFIED_COMPOUNDS
from app.services.data_sources.powo import powo_adapter

router = APIRouter(prefix="/plants", tags=["Plants"])

@router.get("", response_model=List[Plant])
def list_plants(family: Optional[str] = None):
    """Retrieve all documented medicinal plants."""
    if family:
        return [p for p in VERIFIED_PLANTS if p.family.lower() == family.lower()]
    return VERIFIED_PLANTS

@router.get("/compare")
def compare_plants(
    plant_a: str = Query("PLANT_001", description="First Plant ID"),
    plant_b: str = Query("PLANT_002", description="Second Plant ID"),
):
    """Compare two medicinal plants across taxonomy, phytochemistry, targets, and conservation."""
    a = next((p for p in VERIFIED_PLANTS if p.id.lower() == plant_a.lower()), None)
    b = next((p for p in VERIFIED_PLANTS if p.id.lower() == plant_b.lower()), None)
    if not a or not b:
        raise HTTPException(status_code=404, detail="One or both plant IDs not found")

    cmps_a = [c for c in VERIFIED_COMPOUNDS if c.id in a.compound_ids or a.id in c.plant_sources]
    cmps_b = [c for c in VERIFIED_COMPOUNDS if c.id in b.compound_ids or b.id in c.plant_sources]

    targets_a = {act.target_name for c in cmps_a for act in c.bioactivities}
    targets_b = {act.target_name for c in cmps_b for act in c.bioactivities}
    shared_targets = sorted(targets_a.intersection(targets_b))

    classes_a = {c.chemical_class for c in cmps_a if c.chemical_class}
    classes_b = {c.chemical_class for c in cmps_b if c.chemical_class}

    return {
        "plant_a": {"profile": a, "compounds": cmps_a, "targets": sorted(targets_a)},
        "plant_b": {"profile": b, "compounds": cmps_b, "targets": sorted(targets_b)},
        "shared_targets": shared_targets,
        "shared_chemical_classes": sorted(classes_a.intersection(classes_b)),
        "comparison_note": "Side-by-side comparison reflects curated records only; shared targets do not imply clinical equivalence.",
    }

@router.get("/{plant_id}/taxonomy")
async def get_plant_taxonomy(plant_id: str):
    """Resolve plant botanical taxonomy against Kew POWO with curated fallback."""
    plant = next((p for p in VERIFIED_PLANTS if p.id.lower() == plant_id.lower() or p.scientific_name.lower() == plant_id.lower()), None)
    if not plant:
        raise HTTPException(status_code=404, detail="Plant not found")
    powo_res = await powo_adapter.search_taxon(plant.scientific_name, fallback_powo_id=plant.powo_id)
    return {
        "plant_id": plant.id,
        "scientific_name": plant.scientific_name,
        "family": plant.family,
        "synonyms": plant.synonyms,
        "powo": powo_res.get("data"),
        "source_state": powo_res.get("source_state", "VERIFIED_SAMPLE"),
    }

@router.get("/{plant_id}", response_model=Plant)
def get_plant(plant_id: str):
    """Get single plant details by ID or scientific name."""
    for p in VERIFIED_PLANTS:
        if p.id.lower() == plant_id.lower() or p.scientific_name.lower() == plant_id.lower():
            return p
    raise HTTPException(status_code=404, detail="Plant not found")

@router.get("/{plant_id}/compounds", response_model=List[Compound])
def get_plant_compounds(plant_id: str):
    """Get known phytochemical constituents for a given plant."""
    plant = None
    for p in VERIFIED_PLANTS:
        if p.id.lower() == plant_id.lower() or p.scientific_name.lower() == plant_id.lower():
            plant = p
            break
    if not plant:
        raise HTTPException(status_code=404, detail="Plant not found")

    return [c for c in VERIFIED_COMPOUNDS if c.id in plant.compound_ids or plant.id in c.plant_sources]
