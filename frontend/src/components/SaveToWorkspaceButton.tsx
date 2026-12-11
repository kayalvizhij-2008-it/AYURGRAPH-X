"use client";

import React, { useState } from "react";
import { Bookmark, BookmarkCheck, Loader2 } from "lucide-react";
import { API_BASE } from "@/lib/api";

interface SaveToWorkspaceButtonProps {
  itemType: "Plant" | "Compound" | "Formulation" | "Paper" | "Hypothesis" | "Note";
  entityId: string;
  title: string;
  subtitle?: string;
  url: string;
  collectionName?: string;
  className?: string;
}

export default function SaveToWorkspaceButton({
  itemType,
  entityId,
  title,
  subtitle = "",
  url,
  collectionName = "General",
  className = "",
}: SaveToWorkspaceButtonProps) {
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/workspace`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          item_type: itemType,
          entity_id: entityId,
          title,
          subtitle,
          url,
          collection_name: collectionName,
        }),
      });
      if (res.ok) {
        setSaved(true);
      }
    } catch (err) {
      console.error("Workspace save failed:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleSave}
      disabled={saving}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors ${
        saved
          ? "bg-emerald-50 border-emerald-300 text-emerald-800"
          : "bg-botanical-parchment border-botanical-parchment-border text-botanical-forest hover:border-botanical-amber"
      } ${className}`}
      title="Save to persistent Research Workspace"
    >
      {saving ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : saved ? (
        <BookmarkCheck className="w-3.5 h-3.5 text-emerald-700" />
      ) : (
        <Bookmark className="w-3.5 h-3.5 text-botanical-amber" />
      )}
      <span>{saved ? "Saved to Library" : "Save to Workspace"}</span>
    </button>
  );
}
