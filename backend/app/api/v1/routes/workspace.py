from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import Any, Dict, List, Optional
from app.db.database import db_store

router = APIRouter(prefix="/workspace", tags=["Research Workspace & Collections"])


class SaveWorkspaceItemRequest(BaseModel):
    workspace_name: str = "Default Research Workspace"
    item_type: str  # "Plant", "Compound", "Formulation", "Paper", "Hypothesis", "Note"
    entity_id: str
    title: str
    subtitle: str = ""
    url: str = ""
    notes: str = ""
    collection_name: str = "General"
    metadata: Dict[str, Any] = {}


class UpdateWorkspaceItemRequest(BaseModel):
    notes: Optional[str] = None
    collection_name: Optional[str] = None


@router.get("")
def list_workspace_items(workspace_name: Optional[str] = Query(None)) -> Dict[str, Any]:
    """List saved research workspace items, collections, and notes."""
    items = db_store.list_workspace_items(workspace_name=workspace_name)
    collections = sorted(list({i.get("collection_name") or "General" for i in items}))
    return {
        "total_items": len(items),
        "collections": collections,
        "items": items,
    }


@router.post("")
def save_workspace_item(req: SaveWorkspaceItemRequest) -> Dict[str, Any]:
    """Save a plant, compound, formulation, paper, hypothesis, or research note to the workspace."""
    saved = db_store.save_workspace_item(req.model_dump())
    db_store.record_knowledge_change(
        source_name="Research Workspace",
        record_type=req.item_type,
        entity_id=req.entity_id,
        summary=f"Saved {req.item_type} '{req.title}' to collection '{req.collection_name}'.",
    )
    return {"success": True, "item": saved}


@router.patch("/{item_id}")
def update_workspace_item(item_id: str, req: UpdateWorkspaceItemRequest) -> Dict[str, Any]:
    """Update private research notes or collection assignment on a saved workspace item."""
    updated = db_store.update_workspace_item(item_id, notes=req.notes, collection_name=req.collection_name)
    if not updated:
        raise HTTPException(status_code=404, detail="Workspace item not found")
    return {"success": True, "item": updated}


@router.delete("/{item_id}")
def delete_workspace_item(item_id: str) -> Dict[str, Any]:
    """Remove an item from the research workspace."""
    deleted = db_store.delete_workspace_item(item_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Workspace item not found")
    return {"success": True, "deleted_id": item_id}
