"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, Trash2, Download, Plus, ExternalLink, Save } from "lucide-react";
import { API_BASE } from "@/lib/api";

export default function ResearchLibraryPage() {
  const [items, setItems] = useState<any[]>([]);
  const [collections, setCollections] = useState<string[]>([]);
  const [activeCollection, setActiveCollection] = useState<string>("ALL");
  const [loading, setLoading] = useState(true);

  const [newNoteTitle, setNewNoteTitle] = useState("");
  const [newNoteBody, setNewNoteBody] = useState("");
  const [newNoteCollection, setNewNoteCollection] = useState("General");
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingNoteText, setEditingNoteText] = useState("");

  const loadWorkspace = () => {
    setLoading(true);
    fetch(`${API_BASE}/workspace`)
      .then((r) => (r.ok ? r.json() : { items: [], collections: [] }))
      .then((d) => {
        setItems(d.items || []);
        setCollections(d.collections || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    loadWorkspace();
  }, []);

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteTitle.trim()) return;
    const res = await fetch(`${API_BASE}/workspace`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        item_type: "Note",
        entity_id: `NOTE_${Date.now()}`,
        title: newNoteTitle,
        subtitle: "Researcher Private Note",
        url: "/library",
        notes: newNoteBody,
        collection_name: newNoteCollection || "General",
      }),
    });
    if (res.ok) {
      setNewNoteTitle("");
      setNewNoteBody("");
      loadWorkspace();
    }
  };

  const handleUpdateNote = async (id: string) => {
    const res = await fetch(`${API_BASE}/workspace/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes: editingNoteText }),
    });
    if (res.ok) {
      setEditingNoteId(null);
      loadWorkspace();
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`${API_BASE}/workspace/${id}`, { method: "DELETE" });
    if (res.ok) loadWorkspace();
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ayurgraph_research_library.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const visibleItems = items.filter(
    (i) => activeCollection === "ALL" || i.collection_name === activeCollection
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      <div className="p-6 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-botanical-forest/10 border border-botanical-forest/20 text-botanical-forest text-[11px] font-mono uppercase tracking-wider mb-2">
            <Bookmark className="w-3.5 h-3.5" />
            <span>Persistent Research Workspace</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-botanical-forest">
            Research Library & Saved Investigations
          </h1>
          <p className="text-xs text-botanical-charcoal-muted mt-1">
            Organize saved plants, compounds, formulations, hypotheses, and private research notes backed by SQLite persistence.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          disabled={items.length === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-botanical-amber text-botanical-forest-deep text-xs font-semibold hover:bg-botanical-amber-glow disabled:opacity-50"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Library JSON</span>
        </button>
      </div>

      {/* Add Private Research Note */}
      <form onSubmit={handleAddNote} className="p-5 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen space-y-3 text-xs">
        <div className="font-serif font-bold text-sm text-botanical-forest flex items-center gap-1.5">
          <Plus className="w-4 h-4 text-botanical-amber" />
          <span>Add Research Note to Collection</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            value={newNoteTitle}
            onChange={(e) => setNewNoteTitle(e.target.value)}
            placeholder="Note title (e.g. Withaferin A BBB assay idea)"
            className="sm:col-span-2 bg-botanical-parchment border border-botanical-parchment-border rounded px-3 py-2 outline-none focus:border-botanical-amber"
          />
          <input
            type="text"
            value={newNoteCollection}
            onChange={(e) => setNewNoteCollection(e.target.value)}
            placeholder="Collection (e.g. Neuroinflammation)"
            className="bg-botanical-parchment border border-botanical-parchment-border rounded px-3 py-2 outline-none focus:border-botanical-amber"
          />
        </div>
        <textarea
          rows={2}
          value={newNoteBody}
          onChange={(e) => setNewNoteBody(e.target.value)}
          placeholder="Private experimental observations or provenance reminders..."
          className="w-full bg-botanical-parchment border border-botanical-parchment-border rounded px-3 py-2 outline-none focus:border-botanical-amber"
        />
        <div className="flex justify-end">
          <button type="submit" className="px-4 py-1.5 rounded bg-botanical-forest text-botanical-parchment font-medium">
            Save Note
          </button>
        </div>
      </form>

      {/* Collection Filters */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveCollection("ALL")}
          className={`px-3 py-1 rounded text-xs font-medium ${
            activeCollection === "ALL"
              ? "bg-botanical-forest text-botanical-parchment"
              : "bg-botanical-parchment-card border border-botanical-parchment-border text-botanical-charcoal"
          }`}
        >
          All ({items.length})
        </button>
        {collections.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setActiveCollection(c)}
            className={`px-3 py-1 rounded text-xs font-medium ${
              activeCollection === c
                ? "bg-botanical-forest text-botanical-parchment"
                : "bg-botanical-parchment-card border border-botanical-parchment-border text-botanical-charcoal"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Saved Items */}
      {loading ? (
        <div className="p-12 text-center text-xs text-botanical-charcoal-muted">Loading saved workspace...</div>
      ) : visibleItems.length === 0 ? (
        <div className="p-12 text-center text-xs text-botanical-charcoal-muted bg-botanical-parchment-card rounded-xl border border-botanical-parchment-border">
          No saved items yet. Click &quot;Save to Workspace&quot; on any plant, compound, formulation, or hypothesis across the platform.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleItems.map((item) => (
            <div key={item.id} className="p-5 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen space-y-3 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-botanical-amber/15 text-botanical-amber-deep font-semibold">
                    {item.item_type} • {item.collection_name}
                  </span>
                  <h3 className="font-serif text-base font-bold text-botanical-forest mt-1">{item.title}</h3>
                  {item.subtitle && <div className="text-botanical-charcoal-muted">{item.subtitle}</div>}
                </div>
                <div className="flex items-center gap-1.5">
                  {item.url && item.url !== "/library" && (
                    <Link href={item.url} className="p-1.5 rounded bg-botanical-parchment border border-botanical-parchment-border text-botanical-forest" title="Open record">
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="p-1.5 rounded bg-botanical-parchment border border-botanical-parchment-border text-rose-700 hover:bg-rose-50"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {editingNoteId === item.id ? (
                <div className="space-y-2">
                  <textarea
                    rows={2}
                    value={editingNoteText}
                    onChange={(e) => setEditingNoteText(e.target.value)}
                    className="w-full bg-botanical-parchment border border-botanical-parchment-border rounded p-2"
                  />
                  <button
                    type="button"
                    onClick={() => handleUpdateNote(item.id)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded bg-botanical-forest text-botanical-parchment"
                  >
                    <Save className="w-3 h-3" /> Save Note
                  </button>
                </div>
              ) : (
                <div className="p-2.5 rounded bg-botanical-parchment border border-botanical-parchment-border flex items-start justify-between gap-2">
                  <p className="text-botanical-charcoal">{item.notes || "No private notes added."}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingNoteId(item.id);
                      setEditingNoteText(item.notes || "");
                    }}
                    className="text-[10px] font-mono text-botanical-amber-deep hover:underline shrink-0"
                  >
                    Edit Note
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
