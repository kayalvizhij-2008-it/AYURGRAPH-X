import json
import sqlite3
import threading
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional
from app.core.config import settings


class DatabaseStore:
    """Thread-safe SQLite store for workspace items, reviews, custom formulations, voice history, and change logs."""

    def __init__(self, db_path: Optional[str] = None):
        self.db_path = db_path or settings.SQLITE_DB_PATH
        Path(self.db_path).parent.mkdir(parents=True, exist_ok=True)
        self._lock = threading.Lock()
        self._init_schema()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path, check_same_thread=False)
        conn.row_factory = sqlite3.Row
        return conn

    def _init_schema(self) -> None:
        with self._lock, self._connect() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS workspace_items (
                    id TEXT PRIMARY KEY,
                    workspace_name TEXT NOT NULL DEFAULT 'Default Research Workspace',
                    item_type TEXT NOT NULL,
                    entity_id TEXT NOT NULL,
                    title TEXT NOT NULL,
                    subtitle TEXT DEFAULT '',
                    url TEXT DEFAULT '',
                    notes TEXT DEFAULT '',
                    collection_name TEXT DEFAULT 'General',
                    metadata_json TEXT DEFAULT '{}',
                    created_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS literature_reviews (
                    snippet_id TEXT PRIMARY KEY,
                    verification_status TEXT NOT NULL,
                    annotated_by TEXT NOT NULL,
                    corrected_entities_json TEXT,
                    updated_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS custom_formulations (
                    id TEXT PRIMARY KEY,
                    payload_json TEXT NOT NULL,
                    created_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS voice_history (
                    id TEXT PRIMARY KEY,
                    mode TEXT NOT NULL,
                    language TEXT DEFAULT 'en',
                    transcript TEXT NOT NULL,
                    response_text TEXT DEFAULT '',
                    intent TEXT DEFAULT 'QUERY',
                    entities_json TEXT DEFAULT '[]',
                    created_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS knowledge_changes (
                    id TEXT PRIMARY KEY,
                    source_name TEXT NOT NULL,
                    record_type TEXT NOT NULL,
                    entity_id TEXT NOT NULL,
                    summary TEXT NOT NULL,
                    retrieved_at TEXT NOT NULL
                );
                """
            )

    @staticmethod
    def _now() -> str:
        return datetime.now(timezone.utc).isoformat()

    # ---------------- Workspace ----------------
    def list_workspace_items(self, workspace_name: Optional[str] = None) -> List[Dict[str, Any]]:
        with self._lock, self._connect() as conn:
            if workspace_name:
                rows = conn.execute(
                    "SELECT * FROM workspace_items WHERE workspace_name = ? ORDER BY created_at DESC",
                    (workspace_name,),
                ).fetchall()
            else:
                rows = conn.execute("SELECT * FROM workspace_items ORDER BY created_at DESC").fetchall()
        return [
            {
                "id": r["id"],
                "workspace_name": r["workspace_name"],
                "item_type": r["item_type"],
                "entity_id": r["entity_id"],
                "title": r["title"],
                "subtitle": r["subtitle"],
                "url": r["url"],
                "notes": r["notes"],
                "collection_name": r["collection_name"],
                "metadata": json.loads(r["metadata_json"] or "{}"),
                "created_at": r["created_at"],
            }
            for r in rows
        ]

    def save_workspace_item(self, item: Dict[str, Any]) -> Dict[str, Any]:
        item_id = item.get("id") or f"WS_{item['item_type']}_{item['entity_id']}"
        created_at = self._now()
        with self._lock, self._connect() as conn:
            conn.execute(
                """
                INSERT OR REPLACE INTO workspace_items
                (id, workspace_name, item_type, entity_id, title, subtitle, url, notes, collection_name, metadata_json, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    item_id,
                    item.get("workspace_name") or "Default Research Workspace",
                    item["item_type"],
                    item["entity_id"],
                    item["title"],
                    item.get("subtitle") or "",
                    item.get("url") or "",
                    item.get("notes") or "",
                    item.get("collection_name") or "General",
                    json.dumps(item.get("metadata") or {}),
                    created_at,
                ),
            )
        return {**item, "id": item_id, "created_at": created_at}

    def update_workspace_item(self, item_id: str, notes: Optional[str] = None, collection_name: Optional[str] = None) -> Optional[Dict[str, Any]]:
        with self._lock, self._connect() as conn:
            row = conn.execute("SELECT * FROM workspace_items WHERE id = ?", (item_id,)).fetchone()
            if not row:
                return None
            new_notes = notes if notes is not None else row["notes"]
            new_coll = collection_name if collection_name is not None else row["collection_name"]
            conn.execute(
                "UPDATE workspace_items SET notes = ?, collection_name = ? WHERE id = ?",
                (new_notes, new_coll, item_id),
            )
        return {
            "id": item_id,
            "workspace_name": row["workspace_name"],
            "item_type": row["item_type"],
            "entity_id": row["entity_id"],
            "title": row["title"],
            "subtitle": row["subtitle"],
            "url": row["url"],
            "notes": new_notes,
            "collection_name": new_coll,
            "metadata": json.loads(row["metadata_json"] or "{}"),
            "created_at": row["created_at"],
        }

    def delete_workspace_item(self, item_id: str) -> bool:
        with self._lock, self._connect() as conn:
            cur = conn.execute("DELETE FROM workspace_items WHERE id = ?", (item_id,))
            return cur.rowcount > 0

    # ---------------- Literature Reviews ----------------
    def save_literature_review(
        self,
        snippet_id: str,
        verification_status: str,
        annotated_by: str,
        corrected_entities: Optional[Dict[str, List[str]]] = None,
    ) -> None:
        with self._lock, self._connect() as conn:
            conn.execute(
                """
                INSERT OR REPLACE INTO literature_reviews
                (snippet_id, verification_status, annotated_by, corrected_entities_json, updated_at)
                VALUES (?, ?, ?, ?, ?)
                """,
                (
                    snippet_id,
                    verification_status,
                    annotated_by,
                    json.dumps(corrected_entities) if corrected_entities is not None else None,
                    self._now(),
                ),
            )

    def load_literature_reviews(self) -> Dict[str, Dict[str, Any]]:
        with self._lock, self._connect() as conn:
            rows = conn.execute("SELECT * FROM literature_reviews").fetchall()
        out: Dict[str, Dict[str, Any]] = {}
        for r in rows:
            out[r["snippet_id"]] = {
                "verification_status": r["verification_status"],
                "annotated_by": r["annotated_by"],
                "corrected_entities": json.loads(r["corrected_entities_json"]) if r["corrected_entities_json"] else None,
                "updated_at": r["updated_at"],
            }
        return out

    # ---------------- Custom Formulations ----------------
    def save_custom_formulation(self, form_id: str, payload: Dict[str, Any]) -> None:
        with self._lock, self._connect() as conn:
            conn.execute(
                "INSERT OR REPLACE INTO custom_formulations (id, payload_json, created_at) VALUES (?, ?, ?)",
                (form_id, json.dumps(payload), self._now()),
            )

    def load_custom_formulations(self) -> List[Dict[str, Any]]:
        with self._lock, self._connect() as conn:
            rows = conn.execute("SELECT payload_json FROM custom_formulations ORDER BY created_at ASC").fetchall()
        return [json.loads(r["payload_json"]) for r in rows]

    # ---------------- Voice History ----------------
    def add_voice_history(
        self,
        entry_id: str,
        mode: str,
        language: str,
        transcript: str,
        response_text: str,
        intent: str,
        entities: List[Dict[str, Any]],
    ) -> Dict[str, Any]:
        created_at = self._now()
        with self._lock, self._connect() as conn:
            conn.execute(
                """
                INSERT INTO voice_history (id, mode, language, transcript, response_text, intent, entities_json, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (entry_id, mode, language, transcript, response_text, intent, json.dumps(entities), created_at),
            )
        return {
            "id": entry_id,
            "mode": mode,
            "language": language,
            "transcript": transcript,
            "response_text": response_text,
            "intent": intent,
            "entities": entities,
            "created_at": created_at,
        }

    def list_voice_history(self, limit: int = 30) -> List[Dict[str, Any]]:
        with self._lock, self._connect() as conn:
            rows = conn.execute(
                "SELECT * FROM voice_history ORDER BY created_at DESC LIMIT ?",
                (limit,),
            ).fetchall()
        return [
            {
                "id": r["id"],
                "mode": r["mode"],
                "language": r["language"],
                "transcript": r["transcript"],
                "response_text": r["response_text"],
                "intent": r["intent"],
                "entities": json.loads(r["entities_json"] or "[]"),
                "created_at": r["created_at"],
            }
            for r in rows
        ]

    # ---------------- Knowledge Change Tracker ----------------
    def record_knowledge_change(self, source_name: str, record_type: str, entity_id: str, summary: str) -> Dict[str, Any]:
        retrieved_at = self._now()
        change_id = f"CHG_{abs(hash((source_name, record_type, entity_id, summary))) % 10**8}"
        with self._lock, self._connect() as conn:
            conn.execute(
                """
                INSERT OR REPLACE INTO knowledge_changes (id, source_name, record_type, entity_id, summary, retrieved_at)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (change_id, source_name, record_type, entity_id, summary, retrieved_at),
            )
        return {
            "id": change_id,
            "source_name": source_name,
            "record_type": record_type,
            "entity_id": entity_id,
            "summary": summary,
            "retrieved_at": retrieved_at,
        }

    def list_knowledge_changes(self, limit: int = 25) -> List[Dict[str, Any]]:
        with self._lock, self._connect() as conn:
            rows = conn.execute(
                "SELECT * FROM knowledge_changes ORDER BY retrieved_at DESC LIMIT ?",
                (limit,),
            ).fetchall()
        return [dict(r) for r in rows]


db_store = DatabaseStore()
