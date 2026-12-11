"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ExternalLink, CheckCircle2, Info } from "lucide-react";
import { API_BASE } from "@/lib/api";
import { PATHWAY_CASE_STUDIES, PathwayCaseStudy, IntegrationStatus } from "@/lib/landingData";

const ParticleEngine = dynamic(() => import("@/components/3d/ParticleEngine"), {
  ssr: false,
});

export default function PathwayShowcase() {
  const [selectedCaseId, setSelectedCaseId] = useState<string>("ashwagandha");
  const [selectedStageIdx, setSelectedStageIdx] = useState<number>(3); // Default highlight Phytochemical (Withaferin A)
  const [liveStatus, setLiveStatus] = useState<IntegrationStatus>("VERIFIED SAMPLE");
  const [liveTitle, setLiveTitle] = useState<string | null>(null);
  const [liveConfidence, setLiveConfidence] = useState<string | null>(null);

  const activeCase: PathwayCaseStudy =
    PATHWAY_CASE_STUDIES.find((c) => c.id === selectedCaseId) || PATHWAY_CASE_STUDIES[0];

  useEffect(() => {
    const controller = new AbortController();
    fetch(
      `${API_BASE}/graph/pathway?plant_id=${activeCase.plant_id}&disease_id=${activeCase.disease_id}`,
      { signal: controller.signal }
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.steps) && data.steps.length === 8) {
          setLiveStatus("LIVE");
          setLiveTitle(data.title);
          setLiveConfidence(data.overall_confidence);
        }
      })
      .catch(() => {
        setLiveStatus("VERIFIED SAMPLE");
      });
    return () => controller.abort();
  }, [activeCase.plant_id, activeCase.disease_id]);

  const activeStage = activeCase.stages[selectedStageIdx] || activeCase.stages[0];

  return (
    <section
      id="pathway"
      className="relative bg-[#091A13] text-[#F7F5EE] py-20 sm:py-28 overflow-hidden border-t border-[#8BA794]/15"
    >
      {/* Discovery Flow Particle Background */}
      <div className="absolute inset-0 pointer-events-none opacity-45">
        <ParticleEngine mode="discovery" count={64} intensity={0.85} className="w-full h-full" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header & Case Study Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-4">
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C8833E]">
              SIGNATURE EVIDENCE-TO-DISCOVERY PATHWAY
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#F7F5EE] leading-[1.08]">
              Every discovery begins with a connection.
            </h2>
            <p className="text-sm text-[#A7B5AA] leading-relaxed">
              Select any stage below to inspect the provenance, scientific identifiers, and evidence classification linking ethnobotanical records to preclinical molecular hypotheses.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="inline-flex rounded-lg bg-[#0E281D] p-1 border border-[#8BA794]/25">
              {PATHWAY_CASE_STUDIES.map((cs) => (
                <button
                  key={cs.id}
                  type="button"
                  onClick={() => {
                    setSelectedCaseId(cs.id);
                    setSelectedStageIdx(3);
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    selectedCaseId === cs.id
                      ? "bg-[#C8833E] text-[#091A13] font-semibold"
                      : "text-[#A7B5AA] hover:text-[#F7F5EE]"
                  }`}
                >
                  {cs.id === "ashwagandha" ? "Withania somnifera" : "Curcuma longa"}
                </button>
              ))}
            </div>
            <span className="font-mono text-[10px] px-2.5 py-1.5 rounded bg-[#0E281D] border border-[#8BA794]/25 text-[#8BA794] self-start sm:self-auto">
              {liveStatus}
            </span>
          </div>
        </div>

        {/* Desktop Horizontal 8-Stage Interactive Pathway */}
        <div className="hidden lg:block relative">
          {/* Animated Connecting SVG Track Behind Nodes */}
          <div className="absolute top-8 left-8 right-8 h-0.5 pointer-events-none" aria-hidden="true">
            <div className="w-full h-full bg-[#8BA794]/20 relative overflow-hidden">
              <div
                className="h-full bg-[#C8833E] transition-all duration-500 ease-out"
                style={{ width: `${((selectedStageIdx + 1) / 8) * 100}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-8 gap-3 relative z-10">
            {activeCase.stages.map((stage, idx) => {
              const isSelected = idx === selectedStageIdx;
              const isPassed = idx <= selectedStageIdx;
              return (
                <button
                  key={stage.code}
                  type="button"
                  onClick={() => setSelectedStageIdx(idx)}
                  className={`group text-left p-3.5 rounded-xl border transition-[background-color,border-color,transform] duration-200 flex flex-col justify-between min-h-[152px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8833E] ${
                    isSelected
                      ? "bg-[#153A2A] border-[#C8833E] -translate-y-1 shadow-[0_14px_30px_rgba(0,0,0,0.35)]"
                      : isPassed
                      ? "bg-[#0E281D] border-[#8BA794]/40 hover:border-[#C8833E]/60"
                      : "bg-[#0E281D]/65 border-[#8BA794]/20 hover:border-[#8BA794]/45"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center font-mono text-[10px] font-semibold border ${
                          isSelected
                            ? "bg-[#C8833E] text-[#091A13] border-[#C8833E]"
                            : isPassed
                            ? "bg-[#091A13] text-[#C8833E] border-[#C8833E]/50"
                            : "bg-[#091A13] text-[#8BA794] border-[#8BA794]/30"
                        }`}
                      >
                        {stage.code}
                      </span>
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isSelected ? "bg-[#C8833E]" : "bg-[#5D7A68]/50"
                        }`}
                      />
                    </div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#C8833E]">
                      {stage.stage_name}
                    </div>
                    <div className="font-serif text-sm font-semibold text-[#F7F5EE] mt-1 leading-snug line-clamp-2">
                      {stage.entity_name}
                    </div>
                  </div>
                  <div className="pt-2 mt-2 border-t border-[#8BA794]/15 font-mono text-[9px] text-[#A7B5AA] truncate">
                    {stage.entity_type}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile & Tablet Interactive Vertical Timeline */}
        <div className="lg:hidden relative pl-6 border-l border-[#8BA794]/25 space-y-3">
          {activeCase.stages.map((stage, idx) => {
            const isSelected = idx === selectedStageIdx;
            return (
              <button
                key={stage.code}
                type="button"
                onClick={() => setSelectedStageIdx(idx)}
                className={`w-full text-left p-4 rounded-xl border relative transition-colors ${
                  isSelected
                    ? "bg-[#153A2A] border-[#C8833E]"
                    : "bg-[#0E281D]/80 border-[#8BA794]/20"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute -left-[31px] top-5 w-3.5 h-3.5 rounded-full border-2 ${
                    isSelected
                      ? "bg-[#C8833E] border-[#F7F5EE]"
                      : "bg-[#091A13] border-[#8BA794]/50"
                  }`}
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#C8833E]">
                    Stage {stage.code} • {stage.stage_name}
                  </span>
                  <span className="font-mono text-[10px] text-[#A7B5AA]">{stage.entity_type}</span>
                </div>
                <div className="font-serif text-lg font-semibold text-[#F7F5EE] mt-1">
                  {stage.entity_name}
                </div>
              </button>
            );
          })}
        </div>

        {/* Stage-Specific Scientific Detail Panel */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeCase.id}-${activeStage.code}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="rounded-2xl bg-[#FBF9F4] text-[#151D19] border border-[#DFD5C0] p-6 sm:p-8 shadow-2xl"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-[10px] uppercase tracking-widest px-2.5 py-1 rounded bg-[#0E281D] text-[#C8833E] font-semibold">
                    Stage {activeStage.code} — {activeStage.stage_name}
                  </span>
                  <span className="font-mono text-[10px] px-2.5 py-1 rounded bg-[#F5F0E6] border border-[#DFD5C0] text-[#5D7A68]">
                    {activeStage.evidence_classification}
                  </span>
                </div>

                <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#0E281D]">
                  {activeStage.entity_name}
                </h3>

                <p className="text-sm text-[#232D28] leading-relaxed">
                  {activeStage.summary}
                </p>

                <div className="p-4 rounded-xl bg-[#F5F0E6] border border-[#DFD5C0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#5A6560]">
                      Traceable Source / Citation
                    </div>
                    <div className="text-xs font-medium text-[#0E281D] mt-0.5">
                      {activeStage.citation}
                    </div>
                  </div>
                  {activeStage.citation_url && (
                    <a
                      href={activeStage.citation_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#9E6024] hover:text-[#0E281D] shrink-0"
                    >
                      <span>Open Record</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#5A6560]">
                  Scientific Metadata & Identifiers
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {Object.entries(activeStage.metadata).map(([k, v]) => (
                    <div
                      key={k}
                      className="p-3 rounded-lg bg-[#F5F0E6] border border-[#DFD5C0]"
                    >
                      <div className="font-mono text-[10px] uppercase text-[#5A6560]">{k}</div>
                      <div className="text-xs font-semibold text-[#0E281D] mt-0.5 break-words">
                        {String(v)}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#DFD5C0]">
                  <div className="flex items-center gap-1.5 text-[11px] text-[#5D7A68]">
                    <Info className="w-3.5 h-3.5 text-[#C8833E] shrink-0" />
                    <span>{liveConfidence || activeCase.overall_confidence}</span>
                  </div>
                  <Link
                    href={`/pathway?plant=${activeCase.plant_id}&disease=${activeCase.disease_id}`}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0E281D] hover:bg-[#153A2A] text-[#FBF9F4] text-xs font-semibold transition-colors"
                  >
                    <span>Open Full {liveTitle ? "Live " : ""}Pathway Explorer</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#C8833E]" />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Honest Preclinical Notice */}
        <div className="flex items-center gap-2 text-xs text-[#A7B5AA]">
          <CheckCircle2 className="w-4 h-4 text-[#C8833E] shrink-0" />
          <span>
            Sample journey built strictly from verified dataset entries (Withania somnifera • Withaferin A • PMID: 19800773). No simulated clinical efficacy.
          </span>
        </div>
      </div>
    </section>
  );
}
