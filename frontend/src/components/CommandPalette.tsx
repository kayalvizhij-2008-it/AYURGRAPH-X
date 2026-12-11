"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  X,
  ArrowRight,
  Network,
  BookOpen,
  FlaskConical,
  Layers,
  ShieldAlert,
  History,
  FileCheck2,
  Sparkles,
  Compass,
  Clock,
} from "lucide-react";
import { API_BASE, apiFetch } from "@/lib/api";

interface QuickHit {
  id: string;
  title: string;
  subtitle: string;
  match_type: string;
  url: string;
}

const MODULE_ITEMS: QuickHit[] = [
  { id: "mod-twin", title: "Living 3D Botanical Digital Twin", subtitle: "360° plant anatomy, organ selection, and linked phytochemicals", match_type: "Digital Twin", url: "/digital-twin" },
  { id: "mod-copilot", title: "AI Research Copilot & Gap Detector", subtitle: "Traceable Q&A, ElevenLabs voice assistant, and missing evidence gaps", match_type: "AI Copilot", url: "/copilot" },
  { id: "mod-workspace", title: "Comparative Discovery Workspace", subtitle: "Compare two plants, compounds, or hypotheses & export dossiers", match_type: "Workspace", url: "/workspace" },
  { id: "mod-pathway", title: "Evidence-to-Discovery Pathway", subtitle: "8-stage traceable chain from traditional text to hypothesis", match_type: "Core Flow", url: "/pathway" },
  { id: "mod-ethnograph", title: "EthnoGraph", subtitle: "Interactive Cytoscape & 3D biological knowledge graph", match_type: "Module 01", url: "/ethnograph" },
  { id: "mod-miner", title: "Knowledge Miner", subtitle: "PubMed literature extraction & human verification loop", match_type: "Module 02", url: "/miner" },
  { id: "mod-phyto", title: "PhytoDiscover", subtitle: "3D conformers, SMILES, and ChEMBL bioactivity assays", match_type: "Module 03", url: "/phytodiscover" },
  { id: "mod-formula", title: "FormulaLab", subtitle: "Polyherbal constituent overlap & remove-one sensitivity", match_type: "Module 04", url: "/formulalab" },
  { id: "mod-bioguard", title: "BioGuard", subtitle: "GBIF occurrences, IUCN assessments & coordinate masking", match_type: "Module 05", url: "/bioguard" },
  { id: "mod-timelens", title: "TimeLens", subtitle: "3,000-year historical-to-molecular documentation chronology", match_type: "Module 06", url: "/timelens" },
  { id: "mod-trust", title: "EvidenceTrust", subtitle: "6-tier evidence classification & contradiction auditing", match_type: "Module 07", url: "/evidencetrust" },
  { id: "mod-hyp", title: "Hypothesis Studio", subtitle: "Explainable multi-factor ranking & research dossiers", match_type: "Module 08", url: "/hypotheses" },
];

const LOCAL_FALLBACK_ENTITIES: QuickHit[] = [
  { id: "PLANT_001", title: "Withania somnifera", subtitle: "Solanaceae • Ashwagandha, Indian Ginseng", match_type: "Plant", url: "/plants/PLANT_001" },
  { id: "PLANT_002", title: "Curcuma longa", subtitle: "Zingiberaceae • Turmeric, Haridra", match_type: "Plant", url: "/plants/PLANT_002" },
  { id: "PLANT_003", title: "Azadirachta indica", subtitle: "Meliaceae • Neem, Nimba", match_type: "Plant", url: "/plants/PLANT_003" },
  { id: "PLANT_004", title: "Ocimum tenuiflorum", subtitle: "Lamiaceae • Tulsi, Holy Basil", match_type: "Plant", url: "/plants/PLANT_004" },
  { id: "PLANT_005", title: "Zingiber officinale", subtitle: "Zingiberaceae • Ginger, Shunthi", match_type: "Plant", url: "/plants/PLANT_005" },
  { id: "PLANT_006", title: "Phyllanthus emblica", subtitle: "Phyllanthaceae • Amla, Indian Gooseberry", match_type: "Plant", url: "/plants/PLANT_006" },
  { id: "CMP_001", title: "Withaferin A", subtitle: "Steroidal Lactone • PubChem CID: 265237", match_type: "Compound", url: "/phytodiscover?compound=CMP_001" },
  { id: "CMP_004", title: "Curcumin", subtitle: "Diarylmheptanoid • PubChem CID: 969516", match_type: "Compound", url: "/phytodiscover?compound=CMP_004" },
  { id: "CMP_016", title: "Gallic Acid", subtitle: "Phenolic Acid • PubChem CID: 370 (DEMO DATA)", match_type: "Compound", url: "/phytodiscover?compound=CMP_016" },
  { id: "CMP_014", title: "6-Shogaol", subtitle: "Alkenone • PubChem CID: 5281794", match_type: "Compound", url: "/phytodiscover?compound=CMP_014" },
  { id: "CMP_010", title: "Eugenol", subtitle: "Phenylpropanoid • PubChem CID: 3314", match_type: "Compound", url: "/phytodiscover?compound=CMP_010" },
  { id: "CMP_008", title: "Gedunin", subtitle: "Limonoid • PubChem CID: 120045", match_type: "Compound", url: "/phytodiscover?compound=CMP_008" },
  { id: "TGT_001", title: "NFKB1", subtitle: "Nuclear Factor Kappa B Subunit 1 • P19838", match_type: "Target", url: "/targets/TGT_001" },
  { id: "TGT_002", title: "HSP90AA1", subtitle: "Heat Shock Protein 90 Alpha • P07900", match_type: "Target", url: "/targets/TGT_002" },
  { id: "TGT_004", title: "PTGS2", subtitle: "Prostaglandin-Endoperoxide Synthase 2 (COX-2) • P35354", match_type: "Target", url: "/targets/TGT_004" },
  { id: "TGT_006", title: "TRPV1", subtitle: "Transient Receptor Potential Vanilloid 1 • Q8NER1", match_type: "Target", url: "/targets/TGT_006" },
  { id: "FORM_001", title: "Triphala Churna", subtitle: "Ayurveda • Charaka Samhita Chikitsasthana 1.2:18", match_type: "Formulation", url: "/formulalab?id=FORM_001" },
  { id: "FORM_002", title: "Trikatu Churna", subtitle: "Ayurveda • Sushruta Samhita Sutrasthana 38:58", match_type: "Formulation", url: "/formulalab?id=FORM_002" },
];

const RECENT_KEY = "ayurgraph_recent_paths_v1";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export default function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [apiHits, setApiHits] = useState<QuickHit[] | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [recentItems, setRecentItems] = useState<QuickHit[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
      try {
        const stored = localStorage.getItem(RECENT_KEY);
        if (stored) setRecentItems(JSON.parse(stored));
      } catch {
        // Ignore storage errors
      }
    } else {
      setQuery("");
      setApiHits(null);
      setActiveIndex(0);
    }
  }, [open]);

  useEffect(() => {
    if (!open || query.trim().length < 2) {
      setApiHits(null);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await apiFetch(`${API_BASE}/search?q=${encodeURIComponent(query.trim())}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          const flat: QuickHit[] = [];
          const results = data?.results || {};
          for (const cat of ["plants", "compounds", "targets", "pathways", "diseases", "formulations"]) {
            const arr = results[cat];
            if (Array.isArray(arr)) {
              arr.slice(0, 4).forEach((item: QuickHit) => flat.push(item));
            }
          }
          setApiHits(flat);
        }
      } catch {
        // Offline / fallback handled locally
      } finally {
        setIsSearching(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [open, query]);

  const displayedHits = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return [...MODULE_ITEMS];
    }
    const moduleMatches = MODULE_ITEMS.filter(
      (m) => m.title.toLowerCase().includes(q) || m.subtitle.toLowerCase().includes(q)
    );
    if (apiHits && apiHits.length > 0) {
      const seen = new Set(apiHits.map((h) => h.url));
      return [...apiHits, ...moduleMatches.filter((m) => !seen.has(m.url))];
    }
    const localMatches = LOCAL_FALLBACK_ENTITIES.filter(
      (e) => e.title.toLowerCase().includes(q) || e.subtitle.toLowerCase().includes(q)
    );
    return [...localMatches, ...moduleMatches];
  }, [query, apiHits]);

  const handleSelect = (item: QuickHit) => {
    try {
      const next = [item, ...recentItems.filter((r) => r.url !== item.url)].slice(0, 5);
      setRecentItems(next);
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
    onClose();
    router.push(item.url);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => Math.min(prev + 1, Math.max(0, displayedHits.length - 1)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter" && displayedHits[activeIndex]) {
      e.preventDefault();
      handleSelect(displayedHits[activeIndex]);
    }
  };

  if (!open) return null;

  const getIcon = (matchType: string) => {
    if (matchType.includes("01")) return Network;
    if (matchType.includes("02")) return BookOpen;
    if (matchType.includes("03") || matchType === "Compound") return FlaskConical;
    if (matchType.includes("04") || matchType === "Formulation") return Layers;
    if (matchType.includes("05")) return ShieldAlert;
    if (matchType.includes("06")) return History;
    if (matchType.includes("07")) return FileCheck2;
    if (matchType.includes("08") || matchType === "Core Flow") return Sparkles;
    return Compass;
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4"
      role="dialog"
      aria-modal="true"
      aria-label="AYURGRAPH-X Command and Scientific Search"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-[#091A13] border border-[#8BA794]/25 shadow-2xl overflow-hidden text-[#F7F5EE]"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#8BA794]/15 bg-[#0E281D]">
          <Search className="w-4 h-4 text-[#C8833E] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Search plants, phytochemicals, targets, formulations, or modules..."
            className="flex-1 bg-transparent text-sm text-[#F7F5EE] placeholder-[#A7B5AA]/60 outline-none"
          />
          {isSearching && (
            <span className="text-[10px] font-mono text-[#C8833E]">Querying...</span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-[#A7B5AA] hover:text-[#F7F5EE]"
            aria-label="Close search palette"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3 space-y-3">
          {!query.trim() && recentItems.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[10px] font-mono uppercase tracking-wider text-[#A7B5AA] flex items-center gap-1.5">
                <Clock className="w-3 h-3 text-[#C8833E]" />
                <span>Recently Visited</span>
              </div>
              <div className="space-y-1">
                {recentItems.map((item) => (
                  <button
                    key={`recent-${item.url}`}
                    type="button"
                    onClick={() => handleSelect(item)}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left hover:bg-[#153A2A] transition-colors"
                  >
                    <div>
                      <div className="text-xs font-medium text-[#F7F5EE]">{item.title}</div>
                      <div className="text-[11px] text-[#A7B5AA]">{item.subtitle}</div>
                    </div>
                    <span className="text-[10px] font-mono text-[#8BA794]">{item.match_type}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="px-2 pb-1.5 text-[10px] font-mono uppercase tracking-wider text-[#A7B5AA]">
              {query.trim() ? `Matches (${displayedHits.length})` : "Research Modules & Workspaces"}
            </div>
            {displayedHits.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#A7B5AA]">
                No indexed entities match &quot;{query}&quot;. Try &quot;Withania&quot;, &quot;Curcumin&quot;, &quot;NFKB1&quot;, or &quot;Triphala&quot;.
              </div>
            ) : (
              <div className="space-y-1">
                {displayedHits.map((item, idx) => {
                  const Icon = getIcon(item.match_type);
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={`${item.id}-${item.url}`}
                      type="button"
                      onClick={() => handleSelect(item)}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left transition-colors ${
                        active ? "bg-[#153A2A] border border-[#C8833E]/40" : "border border-transparent hover:bg-[#153A2A]/60"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-md bg-[#0E281D] border border-[#8BA794]/20 flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4 text-[#C8833E]" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#F7F5EE] truncate">{item.title}</div>
                          <div className="text-[11px] text-[#A7B5AA] truncate">{item.subtitle}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 ml-3">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#0E281D] text-[#8BA794] border border-[#8BA794]/20">
                          {item.match_type}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#C8833E]" />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="px-4 py-2 border-t border-[#8BA794]/15 bg-[#0E281D]/60 flex items-center justify-between text-[10px] font-mono text-[#A7B5AA]">
          <span>↑↓ Navigate • Enter Open • Esc Close</span>
          <span>AYURGRAPH-X Scientific Index</span>
        </div>
      </div>
    </div>
  );
}
