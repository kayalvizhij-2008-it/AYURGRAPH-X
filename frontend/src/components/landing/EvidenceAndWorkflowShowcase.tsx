"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { FileCheck2, ArrowRight, ExternalLink, ShieldCheck } from "lucide-react";
import { EVIDENCE_PYRAMID_TIERS } from "@/lib/landingData";

const WORKFLOW_STAGES = [
  {
    step: "01",
    title: "Collect scientific and traditional knowledge",
    detail: "Ingest classical Ayurvedic treatises, ethnobotanical monographs, and biomedical literature abstracts with original attribution.",
  },
  {
    step: "02",
    title: "Normalize botanical and chemical identifiers",
    detail: "Resolve synonyms via Kew POWO/GBIF keys and standardize phytochemical structures to PubChem CIDs, SMILES, and ChEMBL IDs.",
  },
  {
    step: "03",
    title: "Construct the interconnected knowledge graph",
    detail: "Build a multi-relational NetworkX topology linking traditional indications, plant parts, bioactives, targets, and Reactome pathways.",
  },
  {
    step: "04",
    title: "Inspect source evidence and provenance",
    detail: "Classify every relationship into six explicit evidence tiers with assay conditions, dates, licences, and contradiction warnings.",
  },
  {
    step: "05",
    title: "Prioritize explainable research hypotheses",
    detail: "Score candidate preclinical research questions transparently across six weighted criteria including PAINS and limitation penalties.",
  },
  {
    step: "06",
    title: "Generate research dossiers and visualizations",
    detail: "Export auditable JSON and printable scientific dossiers alongside interactive 3D conformers, Cytoscape networks, and biodiversity maps.",
  },
];

export default function EvidenceAndWorkflowShowcase() {
  const [selectedTier, setSelectedTier] = useState<number>(1);
  const [activeWorkflowIdx, setActiveWorkflowIdx] = useState<number>(0);

  const activeTierData =
    EVIDENCE_PYRAMID_TIERS.find((t) => t.tier === selectedTier) || EVIDENCE_PYRAMID_TIERS[0];

  return (
    <>
      {/* SECTION 10 — EVIDENCE TRUST */}
      <section
        id="evidence-trust"
        className="bg-[#FBF9F4] text-[#151D19] py-20 sm:py-28 border-t border-[#DFD5C0]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-4">
              <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9E6024] font-medium">
                EVIDENCETRUST PROVENANCE LAYER
              </div>
              <h2 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#0E281D] leading-[1.08]">
                Not every scientific relationship carries the same evidence.
              </h2>
              <p className="text-sm text-[#5A6560] leading-relaxed">
                AYURGRAPH-X separates direct experimental assay measurements from curated records, computational predictions, and unverified hypotheses. Select any tier in the pyramid to audit its provenance criteria.
              </p>
            </div>

            <Link
              href="/evidencetrust"
              className="self-start lg:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0E281D] hover:bg-[#153A2A] text-[#FBF9F4] text-xs font-semibold tracking-wide transition-colors"
            >
              <FileCheck2 className="w-4 h-4 text-[#C8833E]" />
              <span>EXPLORE EVIDENCETRUST</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left: Interactive Six-Layer Evidence Pyramid */}
            <div className="lg:col-span-6 p-6 sm:p-8 rounded-2xl bg-[#091A13] border border-[#8BA794]/25 space-y-2.5">
              <div className="flex items-center justify-between pb-3 mb-2 border-b border-[#8BA794]/15">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C8833E]">
                  6-Tier Evidence Hierarchy
                </span>
                <span className="font-mono text-[10px] text-[#A7B5AA]">Click tier to inspect</span>
              </div>

              <div className="flex flex-col items-center space-y-2 py-2">
                {EVIDENCE_PYRAMID_TIERS.map((tier, idx) => {
                  const isSelected = tier.tier === selectedTier;
                  const widthPct = 52 + idx * 9.5; // 52% top apex -> 99.5% wide base
                  return (
                    <button
                      key={tier.tier}
                      type="button"
                      onClick={() => setSelectedTier(tier.tier)}
                      style={{ width: `${widthPct}%` }}
                      className={`py-3 px-4 rounded-xl border text-left transition-[background-color,border-color,transform] duration-200 flex items-center justify-between gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8833E] ${
                        isSelected
                          ? "bg-[#C8833E] border-[#F7F5EE] text-[#091A13] shadow-[0_8px_24px_rgba(200,131,62,0.28)] scale-[1.02]"
                          : "bg-[#0E281D] border-[#8BA794]/30 text-[#F7F5EE] hover:border-[#C8833E]/60 hover:bg-[#153A2A]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div
                          className={`font-mono text-[9.5px] uppercase tracking-wider ${
                            isSelected ? "text-[#091A13]/80 font-bold" : "text-[#C8833E]"
                          }`}
                        >
                          Tier {tier.tier}
                        </div>
                        <div className="font-serif text-sm sm:text-base font-semibold truncate">
                          {tier.title}
                        </div>
                      </div>
                      <span
                        className={`font-mono text-[10px] shrink-0 px-2 py-0.5 rounded ${
                          isSelected
                            ? "bg-[#091A13]/15 text-[#091A13] font-semibold"
                            : "bg-[#091A13] text-[#8BA794]"
                        }`}
                      >
                        {tier.tier <= 3 ? "Empirical" : tier.tier === 4 ? "In Silico" : "Candidate"}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-[#8BA794]/15 font-mono text-[10px] text-[#A7B5AA] text-center">
                Different evidence types are never collapsed into a single deceptive confidence score.
              </div>
            </div>

            {/* Right: Tier Provenance & Verification Details */}
            <div className="lg:col-span-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTierData.tier}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                  className="rounded-2xl bg-[#F5F0E6] border border-[#DFD5C0] p-6 sm:p-8 space-y-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#DFD5C0]">
                    <span className="font-mono text-[10px] uppercase tracking-wider px-2.5 py-1 rounded bg-[#0E281D] text-[#C8833E] font-semibold">
                      {activeTierData.grade}
                    </span>
                    <span className="font-mono text-[11px] text-[#5D7A68] font-medium">
                      {activeTierData.verificationStatus}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#0E281D]">
                      {activeTierData.title}
                    </h3>
                    <p className="text-sm text-[#232D28] mt-2 leading-relaxed">
                      {activeTierData.explanation}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FBF9F4] border border-[#DFD5C0] space-y-1.5">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#9E6024] font-semibold">
                      Sample Record &amp; Provenance
                    </div>
                    <p className="text-xs text-[#0E281D] font-medium leading-relaxed">
                      {activeTierData.provenanceExample}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-[#0E281D] text-[#F7F5EE]">
                    <div>
                      <div className="font-mono text-[10px] uppercase text-[#A7B5AA]">
                        Relevant Source
                      </div>
                      <div className="text-xs font-semibold text-[#F7F5EE] mt-0.5">
                        {activeTierData.sourceName}
                      </div>
                    </div>
                    {activeTierData.sourceUrl && (
                      activeTierData.sourceUrl.startsWith("/") ? (
                        <Link
                          href={activeTierData.sourceUrl}
                          className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#C8833E] hover:underline shrink-0"
                        >
                          <span>Inspect Module</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      ) : (
                        <a
                          href={activeTierData.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#C8833E] hover:underline shrink-0"
                        >
                          <span>Verify Source</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )
                    )}
                  </div>

                  <div className="flex items-start gap-2 text-xs text-[#5A6560]">
                    <ShieldCheck className="w-4 h-4 text-[#C8833E] shrink-0 mt-0.5" />
                    <span>
                      <strong>Scientific Caveat:</strong> {activeTierData.caveat}
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 11 — HOW IT WORKS */}
      <section
        id="how-it-works"
        className="bg-[#0E281D] text-[#F7F5EE] py-20 sm:py-28 border-t border-[#8BA794]/15"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl space-y-4">
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C8833E]">
              PIPELINE ARCHITECTURE
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#F7F5EE] leading-[1.08]">
              A transparent journey from data to discovery.
            </h2>
            <p className="text-sm text-[#A7B5AA] leading-relaxed">
              Six deterministic stages trace how unstandardized records become auditable research hypotheses.
            </p>
          </div>

          {/* Animated Directional Workflow Diagram */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 relative">
            {WORKFLOW_STAGES.map((wf, idx) => {
              const isActive = idx === activeWorkflowIdx;
              return (
                <button
                  key={wf.step}
                  type="button"
                  onClick={() => setActiveWorkflowIdx(idx)}
                  onMouseEnter={() => setActiveWorkflowIdx(idx)}
                  className={`text-left p-6 rounded-2xl border transition-[background-color,border-color,transform] duration-200 flex flex-col justify-between gap-5 relative focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8833E] ${
                    isActive
                      ? "bg-[#153A2A] border-[#C8833E] -translate-y-0.5"
                      : "bg-[#091A13]/90 border-[#8BA794]/20 hover:border-[#8BA794]/45"
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-mono text-xs px-2.5 py-1 rounded ${
                          isActive
                            ? "bg-[#C8833E] text-[#091A13] font-semibold"
                            : "bg-[#0E281D] text-[#C8833E] border border-[#8BA794]/20"
                        }`}
                      >
                        STAGE {wf.step}
                      </span>
                      {idx < WORKFLOW_STAGES.length - 1 && (
                        <span className="font-mono text-[10px] text-[#8BA794] flex items-center gap-1">
                          <span>Next</span>
                          <ArrowRight className="w-3 h-3 text-[#C8833E]" />
                        </span>
                      )}
                    </div>
                    <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#F7F5EE] leading-snug">
                      {wf.title}
                    </h3>
                  </div>

                  <p className="text-xs text-[#A7B5AA] leading-relaxed">{wf.detail}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
