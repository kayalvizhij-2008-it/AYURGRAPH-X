"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Network,
  BookOpen,
  FlaskConical,
  Layers,
  ShieldAlert,
  History,
  FileCheck2,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Mic,
  Radar,
  GitBranch,
  Activity,
} from "lucide-react";
import dynamic from "next/dynamic";
import { API_BASE } from "@/lib/api";
import { Scene3DErrorBoundary } from "@/components/3d/Scene3DErrorBoundary";

const CorollaGleam = dynamic(() => import("@/components/CorollaGleam"), {
  ssr: false,
  loading: () => (
    <div className="w-72 h-72 sm:w-80 sm:h-80 flex flex-col items-center justify-center rounded-full bg-botanical-forest/30 border border-botanical-amber/20">
      <div className="w-16 h-16 rounded-full border-2 border-botanical-amber/30 border-t-botanical-amber animate-spin" />
      <span className="text-[10px] font-mono text-botanical-sage-light mt-3 tracking-widest uppercase">
        Initializing Visualizer...
      </span>
    </div>
  ),
});

const ParticleField = dynamic(() => import("@/components/3d/ParticleField"), { ssr: false });
const DepthCard = dynamic(() => import("@/components/3d/DepthCard"), { ssr: false });

export default function HomePage() {
  const router = useRouter();

  const [overview, setOverview] = useState<any>(null);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [overviewError, setOverviewError] = useState<string | null>(null);

  const [gapsData, setGapsData] = useState<any>(null);
  const [gapsLoading, setGapsLoading] = useState(true);

  const [sourceStatus, setSourceStatus] = useState<any>(null);
  const [sourcesLoading, setSourcesLoading] = useState(true);

  const [formulations, setFormulations] = useState<any[]>([]);
  const [hoveredPlantBar, setHoveredPlantBar] = useState<string | null>(null);

  const loadOverview = useCallback(() => {
    setOverviewLoading(true);
    setOverviewError(null);
    fetch(`${API_BASE}/analytics/overview`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setOverview(data);
        setOverviewLoading(false);
      })
      .catch((err) => {
        setOverviewError(err.message || "Failed to load dashboard metrics");
        setOverviewLoading(false);
      });
  }, []);

  const loadGaps = useCallback(() => {
    setGapsLoading(true);
    fetch(`${API_BASE}/analytics/gaps`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        setGapsData(data);
        setGapsLoading(false);
      })
      .catch(() => setGapsLoading(false));
  }, []);

  const loadSources = useCallback(() => {
    setSourcesLoading(true);
    fetch(`${API_BASE}/analytics/sources/status`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        setSourceStatus(data);
        setSourcesLoading(false);
      })
      .catch(() => setSourcesLoading(false));
  }, []);

  useEffect(() => {
    loadOverview();
    loadGaps();
    loadSources();
    fetch(`${API_BASE}/formulations`)
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => setFormulations(d))
      .catch(() => {});
  }, [loadOverview, loadGaps, loadSources]);

  const metrics = overview?.metrics;
  const maxCompoundCount = Math.max(
    1,
    ...((overview?.plant_coverage || []).map((p: any) => p.compound_count || 0))
  );
  const totalEvidenceCount = Math.max(
    1,
    (overview?.evidence_distribution || []).reduce((acc: number, x: any) => acc + x.count, 0)
  );

  return (
    <div className="space-y-10 max-w-6xl mx-auto pb-16">
      {/* Hero Section with CorollaGleam visual */}
      <section className="relative overflow-hidden rounded-2xl bg-botanical-forest-deep text-botanical-parchment p-7 sm:p-10 border border-botanical-forest-mid shadow-botanical-lg">
        <div className="absolute inset-0 bg-dark-grid opacity-30 pointer-events-none" />
        <div className="absolute inset-0 pointer-events-none opacity-40">
          <Scene3DErrorBoundary fallbackNode={<div />}>
            <ParticleField count={140} className="w-full h-full" />
          </Scene3DErrorBoundary>
        </div>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-botanical-amber/20 border border-botanical-amber/40 text-botanical-amber text-xs font-mono tracking-wider uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              <span>BioCultural Intelligence Workstation</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-botanical-parchment leading-tight">
              AYURGRAPH<span className="text-botanical-amber">-X</span>
            </h1>

            <p className="font-serif italic text-lg sm:text-xl text-botanical-sage-light/90">
              Connecting Traditional Knowledge with Molecular Science.
            </p>

            <p className="text-xs sm:text-sm text-botanical-sage-light/85 max-w-xl leading-relaxed">
              An explainable ethnopharmacology research platform linking Ayurveda, Siddha, and Unani botanicals to verified phytochemicals, ChEMBL bioassays, biological pathways, biodiversity protection, and Tamil/English AYURVOICE discovery.
            </p>

            <div className="pt-2 flex flex-wrap gap-2.5">
              <Link
                href="/pathway"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-botanical-amber text-botanical-forest-deep font-semibold text-xs hover:bg-botanical-amber-glow transition-all shadow-md group"
              >
                <GitBranch className="w-4 h-4" />
                <span>Pathway Simulator</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                href="/ethnograph"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-botanical-forest border border-botanical-forest-mid text-botanical-parchment font-medium text-xs hover:bg-botanical-forest-light transition-all"
              >
                <Network className="w-4 h-4 text-botanical-sage-light" />
                <span>3D EthnoGraph</span>
              </Link>
              <Link
                href="/ayurvoice"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-botanical-forest border border-botanical-amber/40 text-botanical-amber font-medium text-xs hover:bg-botanical-forest-light transition-all"
              >
                <Mic className="w-4 h-4" />
                <span>Launch AYURVOICE</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col items-center justify-center relative">
            <Scene3DErrorBoundary fallbackTitle="Botanical Visualizer">
              <div className="w-full flex items-center justify-center">
                <CorollaGleam className="w-64 h-64 sm:w-72 sm:h-72" bladeCount={24} interactive={true} />
              </div>
            </Scene3DErrorBoundary>
            <div className="text-[10px] font-mono text-botanical-sage-light/60 mt-1 tracking-wider text-center">
              COROLLA GLEAM • BOTANICAL REFRACTION ENGINE
            </div>
          </div>
        </div>
      </section>

      {/* Real-Time Data-Driven Research Metrics Banner */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono uppercase tracking-wider text-botanical-charcoal-muted font-semibold">
            Indexed Scientific Telemetry (Calculated from Verified Backend Store)
          </span>
          {overviewError && (
            <button
              onClick={loadOverview}
              className="inline-flex items-center gap-1 text-xs text-rose-700 hover:underline"
            >
              <RefreshCw className="w-3 h-3" /> Retry Metrics
            </button>
          )}
        </div>

        {overviewLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-24 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border animate-pulse" />
            ))}
          </div>
        ) : overviewError ? (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center justify-between">
            <span>Unable to retrieve live telemetry ({overviewError}). Ensure FastAPI backend is running.</span>
            <button onClick={loadOverview} className="px-3 py-1 rounded bg-botanical-forest text-botanical-parchment font-medium">
              Retry
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {[
              { label: "Plants", value: metrics?.plants ?? 0, desc: "Botanical taxa", href: "/ethnograph" },
              { label: "Compounds", value: metrics?.compounds ?? 0, desc: "PubChem CIDs", href: "/phytodiscover" },
              { label: "Literature", value: metrics?.literature_records ?? 0, desc: "Indexed snippets", href: "/miner" },
              { label: "Target Links", value: metrics?.target_relationships ?? 0, desc: "ChEMBL assays", href: "/phytodiscover" },
              { label: "Evidence", value: metrics?.evidence_records ?? 0, desc: "6-tier audited", href: "/evidencetrust" },
              { label: "Hypotheses", value: metrics?.hypotheses ?? 0, desc: "Ranked models", href: "/hypotheses" },
              { label: "Conservation", value: metrics?.conservation_records ?? 0, desc: "IUCN / GBIF", href: "/bioguard" },
              { label: "Formulations", value: metrics?.formulations ?? 0, desc: "Polyherbal", href: "/formulalab" },
            ].map((item, idx) => (
              <Link
                key={idx}
                href={item.href}
                className="p-3.5 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border hover:border-botanical-amber shadow-specimen transition-all group"
              >
                <div className="text-2xl font-serif font-bold text-botanical-forest group-hover:text-botanical-amber-deep">
                  {item.value}
                </div>
                <div className="text-xs font-semibold text-botanical-charcoal mt-0.5">{item.label}</div>
                <div className="text-[10px] text-botanical-charcoal-muted mt-0.5">{item.desc}</div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Interactive Analytics Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Chart 1: Plant-to-Compound & Experimental Assay Coverage (7 cols) */}
        <div className="lg:col-span-7 p-6 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen space-y-4">
          <div className="flex items-start justify-between gap-2 pb-3 border-b border-botanical-parchment-border">
            <div>
              <h2 className="font-serif text-lg font-bold text-botanical-forest">
                Plant-to-Compound & Experimental Assay Coverage
              </h2>
              <p className="text-xs text-botanical-charcoal-muted">
                Click any botanical bar to inspect its phytochemicals and target assays.
              </p>
            </div>
            <div className="flex items-center gap-3 text-[10px] font-mono">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-botanical-forest inline-block" /> Compounds
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-botanical-amber inline-block" /> Assays
              </span>
            </div>
          </div>

          {overviewLoading ? (
            <div className="space-y-2.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-8 rounded bg-botanical-parchment-surface animate-pulse" />
              ))}
            </div>
          ) : !overview?.plant_coverage?.length ? (
            <div className="p-8 text-center text-xs text-botanical-charcoal-muted">No plant coverage records loaded.</div>
          ) : (
            <div className="space-y-2.5">
              {overview.plant_coverage.map((p: any) => {
                const cmpPct = Math.round((p.compound_count / maxCompoundCount) * 100);
                const assayPct = Math.round((p.experimental_assay_count / Math.max(maxCompoundCount, 1)) * 100);
                const isHovered = hoveredPlantBar === p.plant_id;
                return (
                  <button
                    key={p.plant_id}
                    type="button"
                    onClick={() => router.push(`/plants/${p.plant_id}`)}
                    onMouseEnter={() => setHoveredPlantBar(p.plant_id)}
                    onMouseLeave={() => setHoveredPlantBar(null)}
                    className="w-full text-left p-2 rounded-lg hover:bg-botanical-parchment transition-colors relative"
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-serif italic font-semibold text-botanical-forest">
                        {p.scientific_name}{" "}
                        <span className="not-italic text-[11px] font-sans text-botanical-charcoal-muted">
                          ({p.common_name})
                        </span>
                      </span>
                      <span className="font-mono text-[10px] text-botanical-charcoal-muted">
                        {p.compound_count} cmp • {p.experimental_assay_count} assays • {p.conservation_code}
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-botanical-parchment-surface overflow-hidden flex gap-0.5">
                      <div
                        className="h-full bg-botanical-forest rounded-l-full transition-all"
                        style={{ width: `${Math.max(cmpPct, 8)}%` }}
                      />
                      {p.experimental_assay_count > 0 && (
                        <div
                          className="h-full bg-botanical-amber rounded-r-full transition-all"
                          style={{ width: `${Math.max(assayPct, 6)}%` }}
                        />
                      )}
                    </div>
                    {isHovered && (
                      <div className="text-[10px] font-mono text-botanical-amber-deep mt-1">
                        Click to open {p.scientific_name} dossier ({p.traditional_use_count} traditional uses) →
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
          <div className="text-[10px] font-mono text-botanical-charcoal-muted pt-2 border-t border-botanical-parchment-border">
            Source: AYURGRAPH-X Curated Botanical & ChEMBL Bioactivity Index
          </div>
        </div>

        {/* Chart 2: Evidence Category & Conservation Distribution (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen space-y-4">
            <div className="pb-2 border-b border-botanical-parchment-border">
              <h2 className="font-serif text-lg font-bold text-botanical-forest">
                Evidence Tier Distribution
              </h2>
              <p className="text-xs text-botanical-charcoal-muted">
                Click a category to filter audited records in EvidenceTrust.
              </p>
            </div>

            {overviewLoading ? (
              <div className="h-36 rounded bg-botanical-parchment-surface animate-pulse" />
            ) : (
              <div className="space-y-2.5">
                {(overview?.evidence_distribution || []).map((ev: any) => {
                  const pct = Math.round((ev.count / totalEvidenceCount) * 100);
                  const isPredicted =
                    ev.category.includes("Computational") || ev.category.includes("Machine");
                  return (
                    <button
                      key={ev.category}
                      type="button"
                      onClick={() => router.push(`/evidencetrust?category=${encodeURIComponent(ev.category)}`)}
                      className="w-full text-left group"
                    >
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="font-medium text-botanical-forest group-hover:text-botanical-amber-deep">
                          {ev.category}
                        </span>
                        <span className="font-mono text-botanical-charcoal-muted">
                          {ev.count} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-botanical-parchment-surface overflow-hidden">
                        <div
                          className={`h-full rounded-full ${isPredicted ? "bg-botanical-amber" : "bg-botanical-forest"}`}
                          style={{ width: `${Math.max(pct, 6)}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Conservation Status & Data Source Availability */}
          <div className="p-6 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-botanical-parchment-border">
              <h2 className="font-serif text-base font-bold text-botanical-forest">
                External Source & Conservation Status
              </h2>
              <button
                onClick={loadSources}
                className="text-[10px] font-mono text-botanical-amber-deep hover:underline flex items-center gap-1"
              >
                <RefreshCw className={`w-3 h-3 ${sourcesLoading ? "animate-spin" : ""}`} />
                Probe
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {(overview?.conservation_distribution || []).map((c: any) => (
                <Link
                  key={c.status_code}
                  href="/bioguard"
                  className={`px-2.5 py-1 rounded-md text-xs font-mono border ${
                    c.status_code === "VU"
                      ? "bg-amber-50 border-amber-300 text-amber-900"
                      : "bg-botanical-parchment border-botanical-parchment-border text-botanical-forest"
                  }`}
                >
                  IUCN {c.status_code}: <strong>{c.count}</strong>
                </Link>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
              {sourceStatus?.sources ? (
                Object.entries(sourceStatus.sources).map(([name, info]: [string, any]) => (
                  <div
                    key={name}
                    className="p-2 rounded bg-botanical-parchment border border-botanical-parchment-border flex items-center justify-between"
                  >
                    <span className="uppercase text-botanical-charcoal">{name}</span>
                    <span
                      className={`text-[10px] font-bold ${
                        info.reachable ? "text-emerald-700" : "text-amber-700"
                      }`}
                    >
                      {info.status}
                    </span>
                  </div>
                ))
              ) : (
                <div className="col-span-2 text-xs text-botanical-charcoal-muted">Checking external adapters...</div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Evidence Gap Radar Preview + Formulations + Recommended Actions */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-botanical-parchment-border">
            <div className="flex items-center gap-2">
              <Radar className="w-5 h-5 text-botanical-amber" />
              <div>
                <h2 className="font-serif text-lg font-bold text-botanical-forest">
                  Evidence Gap Radar (Top Priority Gaps)
                </h2>
                <p className="text-xs text-botanical-charcoal-muted">
                  Plants, compounds, and hypotheses needing wet-lab or curator verification.
                </p>
              </div>
            </div>
            <Link href="/intelligence" className="text-xs font-medium text-botanical-forest hover:underline">
              Full Radar ({gapsData?.total_gaps || 0}) →
            </Link>
          </div>

          {gapsLoading ? (
            <div className="h-40 rounded bg-botanical-parchment-surface animate-pulse" />
          ) : (
            <div className="space-y-2.5">
              {(gapsData?.gaps || []).slice(0, 4).map((gap: any) => (
                <Link
                  key={gap.id}
                  href={gap.url}
                  className="block p-3 rounded-lg bg-botanical-parchment border border-botanical-parchment-border hover:border-botanical-amber transition-colors text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-botanical-forest">{gap.entity_name}</span>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded font-semibold ${
                        gap.severity === "High"
                          ? "bg-amber-100 text-amber-900"
                          : "bg-botanical-parchment-surface text-botanical-charcoal-muted"
                      }`}
                    >
                      Priority {gap.priority_score} • {gap.severity}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-botanical-amber-deep mt-0.5">{gap.gap_type}</div>
                  <p className="text-[11px] text-botanical-charcoal-muted mt-1 line-clamp-2">{gap.summary}</p>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent Hypotheses & Recommended Next Actions */}
        <div className="lg:col-span-5 p-6 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-botanical-parchment-border">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-botanical-forest" />
              <h2 className="font-serif text-lg font-bold text-botanical-forest">
                Recent Hypothesis & Formulation Activity
              </h2>
            </div>
            <Link href="/hypotheses" className="text-xs font-medium text-botanical-forest hover:underline">
              Studio →
            </Link>
          </div>

          <div className="space-y-2">
            {(overview?.recent_hypotheses || []).slice(0, 3).map((h: any) => (
              <Link
                key={h.id}
                href="/hypotheses"
                className="flex items-center justify-between p-2.5 rounded-lg bg-botanical-parchment border border-botanical-parchment-border hover:border-botanical-amber text-xs"
              >
                <div className="min-w-0 pr-2">
                  <div className="font-serif font-bold text-botanical-forest truncate">
                    {h.compound_name} → {h.target_name.split("(")[0]}
                  </div>
                  <div className="text-[11px] text-botanical-charcoal-muted truncate">{h.plant_name}</div>
                </div>
                <span className="font-mono font-bold text-botanical-amber-deep shrink-0">{h.score}/100</span>
              </Link>
            ))}
          </div>

          <div className="pt-2 border-t border-botanical-parchment-border space-y-2">
            <div className="text-[10px] font-mono uppercase text-botanical-charcoal-muted font-semibold">
              Tracked Classical Formulations
            </div>
            <div className="flex flex-wrap gap-1.5">
              {formulations.slice(0, 4).map((f) => (
                <Link
                  key={f.id}
                  href={`/formulalab?id=${f.id}`}
                  className="px-2.5 py-1 rounded bg-botanical-forest text-botanical-parchment text-[11px] hover:bg-botanical-forest-mid"
                >
                  {f.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8 Research Modules Grid */}
      <section className="space-y-4">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-botanical-charcoal-muted font-semibold">
            Scientific Toolset
          </div>
          <h2 className="font-serif text-2xl font-bold text-botanical-forest">
            Eight Core Scientific Modules
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: "EthnoGraph", desc: "2D Cytoscape & 3D constellation graph with edge provenance.", href: "/ethnograph", icon: Network, badge: "Graph Engine" },
            { title: "Knowledge Miner", desc: "PubMed search & NLP entity extraction with human review.", href: "/miner", icon: BookOpen, badge: "PubMed NLP" },
            { title: "PhytoDiscover", desc: "3D/2D structures, PubChem properties & ChEMBL bioassays.", href: "/phytodiscover", icon: FlaskConical, badge: "PubChem & ChEMBL" },
            { title: "FormulaLab", desc: "Triphala, Trikatu & remove-one constituent perturbation.", href: "/formulalab", icon: Layers, badge: "Polyherbal" },
            { title: "BioGuard", desc: "GBIF occurrences, Kew POWO taxonomy & IUCN masking.", href: "/bioguard", icon: ShieldAlert, badge: "GBIF & Red List" },
            { title: "TimeLens", desc: "3,000-year historical treatise to genomics chronology.", href: "/timelens", icon: History, badge: "Chronology" },
            { title: "EvidenceTrust", desc: "6-tier evidence hierarchy, PAINS alerts & data licences.", href: "/evidencetrust", icon: FileCheck2, badge: "Audit Panel" },
            { title: "Hypothesis Studio", desc: "Custom hypotheses, multi-factor ranking & dossiers.", href: "/hypotheses", icon: Sparkles, badge: "Explainable" },
          ].map((mod, idx) => {
            const Icon = mod.icon;
            return (
              <DepthCard key={idx} depth={10} className="h-full">
                <Link
                  href={mod.href}
                  className="h-full p-5 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border hover:border-botanical-amber shadow-specimen hover:shadow-botanical transition-all group flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-8 h-8 rounded-md bg-botanical-forest/10 border border-botanical-forest/20 flex items-center justify-center text-botanical-forest group-hover:bg-botanical-forest group-hover:text-botanical-parchment transition-colors">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-botanical-parchment-surface text-botanical-charcoal-muted border border-botanical-parchment-border">
                        {mod.badge}
                      </span>
                    </div>
                    <h3 className="font-serif text-base font-bold text-botanical-forest group-hover:text-botanical-amber-deep transition-colors">
                      {mod.title}
                    </h3>
                    <p className="text-xs text-botanical-charcoal-muted mt-1.5 leading-relaxed">{mod.desc}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-botanical-parchment-border flex items-center justify-between text-xs font-medium text-botanical-forest">
                    <span>Open Module</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              </DepthCard>
            );
          })}
        </div>
      </section>

      {/* Responsible Research & Ethics Disclaimer */}
      <section className="p-5 rounded-xl bg-botanical-forest text-botanical-parchment border border-botanical-forest-mid flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-botanical-amber" />
            <h4 className="font-serif text-sm font-semibold text-botanical-parchment">
              Responsible Ethnopharmacology & Preclinical Research Boundary
            </h4>
          </div>
          <p className="text-xs text-botanical-sage-light/85 max-w-2xl leading-relaxed">
            AYURGRAPH-X is an exploratory hypothesis-generation environment. Traditional knowledge is attributed to classical texts and communities, sensitive wild species coordinates are protected, and predictions never claim clinical efficacy or medical advice.
          </p>
        </div>
        <Link
          href="/evidencetrust"
          className="shrink-0 px-3 py-1.5 rounded bg-botanical-forest-light border border-botanical-forest-mid text-xs text-botanical-parchment hover:bg-botanical-forest-mid transition-colors"
        >
          View Evidence Licences
        </Link>
      </section>
    </div>
  );
}
