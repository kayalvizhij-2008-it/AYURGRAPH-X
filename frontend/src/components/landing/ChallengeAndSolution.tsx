"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { BookOpen, FlaskConical, Globe2, ArrowRight, Layers, ShieldCheck, Network, Sparkles } from "lucide-react";

const ParticleEngine = dynamic(() => import("@/components/3d/ParticleEngine"), {
  ssr: false,
});

const GAP_PANELS = [
  {
    number: "01",
    title: "Traditional Knowledge",
    icon: BookOpen,
    summary:
      "Medicinal knowledge is distributed across traditional texts, ethnobotanical records and independent research sources.",
    detail:
      "Classical treatises such as Charaka Samhita and Sushruta Samhita record plant parts, preparations, and multilingual vernacular names without standardized chemical or genomic identifiers.",
    artifactTag: "Charaka Samhita • Vernacular Taxa • Plant Parts",
  },
  {
    number: "02",
    title: "Molecular Science",
    icon: FlaskConical,
    summary:
      "Chemical structures, experimental bioactivity, molecular targets and biological pathways are stored in separate scientific resources.",
    detail:
      "SMILES strings live in PubChem, quantitative IC50/Ki measurements reside in ChEMBL, pathway cascades are indexed in Reactome, and assay caveats sit buried in PubMed abstracts.",
    artifactTag: "PubChem CID • ChEMBL Bioassays • Reactome IDs",
  },
  {
    number: "03",
    title: "Biodiversity",
    icon: Globe2,
    summary:
      "Species identity, geographical occurrence and conservation intelligence are often disconnected from medicinal plant research workflows.",
    detail:
      "Without taxonomic synonym resolution and IUCN conservation context, computational screening can overlook endangered wild species or harvest pressure risks.",
    artifactTag: "GBIF Occurrences • Kew POWO • IUCN Categories",
  },
];

const SOLUTION_PILLARS = [
  {
    index: "01",
    title: "Traditional Knowledge Intelligence",
    desc: "Preserves multilingual vernacular nomenclature, plant part specificity, and classical formulation context with explicit cultural attribution.",
    icon: BookOpen,
  },
  {
    index: "02",
    title: "Molecular Evidence Integration",
    desc: "Links normalized phytochemical structures to curated bioassay metrics, protein targets, and Reactome/KEGG pathway cascades.",
    icon: FlaskConical,
  },
  {
    index: "03",
    title: "Explainable Research Discovery",
    desc: "Separates direct experimental measurements from computational inference across a six-tier provenance framework with contradiction alerts.",
    icon: Layers,
  },
  {
    index: "04",
    title: "Biodiversity-Conscious Investigation",
    desc: "Integrates occurrence records and conservation status while fuzzing sensitive coordinates to protect vulnerable wild medicinal flora.",
    icon: ShieldCheck,
  },
];

export default function ChallengeAndSolution() {
  const [unified, setUnified] = useState(true);

  return (
    <>
      {/* SECTION 02 — THE SCIENTIFIC CHALLENGE */}
      <section
        id="discover"
        className="bg-[#FBF9F4] text-[#151D19] py-20 sm:py-28 border-t border-[#DFD5C0]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="max-w-3xl space-y-4">
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C8833E] font-medium">
              THE RESEARCH GAP
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#0E281D] leading-[1.08]">
              Valuable knowledge. Disconnected evidence.
            </h2>
          </div>

          {/* Three Editorial Visual Panels */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {GAP_PANELS.map((panel, idx) => {
              const Icon = panel.icon;
              return (
                <motion.article
                  key={panel.number}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.5, delay: idx * 0.08 }}
                  className="p-7 rounded-2xl bg-[#F5F0E6] border border-[#DFD5C0] flex flex-col justify-between gap-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-[#9E6024] font-semibold">
                        DOMAIN {panel.number}
                      </span>
                      <div className="w-9 h-9 rounded-lg bg-[#0E281D] text-[#C8833E] flex items-center justify-center">
                        <Icon className="w-4 h-4" strokeWidth={1.6} />
                      </div>
                    </div>
                    <h3 className="font-serif text-2xl font-semibold text-[#0E281D]">
                      {panel.title}
                    </h3>
                    <p className="text-sm text-[#151D19] leading-relaxed font-medium">
                      {panel.summary}
                    </p>
                    <p className="text-xs text-[#5A6560] leading-relaxed">
                      {panel.detail}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-[#DFD5C0] font-mono text-[10px] tracking-wider text-[#5D7A68]">
                    {panel.artifactTag}
                  </div>
                </motion.article>
              );
            })}
          </div>

          {/* Visual Fragmentation-to-Network Illustration */}
          <div className="rounded-2xl bg-[#0E281D] text-[#F7F5EE] border border-[#153A2A] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C8833E]">
                  Evidence Convergence Simulation
                </div>
                <p className="text-xs sm:text-sm text-[#A7B5AA] mt-1">
                  Toggle between isolated disciplinary silos and the unified AYURGRAPH-X provenance graph.
                </p>
              </div>
              <div className="inline-flex rounded-lg bg-[#091A13] p-1 border border-[#8BA794]/25 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setUnified(false)}
                  className={`px-3 py-1.5 rounded-md font-mono text-[11px] transition-colors ${
                    !unified ? "bg-[#C8833E] text-[#091A13] font-semibold" : "text-[#A7B5AA] hover:text-[#F7F5EE]"
                  }`}
                >
                  Fragmented Silos
                </button>
                <button
                  type="button"
                  onClick={() => setUnified(true)}
                  className={`px-3 py-1.5 rounded-md font-mono text-[11px] transition-colors ${
                    unified ? "bg-[#C8833E] text-[#091A13] font-semibold" : "text-[#A7B5AA] hover:text-[#F7F5EE]"
                  }`}
                >
                  Connected Graph
                </button>
              </div>
            </div>

            <div className="relative rounded-xl bg-[#091A13] border border-[#8BA794]/15 p-4 sm:p-6 overflow-hidden">
              <svg viewBox="0 0 900 230" className="w-full h-auto" role="img" aria-label="Diagram illustrating fragmented knowledge fragments converging into a connected graph">
                {/* Edges only visible when unified */}
                <g
                  style={{
                    opacity: unified ? 1 : 0.08,
                    transition: "opacity 0.5s ease",
                  }}
                >
                  <path d="M135,55 C235,55 245,115 450,115" stroke="#C8833E" strokeWidth="1.6" fill="none" strokeDasharray={unified ? "none" : "4,4"} />
                  <path d="M135,115 L450,115" stroke="#8BA794" strokeWidth="1.6" fill="none" />
                  <path d="M135,175 C235,175 245,115 450,115" stroke="#5D7A68" strokeWidth="1.6" fill="none" />
                  <path d="M450,115 C645,115 660,55 765,55" stroke="#C8833E" strokeWidth="1.6" fill="none" />
                  <path d="M450,115 L765,115" stroke="#8BA794" strokeWidth="1.6" fill="none" />
                  <path d="M450,115 C645,115 660,175 765,175" stroke="#5D7A68" strokeWidth="1.6" fill="none" />
                </g>

                {/* Left Fragments */}
                {[
                  { y: 55, title: "Charaka Samhita", sub: "Medhya Rasayana", offsetX: unified ? 0 : -24, offsetY: unified ? 0 : -12 },
                  { y: 115, title: "Withania somnifera", sub: "POWO: 821634-1", offsetX: unified ? 0 : -10, offsetY: 0 },
                  { y: 175, title: "GBIF Occurrences", sub: "IUCN: LC • Range", offsetX: unified ? 0 : -28, offsetY: unified ? 0 : 12 },
                ].map((node) => (
                  <g
                    key={node.title}
                    style={{
                      transform: `translate(${node.offsetX}px, ${node.offsetY}px)`,
                      transition: "transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                  >
                    <rect x="40" y={node.y - 22} width="190" height="44" rx="8" fill="#0E281D" stroke="#8BA794" strokeOpacity="0.35" />
                    <text x="56" y={node.y - 3} fill="#F7F5EE" fontSize="12" fontFamily="serif" fontWeight="600">
                      {node.title}
                    </text>
                    <text x="56" y={node.y + 13} fill="#A7B5AA" fontSize="9.5" fontFamily="monospace">
                      {node.sub}
                    </text>
                  </g>
                ))}

                {/* Center Convergence Node */}
                <g
                  style={{
                    opacity: unified ? 1 : 0.3,
                    transform: unified ? "scale(1)" : "scale(0.92)",
                    transformOrigin: "450px 115px",
                    transition: "all 0.5s ease",
                  }}
                >
                  <circle cx="450" cy="115" r="52" fill="#153A2A" stroke="#C8833E" strokeWidth="1.5" />
                  <text x="450" y="110" textAnchor="middle" fill="#F7F5EE" fontSize="11.5" fontFamily="serif" fontWeight="700">
                    AYURGRAPH-X
                  </text>
                  <text x="450" y="126" textAnchor="middle" fill="#C8833E" fontSize="9" fontFamily="monospace">
                    {unified ? "PROVENANCE LINKED" : "DISCONNECTED"}
                  </text>
                </g>

                {/* Right Molecular / Pathway Fragments */}
                {[
                  { y: 55, title: "Withaferin A", sub: "PubChem CID: 265237", offsetX: unified ? 0 : 24, offsetY: unified ? 0 : -12 },
                  { y: 115, title: "NFKB1 / HSP90AA1", sub: "IC50 1.2 uM • Ki 240 nM", offsetX: unified ? 0 : 12, offsetY: 0 },
                  { y: 175, title: "Reactome R-HSA-5676594", sub: "PMID: 19800773", offsetX: unified ? 0 : 26, offsetY: unified ? 0 : 12 },
                ].map((node) => (
                  <g
                    key={node.title}
                    style={{
                      transform: `translate(${node.offsetX}px, ${node.offsetY}px)`,
                      transition: "transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                  >
                    <rect x="670" y={node.y - 22} width="195" height="44" rx="8" fill="#0E281D" stroke="#C8833E" strokeOpacity="0.4" />
                    <text x="686" y={node.y - 3} fill="#F7F5EE" fontSize="12" fontFamily="serif" fontWeight="600">
                      {node.title}
                    </text>
                    <text x="686" y={node.y + 13} fill="#A7B5AA" fontSize="9.5" fontFamily="monospace">
                      {node.sub}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            <p className="font-serif italic text-lg sm:text-2xl text-[#F7F5EE] pt-1 border-t border-[#8BA794]/15">
              &ldquo;The challenge is not the absence of knowledge. It is the absence of meaningful connections between evidence.&rdquo;
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 03 — THE AYURGRAPH-X SOLUTION */}
      <section
        id="methodology"
        className="relative bg-[#0E281D] text-[#F7F5EE] py-20 sm:py-28 overflow-hidden border-t border-[#8BA794]/15"
      >
        <div className="absolute inset-0 pointer-events-none opacity-45">
          <ParticleEngine mode="network" count={58} intensity={0.75} className="w-full h-full" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="max-w-3xl space-y-4">
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C8833E] font-medium">
              OUR APPROACH
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#F7F5EE] leading-[1.08]">
              From fragmented knowledge to connected discovery.
            </h2>
          </div>

          {/* Left -> Centre -> Right Visual Transformation */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* LEFT: Fragmented Inputs */}
            <div className="lg:col-span-4 p-6 rounded-2xl bg-[#091A13]/90 border border-[#8BA794]/20 space-y-4">
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#A7B5AA]">
                01 / Source Records
              </div>
              <h3 className="font-serif text-xl font-semibold text-[#F7F5EE]">
                Heterogeneous Evidence Inputs
              </h3>
              <ul className="space-y-2.5 text-xs text-[#A7B5AA]">
                {[
                  "Traditional pharmacopeia texts & plant-part records",
                  "Botanical taxonomy & synonym tables",
                  "Phytochemical structures & bioassay constants",
                  "Peer-reviewed biomedical literature abstracts",
                  "GBIF geographic occurrence & IUCN status records",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#0E281D]/70 border border-[#8BA794]/15">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#8BA794] mt-1.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* CENTRE: AYURGRAPH-X Engine */}
            <div className="lg:col-span-4 p-6 rounded-2xl bg-[#153A2A] border border-[#C8833E]/45 flex flex-col justify-between space-y-5 relative">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#C8833E]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>02 / Intelligence Engine</span>
                </div>
                <h3 className="font-serif text-2xl font-semibold text-[#F7F5EE]">
                  AYURGRAPH-X Scientific Engine
                </h3>
                <p className="text-xs text-[#F7F5EE]/85 leading-relaxed">
                  Normalizes botanical taxa, chemical CIDs, and protein identifiers into a provenance-audited NetworkX knowledge graph with explicit evidence tiers.
                </p>
              </div>

              <div className="space-y-2 font-mono text-[11px]">
                <div className="flex items-center justify-between p-2.5 rounded bg-[#091A13]/75 border border-[#8BA794]/20">
                  <span className="text-[#A7B5AA]">Identifier Normalization</span>
                  <span className="text-[#C8833E]">POWO / CID / UniProt</span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded bg-[#091A13]/75 border border-[#8BA794]/20">
                  <span className="text-[#A7B5AA]">Graph Topology</span>
                  <span className="text-[#8BA794]">NetworkX + Cytoscape</span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded bg-[#091A13]/75 border border-[#8BA794]/20">
                  <span className="text-[#A7B5AA]">Evidence Governance</span>
                  <span className="text-[#C8833E]">6-Tier Provenance</span>
                </div>
              </div>

              <div className="hidden lg:flex items-center justify-between text-[10px] font-mono text-[#C8833E] pt-1">
                <span>Ingests Curated Sources</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>

            {/* RIGHT: Interconnected Ecosystem */}
            <div className="lg:col-span-4 p-6 rounded-2xl bg-[#091A13]/90 border border-[#8BA794]/20 space-y-4">
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#8BA794]">
                03 / Connected Output
              </div>
              <h3 className="font-serif text-xl font-semibold text-[#F7F5EE]">
                Explainable Discovery Ecosystem
              </h3>
              <div className="space-y-2.5 text-xs text-[#A7B5AA]">
                {[
                  { label: "8-Stage Evidence Chains", meta: "Traceable links" },
                  { label: "Multi-Target Bioactivity Maps", meta: "IC50 / Ki / EC50" },
                  { label: "Contradiction & PAINS Audits", meta: "Transparent caveats" },
                  { label: "Polyherbal Sensitivity Matrix", meta: "Remove-one impact" },
                  { label: "Exportable Research Dossiers", meta: "JSON & Printable" },
                ].map((out) => (
                  <div
                    key={out.label}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[#0E281D]/70 border border-[#8BA794]/15"
                  >
                    <span className="text-[#F7F5EE] font-medium flex items-center gap-2">
                      <Network className="w-3.5 h-3.5 text-[#C8833E] shrink-0" />
                      <span>{out.label}</span>
                    </span>
                    <span className="font-mono text-[10px] text-[#8BA794] shrink-0">{out.meta}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Four Key Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-2">
            {SOLUTION_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.index}
                  className="p-6 rounded-xl bg-[#091A13]/85 border border-[#8BA794]/20 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-[#C8833E]">{pillar.index}</span>
                    <Icon className="w-4 h-4 text-[#8BA794]" strokeWidth={1.6} />
                  </div>
                  <h4 className="font-serif text-xl font-semibold text-[#F7F5EE] leading-snug">
                    {pillar.title}
                  </h4>
                  <p className="text-xs text-[#A7B5AA] leading-relaxed">{pillar.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
