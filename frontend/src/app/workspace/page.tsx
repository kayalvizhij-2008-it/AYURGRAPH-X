"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Scale,
  BookmarkCheck,
  Clock,
  Download,
  Printer,
  Trash2,
  ArrowRight,
  Leaf,
  FlaskConical,
  Sparkles,
} from "lucide-react";
import { API_BASE, apiFetch } from "@/lib/api";

interface PlantComparison {
  plant_a: {
    profile: { id: string; scientific_name: string; family: string; plant_parts: string[]; conservation?: { status_label: string } };
    compounds: { id: string; name: string }[];
    targets: string[];
  };
  plant_b: {
    profile: { id: string; scientific_name: string; family: string; plant_parts: string[]; conservation?: { status_label: string } };
    compounds: { id: string; name: string }[];
    targets: string[];
  };
  shared_targets: string[];
  shared_chemical_classes: string[];
  comparison_note: string;
}

interface CompoundItem {
  id: string;
  name: string;
  pubchem_cid?: number;
  chembl_id?: string;
  chemical_class?: string;
  properties?: {
    molecular_weight?: number;
    logp?: number;
    tpsa?: number;
    h_bond_donors?: number;
    h_bond_acceptors?: number;
  };
  bioactivities: { target_name: string; activity_type: string; activity_value?: number; activity_unit?: string }[];
}

interface HypothesisItem {
  id: string;
  plant_name: string;
  compound_name: string;
  target_name: string;
  score: number;
  score_grade: string;
  hypothesis_statement: string;
  missing_connections: string[];
}

const BOOKMARKS_KEY = "ayurgraph_saved_bookmarks_v1";
const RECENT_KEY = "ayurgraph_recent_paths_v1";

export default function ResearchWorkspacePage() {
  const [compareTab, setCompareTab] = useState<"plants" | "compounds" | "hypotheses">("plants");

  const [plants, setPlants] = useState<{ id: string; scientific_name: string }[]>([]);
  const [plantA, setPlantA] = useState("PLANT_001");
  const [plantB, setPlantB] = useState("PLANT_002");
  const [plantComp, setPlantComp] = useState<PlantComparison | null>(null);

  const [compounds, setCompounds] = useState<CompoundItem[]>([]);
  const [cmpA, setCmpA] = useState("CMP_001");
  const [cmpB, setCmpB] = useState("CMP_004");

  const [hypotheses, setHypotheses] = useState<HypothesisItem[]>([]);
  const [hypA, setHypA] = useState("HYP_001");
  const [hypB, setHypB] = useState("HYP_002");

  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [recentItems, setRecentItems] = useState<{ title: string; subtitle: string; url: string }[]>([]);

  useEffect(() => {
    try {
      const b = localStorage.getItem(BOOKMARKS_KEY);
      if (b) setSavedIds(JSON.parse(b));
      const r = localStorage.getItem(RECENT_KEY);
      if (r) setRecentItems(JSON.parse(r));
    } catch {
      // Ignore storage errors
    }

    apiFetch(`${API_BASE}/plants`)
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => setPlants(d))
      .catch(() => {});

    apiFetch(`${API_BASE}/compounds`)
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => setCompounds(d))
      .catch(() => {});

    apiFetch(`${API_BASE}/hypotheses`)
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => setHypotheses(d))
      .catch(() => {});
  }, []);

  useEffect(() => {
    apiFetch(`${API_BASE}/plants/compare?plant_a=${plantA}&plant_b=${plantB}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setPlantComp(d))
      .catch(() => {});
  }, [plantA, plantB]);

  const compoundAObj = useMemo(() => compounds.find((c) => c.id === cmpA), [compounds, cmpA]);
  const compoundBObj = useMemo(() => compounds.find((c) => c.id === cmpB), [compounds, cmpB]);
  const hypAObj = useMemo(() => hypotheses.find((h) => h.id === hypA), [hypotheses, hypA]);
  const hypBObj = useMemo(() => hypotheses.find((h) => h.id === hypB), [hypotheses, hypB]);

  const removeBookmark = (id: string) => {
    const next = savedIds.filter((s) => s !== id);
    setSavedIds(next);
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* Header */}
      <div className="p-6 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#0E281D] text-[#C8833E] text-[11px] font-mono uppercase tracking-wider mb-2">
            <Scale className="w-3.5 h-3.5" />
            <span>Researcher Workspace &amp; Comparative Discovery</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-botanical-forest">
            Side-by-Side Comparison, Saved Collections &amp; Dossiers
          </h1>
          <p className="text-xs text-botanical-charcoal-muted mt-1 max-w-2xl leading-relaxed">
            Compare medicinal plants, phytochemical descriptors, or explainable research hypotheses side-by-side, manage saved collections, and export traceable Markdown/JSON or printable PDF research dossiers.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={`${API_BASE}/dossier/download/markdown?plant_id=${plantA}&disease_id=DIS_001`}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-botanical-forest text-botanical-parchment text-xs font-medium hover:bg-botanical-forest-mid"
          >
            <Download className="w-3.5 h-3.5 text-botanical-amber" />
            <span>Dossier (.md)</span>
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-botanical-parchment border border-botanical-parchment-border text-botanical-forest text-xs font-medium hover:border-botanical-amber"
          >
            <Printer className="w-3.5 h-3.5 text-botanical-amber" />
            <span>Print / PDF</span>
          </button>
        </div>
      </div>

      {/* Comparative Mode Selector */}
      <div className="p-6 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-botanical-parchment-border">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "plants", label: "Compare Plants", icon: Leaf },
              { id: "compounds", label: "Compare Phytochemicals", icon: FlaskConical },
              { id: "hypotheses", label: "Compare Hypotheses", icon: Sparkles },
            ].map((t) => {
              const Icon = t.icon;
              const active = compareTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setCompareTab(t.id as "plants" | "compounds" | "hypotheses")}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    active
                      ? "bg-botanical-forest text-botanical-parchment"
                      : "bg-botanical-parchment border border-botanical-parchment-border text-botanical-charcoal"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 text-botanical-amber" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 1. Plant Comparison */}
        {compareTab === "plants" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <select
                value={plantA}
                onChange={(e) => setPlantA(e.target.value)}
                className="text-xs bg-botanical-parchment border border-botanical-parchment-border rounded-lg px-3 py-2 text-botanical-forest font-medium"
              >
                {plants.map((p) => (
                  <option key={p.id} value={p.id}>
                    Specimen A: {p.scientific_name}
                  </option>
                ))}
              </select>
              <select
                value={plantB}
                onChange={(e) => setPlantB(e.target.value)}
                className="text-xs bg-botanical-parchment border border-botanical-parchment-border rounded-lg px-3 py-2 text-botanical-forest font-medium"
              >
                {plants.map((p) => (
                  <option key={p.id} value={p.id}>
                    Specimen B: {p.scientific_name}
                  </option>
                ))}
              </select>
            </div>

            {plantComp && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[plantComp.plant_a, plantComp.plant_b].map((side, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-botanical-parchment border border-botanical-parchment-border space-y-2 text-xs"
                    >
                      <div className="font-serif italic text-xl font-bold text-botanical-forest">
                        {side.profile.scientific_name}
                      </div>
                      <div className="font-mono text-[10px] text-botanical-amber-deep">
                        Family: {side.profile.family} • IUCN: {side.profile.conservation?.status_label || "N/A"}
                      </div>
                      <div>
                        <strong>Plant Parts:</strong> {side.profile.plant_parts.join(", ")}
                      </div>
                      <div>
                        <strong>Indexed Compounds ({side.compounds.length}):</strong>{" "}
                        {side.compounds.map((c) => c.name).join(", ")}
                      </div>
                      <div>
                        <strong>Experimental Targets:</strong>{" "}
                        {side.targets.length > 0 ? side.targets.join("; ") : "None indexed"}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-3 rounded-lg bg-[#0E281D] text-[#F7F5EE] text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span>
                    Shared Targets:{" "}
                    <strong className="text-[#C8833E]">
                      {plantComp.shared_targets.length > 0
                        ? plantComp.shared_targets.join(", ")
                        : "None in indexed ChEMBL assays"}
                    </strong>
                  </span>
                  <span className="font-mono text-[10px] text-[#A7B5AA]">
                    {plantComp.comparison_note}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 2. Compound Comparison */}
        {compareTab === "compounds" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <select
                value={cmpA}
                onChange={(e) => setCmpA(e.target.value)}
                className="text-xs bg-botanical-parchment border border-botanical-parchment-border rounded-lg px-3 py-2 text-botanical-forest font-medium"
              >
                {compounds.map((c) => (
                  <option key={c.id} value={c.id}>
                    Compound A: {c.name}
                  </option>
                ))}
              </select>
              <select
                value={cmpB}
                onChange={(e) => setCmpB(e.target.value)}
                className="text-xs bg-botanical-parchment border border-botanical-parchment-border rounded-lg px-3 py-2 text-botanical-forest font-medium"
              >
                {compounds.map((c) => (
                  <option key={c.id} value={c.id}>
                    Compound B: {c.name}
                  </option>
                ))}
              </select>
            </div>

            {compoundAObj && compoundBObj && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[compoundAObj, compoundBObj].map((c) => (
                  <div
                    key={c.id}
                    className="p-4 rounded-xl bg-botanical-parchment border border-botanical-parchment-border space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-xl font-bold text-botanical-forest">{c.name}</span>
                      <span className="font-mono text-[10px] text-botanical-amber-deep">
                        CID: {c.pubchem_cid || "N/A"}
                      </span>
                    </div>
                    <div className="font-mono text-[11px] text-botanical-charcoal-muted">
                      {c.chemical_class || "Phytochemical"} • {c.chembl_id || "No ChEMBL ID"}
                    </div>
                    <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-[11px]">
                      <div>MW: {c.properties?.molecular_weight ?? "N/A"}</div>
                      <div>cLogP: {c.properties?.logp ?? "N/A"}</div>
                      <div>TPSA: {c.properties?.tpsa ?? "N/A"}</div>
                    </div>
                    <div className="pt-2 border-t border-botanical-parchment-border">
                      <strong>Targets ({c.bioactivities.length}):</strong>{" "}
                      {c.bioactivities.length > 0
                        ? c.bioactivities
                            .map((b) => `${b.target_name} (${b.activity_type} ${b.activity_value} ${b.activity_unit})`)
                            .join("; ")
                        : "Unavailable in curated index"}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 3. Hypothesis Comparison */}
        {compareTab === "hypotheses" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <select
                value={hypA}
                onChange={(e) => setHypA(e.target.value)}
                className="text-xs bg-botanical-parchment border border-botanical-parchment-border rounded-lg px-3 py-2 text-botanical-forest font-medium"
              >
                {hypotheses.map((h) => (
                  <option key={h.id} value={h.id}>
                    Hypothesis A: {h.compound_name} → {h.target_name}
                  </option>
                ))}
              </select>
              <select
                value={hypB}
                onChange={(e) => setHypB(e.target.value)}
                className="text-xs bg-botanical-parchment border border-botanical-parchment-border rounded-lg px-3 py-2 text-botanical-forest font-medium"
              >
                {hypotheses.map((h) => (
                  <option key={h.id} value={h.id}>
                    Hypothesis B: {h.compound_name} → {h.target_name}
                  </option>
                ))}
              </select>
            </div>

            {hypAObj && hypBObj && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[hypAObj, hypBObj].map((h) => (
                  <div
                    key={h.id}
                    className="p-4 rounded-xl bg-botanical-parchment border border-botanical-parchment-border space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-lg font-bold text-botanical-forest">
                        {h.plant_name}
                      </span>
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#0E281D] text-[#C8833E]">
                        {h.score}/100
                      </span>
                    </div>
                    <p className="text-botanical-charcoal leading-relaxed">{h.hypothesis_statement}</p>
                    <div className="text-[11px] text-amber-900 bg-amber-50 p-2 rounded border border-amber-200">
                      <strong>Missing Link:</strong> {h.missing_connections[0] || "None noted"}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Saved Bookmarks & Recently Visited */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-5 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen space-y-3">
          <div className="flex items-center gap-2 font-serif text-lg font-bold text-botanical-forest">
            <BookmarkCheck className="w-4 h-4 text-botanical-amber" />
            <span>Saved Specimens ({savedIds.length})</span>
          </div>
          {savedIds.length > 0 ? (
            <div className="space-y-2">
              {savedIds.map((id) => {
                const p = plants.find((item) => item.id === id);
                return (
                  <div
                    key={id}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-botanical-parchment border border-botanical-parchment-border text-xs"
                  >
                    <Link
                      href={`/digital-twin?plant=${id}`}
                      className="font-serif italic font-semibold text-botanical-forest hover:text-botanical-amber-deep"
                    >
                      {p ? p.scientific_name : id}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeBookmark(id)}
                      className="text-botanical-charcoal-muted hover:text-rose-700"
                      aria-label={`Remove ${id}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-botanical-charcoal-muted">
              No saved plants yet. Bookmark any specimen in the{" "}
              <Link href="/digital-twin" className="text-botanical-amber-deep underline">
                Botanical Digital Twin
              </Link>
              .
            </p>
          )}
        </div>

        <div className="p-5 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen space-y-3">
          <div className="flex items-center gap-2 font-serif text-lg font-bold text-botanical-forest">
            <Clock className="w-4 h-4 text-botanical-amber" />
            <span>Recently Explored ({recentItems.length})</span>
          </div>
          {recentItems.length > 0 ? (
            <div className="space-y-2">
              {recentItems.map((r) => (
                <Link
                  key={r.url}
                  href={r.url}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-botanical-parchment border border-botanical-parchment-border hover:border-botanical-amber text-xs"
                >
                  <div>
                    <div className="font-semibold text-botanical-forest">{r.title}</div>
                    <div className="text-[11px] text-botanical-charcoal-muted">{r.subtitle}</div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-botanical-amber" />
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-xs text-botanical-charcoal-muted">
              Use Command Search (<kbd className="font-mono">⌘K</kbd>) across the platform to record exploration history.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
