"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ExternalLink,
  ArrowRight,
  ShieldCheck,
  Database,
  Microscope,
  Cpu,
  GraduationCap,
  FlaskConical,
  Globe2,
  BookOpen,
} from "lucide-react";

function GitHubMark({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}
import { DATA_SOURCES_REGISTRY, IntegrationStatus } from "@/lib/landingData";
import AyurGraphLogo from "@/components/AyurGraphLogo";
import MagneticAction from "@/components/landing/MagneticAction";

interface FoundationAndImpactShowcaseProps {
  sourceStatuses: Record<string, IntegrationStatus>;
}

const RESEARCH_AUDIENCES = [
  {
    id: "pharmacognosy",
    title: "Pharmacognosy Researchers",
    icon: Microscope,
    useCase:
      "Resolve classical Ayurvedic plant-part records (such as Withania somnifera dried root vs leaf) directly to isolated marker compounds and authentic PubChem CIDs.",
    route: "/phytodiscover",
    routeLabel: "Open PhytoDiscover",
  },
  {
    id: "compbio",
    title: "Computational Biology Researchers",
    icon: Cpu,
    useCase:
      "Inspect NetworkX multi-relational topologies, ChEMBL Ki/IC50 bioassay links, and multi-factor explainable hypothesis scores with explicit PAINS contradiction penalties.",
    route: "/ethnograph",
    routeLabel: "Open EthnoGraph",
  },
  {
    id: "academic",
    title: "Academic & University Research Teams",
    icon: BookOpen,
    useCase:
      "Curate PubMed abstracts in Knowledge Miner with Accept, Reject, and Correct verification loops and export JSON or printable research dossiers.",
    route: "/miner",
    routeLabel: "Open Knowledge Miner",
  },
  {
    id: "pharma",
    title: "Pharmaceutical Natural-Product R&D Teams",
    icon: FlaskConical,
    useCase:
      "Perform remove-one-ingredient sensitivity analysis on polyherbal preparations such as Triphala Churna to prioritize constituent scaffolds before wet-lab assays.",
    route: "/formulalab",
    routeLabel: "Open FormulaLab",
  },
  {
    id: "conservation",
    title: "Biodiversity & Conservation Scientists",
    icon: Globe2,
    useCase:
      "Examine GBIF occurrence basins, IUCN threat categories, and cultivation-first advisories under sensitive-coordinate protection rules.",
    route: "/bioguard",
    routeLabel: "Open BioGuard",
  },
  {
    id: "scholars",
    title: "Students & Research Scholars",
    icon: GraduationCap,
    useCase:
      "Trace 3,000-year historical botanical literature chronologies in TimeLens alongside 6-tier evidence audits to understand scientific provenance standards.",
    route: "/timelens",
    routeLabel: "Open TimeLens",
  },
];

const ETHICS_PRINCIPLES = [
  {
    title: "Traditional Knowledge Attribution",
    desc: "Explicitly credits classical Ayurveda, Siddha, and regional pharmacopeias as biocultural heritage.",
  },
  {
    title: "Protection Against Biopiracy",
    desc: "Disclaims exclusive patent or ownership claims over documented traditional botanical practices.",
  },
  {
    title: "Biodiversity Conservation",
    desc: "Promotes cultivation-first sourcing and generalizes sensitive coordinates for vulnerable species.",
  },
  {
    title: "Data Licence Compliance",
    desc: "Displays clear attribution terms across CC0, CC BY 4.0, CC BY-SA 3.0, and CC BY-NC-ND 4.0 sources.",
  },
  {
    title: "Evidence Provenance",
    desc: "Maintains unbroken source links from classical text or PMID through molecular assay metrics.",
  },
  {
    title: "Human Verification",
    desc: "Machine-extracted literature candidates remain flagged until reviewed via Accept, Reject, or Correct.",
  },
  {
    title: "Responsible Hypothesis Generation",
    desc: "Explicitly flags PAINS interference alerts, bioavailability gaps, and missing human clinical trials.",
  },
];

function getStatusClasses(status: IntegrationStatus): string {
  switch (status) {
    case "LIVE":
      return "bg-emerald-950/90 text-emerald-300 border-emerald-500/40";
    case "CACHED":
      return "bg-[#153A2A] text-[#8BA794] border-[#8BA794]/40";
    case "VERIFIED SAMPLE":
      return "bg-[#091A13] text-[#C8833E] border-[#C8833E]/40";
    case "NOT CONNECTED":
    default:
      return "bg-[#091A13] text-[#A7B5AA] border-[#8BA794]/20";
  }
}

export default function FoundationAndImpactShowcase({
  sourceStatuses,
}: FoundationAndImpactShowcaseProps) {
  const [selectedAudienceId, setSelectedAudienceId] = useState<string>("pharmacognosy");
  const activeAudience =
    RESEARCH_AUDIENCES.find((a) => a.id === selectedAudienceId) || RESEARCH_AUDIENCES[0];

  return (
    <>
      {/* SECTION 12 — SCIENTIFIC DATA FOUNDATION */}
      <section
        id="data-sources"
        className="bg-[#F5F0E6] text-[#151D19] py-20 sm:py-28 border-t border-[#DFD5C0]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-4">
              <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9E6024] font-medium">
                SCIENTIFIC DATA FOUNDATION
              </div>
              <h2 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#0E281D] leading-[1.08]">
                Built upon interconnected scientific resources.
              </h2>
            </div>
            <div className="flex items-center gap-2 font-mono text-[10px] text-[#5A6560]">
              <Database className="w-3.5 h-3.5 text-[#C8833E]" />
              <span>Honest Integration Status: LIVE • CACHED • VERIFIED SAMPLE • NOT CONNECTED</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {DATA_SOURCES_REGISTRY.map((src) => {
              const status = sourceStatuses[src.id] || src.defaultStatus;
              return (
                <div
                  key={src.id}
                  className="p-5 rounded-2xl bg-[#FBF9F4] border border-[#DFD5C0] flex flex-col justify-between gap-5 shadow-specimen"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono text-[9.5px] px-2 py-0.5 rounded border font-semibold ${getStatusClasses(
                          status
                        )}`}
                      >
                        {status}
                      </span>
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Visit ${src.name}`}
                        className="text-[#5D7A68] hover:text-[#C8833E] transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>

                    <div>
                      <h3 className="font-serif text-xl font-semibold text-[#0E281D]">
                        {src.name}
                      </h3>
                      <div className="font-mono text-[10px] text-[#9E6024] mt-0.5">
                        {src.category}
                      </div>
                    </div>

                    <p className="text-xs text-[#5A6560] leading-relaxed">{src.description}</p>
                  </div>

                  <div className="pt-3 border-t border-[#DFD5C0] flex items-center justify-between font-mono text-[10px] text-[#5A6560]">
                    <span>{src.licence}</span>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#0E281D] hover:text-[#9E6024] font-medium"
                    >
                      Source
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 13 — RESEARCH APPLICATIONS */}
      <section
        id="applications"
        className="bg-[#0E281D] text-[#F7F5EE] py-20 sm:py-28 border-t border-[#8BA794]/15"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl space-y-4">
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C8833E]">
              RESEARCH PATHWAYS
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#F7F5EE] leading-[1.08]">
              Designed for people advancing scientific discovery.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5 space-y-2.5">
              {RESEARCH_AUDIENCES.map((aud, idx) => {
                const Icon = aud.icon;
                const active = aud.id === activeAudience.id;
                return (
                  <button
                    key={aud.id}
                    type="button"
                    onClick={() => setSelectedAudienceId(aud.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors flex items-center justify-between gap-3 ${
                      active
                        ? "bg-[#153A2A] border-[#C8833E] text-[#F7F5EE]"
                        : "bg-[#091A13]/80 border-[#8BA794]/20 text-[#A7B5AA] hover:text-[#F7F5EE] hover:border-[#8BA794]/40"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[10px] text-[#C8833E]">0{idx + 1}</span>
                      <Icon className="w-4 h-4 text-[#8BA794]" strokeWidth={1.6} />
                      <span className="font-serif text-lg font-medium">{aud.title}</span>
                    </div>
                    <ArrowRight className={`w-4 h-4 ${active ? "text-[#C8833E]" : "opacity-35"}`} />
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 rounded-2xl bg-[#FBF9F4] text-[#151D19] border border-[#DFD5C0] p-7 sm:p-10 flex flex-col justify-between gap-8">
              <div className="space-y-5">
                <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider px-2.5 py-1 rounded bg-[#0E281D] text-[#C8833E]">
                  <activeAudience.icon className="w-3.5 h-3.5" />
                  <span>Applied Research Workflow</span>
                </div>
                <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0E281D]">
                  {activeAudience.title}
                </h3>
                <p className="text-base text-[#232D28] leading-relaxed">
                  {activeAudience.useCase}
                </p>
              </div>

              <div className="pt-6 border-t border-[#DFD5C0] flex flex-wrap items-center justify-between gap-4">
                <span className="font-mono text-[11px] text-[#5A6560]">
                  Verified Module Destination: {activeAudience.route}
                </span>
                <Link
                  href={activeAudience.route}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0E281D] hover:bg-[#153A2A] text-[#FBF9F4] text-xs font-semibold transition-colors"
                >
                  <span>{activeAudience.routeLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#C8833E]" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 14 — ETHICS AND RESPONSIBLE DISCOVERY */}
      <section
        id="about"
        className="bg-[#FBF9F4] text-[#151D19] py-20 sm:py-28 border-t border-[#DFD5C0]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-3xl space-y-4">
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9E6024] font-medium">
              ETHICS &amp; GOVERNANCE
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#0E281D] leading-[1.08]">
              Scientific innovation with cultural responsibility.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {ETHICS_PRINCIPLES.map((item, idx) => (
              <div
                key={item.title}
                className="p-5 rounded-2xl bg-[#F5F0E6] border border-[#DFD5C0] space-y-2.5"
              >
                <div className="font-mono text-[10px] text-[#9E6024] font-semibold">
                  PRINCIPLE 0{idx + 1}
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#0E281D]">
                  {item.title}
                </h3>
                <p className="text-xs text-[#5A6560] leading-relaxed">{item.desc}</p>
              </div>
            ))}
            <div className="p-5 rounded-2xl bg-[#0E281D] text-[#F7F5EE] border border-[#153A2A] flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <ShieldCheck className="w-5 h-5 text-[#C8833E]" />
                <div className="font-serif text-xl font-semibold">Nagoya Governance</div>
                <p className="text-xs text-[#A7B5AA] leading-relaxed">
                  Review full access and benefit-sharing commitments and protected species rules.
                </p>
              </div>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent("ayurgraph:open-ethics"))}
                className="text-left font-mono text-[11px] text-[#C8833E] hover:underline"
              >
                Open Ethics Charter →
              </button>
            </div>
          </div>

          {/* Mandatory Research Disclaimer */}
          <div className="p-6 sm:p-8 rounded-2xl bg-[#091A13] text-[#F7F5EE] border border-[#C8833E]/35 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C8833E]">
                Scientific Research Boundary Disclaimer
              </div>
              <p className="text-sm sm:text-base text-[#F7F5EE] leading-relaxed max-w-4xl">
                AYURGRAPH-X is a scientific research and hypothesis-generation platform. Computational associations do not establish clinical efficacy, medical safety or treatment recommendations.
              </p>
            </div>
            <Link
              href="/evidencetrust"
              className="shrink-0 px-4 py-2.5 rounded-lg bg-[#0E281D] border border-[#8BA794]/30 hover:border-[#C8833E] text-xs font-medium text-[#F7F5EE] transition-colors"
            >
              Inspect Audit Ledger
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 15 — FINAL CTA */}
      <section className="relative bg-[#091A13] text-[#F7F5EE] py-24 sm:py-32 overflow-hidden border-t border-[#8BA794]/15">
        {/* Subtle Botanical Macro Leaf Venation + Molecular Backdrop */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 480"
          className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
          preserveAspectRatio="xMidYMid slice"
        >
          <path
            d="M-50 440 C260 320, 560 220, 1250 40"
            stroke="#5D7A68"
            strokeWidth="2.5"
            fill="none"
          />
          <path d="M180 365 C290 250, 390 175, 520 120" stroke="#8BA794" strokeWidth="1.2" fill="none" />
          <path d="M410 290 C540 210, 690 165, 860 140" stroke="#C8833E" strokeWidth="1.2" fill="none" />
          <path d="M680 210 C780 280, 910 340, 1090 390" stroke="#8BA794" strokeWidth="1.2" fill="none" />
          <circle cx="410" cy="290" r="6" fill="#C8833E" />
          <circle cx="680" cy="210" r="5" fill="#8BA794" />
          <circle cx="860" cy="140" r="4" fill="#C8833E" />
        </svg>

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C8833E]">
            READY FOR INVESTIGATION
          </div>
          <h2 className="font-serif text-4xl sm:text-6xl font-semibold tracking-tight text-[#F7F5EE] leading-[1.05]">
            The future of discovery is interconnected.
          </h2>
          <p className="text-sm sm:text-base text-[#A7B5AA] max-w-xl mx-auto leading-relaxed">
            Explore the relationships between traditional medicinal knowledge and modern molecular science.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-3">
            <MagneticAction>
              <Link
                href="/pathway"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-lg bg-[#C8833E] hover:bg-[#D9924C] text-[#091A13] font-semibold text-xs sm:text-sm tracking-wide transition-colors shadow-[0_12px_32px_rgba(200,131,62,0.24)]"
              >
                <span>ENTER AYURGRAPH-X</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </MagneticAction>
            <a
              href="https://github.com/kayalvizhij-2008-it/AYURGRAPH-X"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#0E281D] hover:bg-[#153A2A] border border-[#8BA794]/30 text-[#F7F5EE] text-xs sm:text-sm font-medium tracking-wide transition-colors"
            >
              <GitHubMark className="w-4 h-4 text-[#C8833E]" />
              <span>VIEW SOURCE CODE</span>
            </a>
          </div>
        </div>
      </section>

      {/* SECTION 16 — PREMIUM FOOTER */}
      <footer className="bg-[#091A13] text-[#A7B5AA] border-t border-[#8BA794]/15 pt-16 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
            {/* Brand & Description */}
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-2.5">
                <AyurGraphLogo size={32} />
                <span className="font-serif text-xl font-semibold text-[#F7F5EE]">
                  AYURGRAPH<span className="text-[#C8833E]">-X</span>
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#A7B5AA] max-w-sm">
                BioCultural Intelligence &amp; Discovery Platform connecting traditional medicinal knowledge, botanical taxonomy, phytochemical constituents, molecular targets, pathways, and biodiversity conservation.
              </p>
              <div className="flex items-center gap-3 pt-1">
                <a
                  href="https://github.com/kayalvizhij-2008-it/AYURGRAPH-X"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#F7F5EE] hover:text-[#C8833E]"
                >
                  <GitHubMark className="w-3.5 h-3.5" />
                  <span>GitHub Repository</span>
                </a>
                <span className="text-[#5D7A68]">•</span>
                <a
                  href="https://ayurgraph-x.vercel.app"
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-[11px] text-[#8BA794] hover:text-[#C8833E]"
                >
                  Live App
                </a>
              </div>
            </div>

            {/* Platform Navigation */}
            <div className="lg:col-span-2 space-y-3">
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C8833E]">
                Platform
              </div>
              <ul className="space-y-2 text-xs">
                <li><a href="#discover" className="hover:text-[#F7F5EE]">Discover</a></li>
                <li><a href="#methodology" className="hover:text-[#F7F5EE]">Methodology</a></li>
                <li><a href="#pathway" className="hover:text-[#F7F5EE]">Discovery Pathway</a></li>
                <li><a href="#knowledge-graph" className="hover:text-[#F7F5EE]">Knowledge Graph</a></li>
                <li><a href="#about" className="hover:text-[#F7F5EE]">Ethics &amp; Governance</a></li>
              </ul>
            </div>

            {/* Eight Research Modules */}
            <div className="lg:col-span-3 space-y-3">
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C8833E]">
                Research Modules
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                <Link href="/ethnograph" className="hover:text-[#F7F5EE]">EthnoGraph</Link>
                <Link href="/miner" className="hover:text-[#F7F5EE]">Knowledge Miner</Link>
                <Link href="/phytodiscover" className="hover:text-[#F7F5EE]">PhytoDiscover</Link>
                <Link href="/formulalab" className="hover:text-[#F7F5EE]">FormulaLab</Link>
                <Link href="/bioguard" className="hover:text-[#F7F5EE]">BioGuard</Link>
                <Link href="/timelens" className="hover:text-[#F7F5EE]">TimeLens</Link>
                <Link href="/evidencetrust" className="hover:text-[#F7F5EE]">EvidenceTrust</Link>
                <Link href="/hypotheses" className="hover:text-[#F7F5EE]">Hypothesis Studio</Link>
              </div>
            </div>

            {/* Scientific Data Sources & Institutional */}
            <div className="lg:col-span-3 space-y-3">
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C8833E]">
                Sources &amp; Institution
              </div>
              <div className="text-xs space-y-1.5">
                <p>PubChem • ChEMBL • PubMed • GBIF • IMPPAT • Kew POWO • IUCN Red List • Open Targets</p>
                <div className="pt-2 text-[11px] text-[#8BA794]">
                  Chennai Institute of Technology
                  <br />
                  Department of Information Technology
                </div>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-[#8BA794]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="font-serif italic text-base sm:text-lg text-[#F7F5EE]">
              Where Traditional Knowledge Meets Molecular Discovery.
            </p>
            <div className="font-mono text-[10px] text-[#A7B5AA]">
              AYURGRAPH-X • BioCultural Intelligence Platform • EthnoHack Edition
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
