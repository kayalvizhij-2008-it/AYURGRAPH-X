"use client";

import React from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowUpRight } from "lucide-react";

const DepthCard = dynamic(() => import("@/components/3d/DepthCard"), {
  ssr: false,
  loading: () => <div className="h-full" />,
});

interface ModuleSpec {
  number: string;
  name: string;
  subtitle: string;
  description: string;
  href: string;
  badge: string;
  illustration: React.ReactNode;
}

const MODULES: ModuleSpec[] = [
  {
    number: "MODULE 01",
    name: "ETHNOGRAPH",
    subtitle: "Biological Knowledge Graph",
    description:
      "Interactive biological knowledge graph connecting medicinal plants, traditional uses, phytochemicals, targets and pathways.",
    href: "/ethnograph",
    badge: "Cytoscape + 3D",
    illustration: (
      <svg viewBox="0 0 160 88" className="w-full h-full" aria-hidden="true">
        <line x1="28" y1="44" x2="68" y2="22" stroke="#8BA794" strokeOpacity="0.45" strokeWidth="1.2" />
        <line x1="28" y1="44" x2="68" y2="66" stroke="#8BA794" strokeOpacity="0.45" strokeWidth="1.2" />
        <line x1="68" y1="22" x2="112" y2="34" stroke="#C8833E" strokeOpacity="0.7" strokeWidth="1.4" />
        <line x1="68" y1="66" x2="112" y2="34" stroke="#8BA794" strokeOpacity="0.45" strokeWidth="1.2" />
        <line x1="112" y1="34" x2="138" y2="58" stroke="#C8833E" strokeOpacity="0.6" strokeWidth="1.2" />
        <circle cx="28" cy="44" r="6" fill="#153A2A" stroke="#8BA794" strokeWidth="1.4" />
        <circle cx="68" cy="22" r="5.5" fill="#C8833E" />
        <circle cx="68" cy="66" r="5" fill="#153A2A" stroke="#8BA794" strokeWidth="1.2" />
        <circle cx="112" cy="34" r="7" fill="#091A13" stroke="#C8833E" strokeWidth="1.6" />
        <circle cx="138" cy="58" r="4.5" fill="#5D7A68" />
      </svg>
    ),
  },
  {
    number: "MODULE 02",
    name: "KNOWLEDGE MINER",
    subtitle: "Literature & Human Review",
    description:
      "Literature intelligence and candidate relationship extraction with human review through Accept, Reject and Correct.",
    href: "/miner",
    badge: "PubMed NER",
    illustration: (
      <svg viewBox="0 0 160 88" className="w-full h-full" aria-hidden="true">
        <rect x="20" y="16" width="54" height="56" rx="6" fill="#091A13" stroke="#8BA794" strokeOpacity="0.35" />
        <line x1="30" y1="28" x2="64" y2="28" stroke="#8BA794" strokeOpacity="0.5" strokeWidth="1.5" />
        <line x1="30" y1="38" x2="58" y2="38" stroke="#C8833E" strokeWidth="1.5" />
        <line x1="30" y1="48" x2="62" y2="48" stroke="#8BA794" strokeOpacity="0.4" strokeWidth="1.5" />
        <line x1="30" y1="58" x2="50" y2="58" stroke="#8BA794" strokeOpacity="0.4" strokeWidth="1.5" />
        <path d="M78 44 L98 44" stroke="#C8833E" strokeWidth="1.4" strokeDasharray="3,3" />
        <polygon points="118,16 142,44 118,72 98,44" fill="#153A2A" stroke="#C8833E" strokeWidth="1.3" />
        <circle cx="118" cy="44" r="4" fill="#C8833E" />
      </svg>
    ),
  },
  {
    number: "MODULE 03",
    name: "PHYTODISCOVER",
    subtitle: "Phytochemical Exploration",
    description:
      "Explore molecular structures, chemical properties and experimental bioactivity measurements across PubChem and ChEMBL.",
    href: "/phytodiscover",
    badge: "3D Conformer",
    illustration: (
      <svg viewBox="0 0 160 88" className="w-full h-full" aria-hidden="true">
        <polygon points="56,22 76,33 76,55 56,66 36,55 36,33" fill="none" stroke="#8BA794" strokeWidth="1.5" />
        <polygon points="96,22 116,33 116,55 96,66 76,55 76,33" fill="none" stroke="#C8833E" strokeWidth="1.5" />
        <line x1="116" y1="33" x2="134" y2="23" stroke="#F7F5EE" strokeOpacity="0.6" strokeWidth="1.3" />
        <circle cx="134" cy="23" r="4" fill="#C8833E" />
        <circle cx="56" cy="22" r="3" fill="#8BA794" />
        <circle cx="76" cy="55" r="3.5" fill="#F7F5EE" />
      </svg>
    ),
  },
  {
    number: "MODULE 04",
    name: "FORMULALAB",
    subtitle: "Polyherbal Sensitivity",
    description:
      "Polyherbal formulation analysis exploring constituent overlap and remove-one-ingredient sensitivity without false synergy claims.",
    href: "/formulalab",
    badge: "Matrix Engine",
    illustration: (
      <svg viewBox="0 0 160 88" className="w-full h-full" aria-hidden="true">
        <circle cx="66" cy="44" r="24" fill="#153A2A" fillOpacity="0.55" stroke="#8BA794" strokeWidth="1.3" />
        <circle cx="94" cy="44" r="24" fill="#0E281D" fillOpacity="0.55" stroke="#C8833E" strokeWidth="1.3" />
        <circle cx="80" cy="30" r="20" fill="none" stroke="#F7F5EE" strokeOpacity="0.4" strokeWidth="1" strokeDasharray="3,3" />
        <circle cx="80" cy="44" r="4.5" fill="#C8833E" />
      </svg>
    ),
  },
  {
    number: "MODULE 05",
    name: "BIOGUARD",
    subtitle: "Biodiversity & Conservation",
    description:
      "Species occurrence tracking, conservation status assessments, and sensitive-coordinate protection safeguards.",
    href: "/bioguard",
    badge: "GBIF & IUCN",
    illustration: (
      <svg viewBox="0 0 160 88" className="w-full h-full" aria-hidden="true">
        <circle cx="80" cy="44" r="28" fill="#091A13" stroke="#8BA794" strokeWidth="1.3" />
        <ellipse cx="80" cy="44" rx="28" ry="11" fill="none" stroke="#5D7A68" strokeWidth="1" />
        <ellipse cx="80" cy="44" rx="12" ry="28" fill="none" stroke="#5D7A68" strokeWidth="1" />
        <circle cx="90" cy="38" r="3.5" fill="#C8833E" />
        <circle cx="90" cy="38" r="8" fill="none" stroke="#C8833E" strokeOpacity="0.45" strokeDasharray="2,2" />
      </svg>
    ),
  },
  {
    number: "MODULE 06",
    name: "TIMELENS",
    subtitle: "Historical Chronology",
    description:
      "Connect historical medicinal documentation across millennia with developments in modern botanical and molecular science.",
    href: "/timelens",
    badge: "3,000-Year Span",
    illustration: (
      <svg viewBox="0 0 160 88" className="w-full h-full" aria-hidden="true">
        <path d="M22 60 C48 16, 74 72, 102 26 C118 8, 134 44, 142 28" fill="none" stroke="#C8833E" strokeWidth="1.6" />
        <circle cx="22" cy="60" r="3.5" fill="#8BA794" />
        <circle cx="62" cy="44" r="4" fill="#F7F5EE" />
        <circle cx="102" cy="26" r="4.5" fill="#C8833E" />
        <circle cx="142" cy="28" r="3.5" fill="#8BA794" />
      </svg>
    ),
  },
  {
    number: "MODULE 07",
    name: "EVIDENCETRUST",
    subtitle: "Provenance Auditing",
    description:
      "Six-level evidence classification, traceable source provenance, PAINS contradiction detection and open licence auditing.",
    href: "/evidencetrust",
    badge: "6-Tier Audit",
    illustration: (
      <svg viewBox="0 0 160 88" className="w-full h-full" aria-hidden="true">
        <polygon points="80,14 102,30 58,30" fill="#C8833E" fillOpacity="0.85" />
        <polygon points="54,34 106,34 114,48 46,48" fill="#8BA794" fillOpacity="0.65" />
        <polygon points="42,52 118,52 128,68 32,68" fill="#153A2A" stroke="#8BA794" strokeOpacity="0.45" />
      </svg>
    ),
  },
  {
    number: "MODULE 08",
    name: "HYPOTHESIS STUDIO",
    subtitle: "Explainable Ranking",
    description:
      "Explainable research hypothesis prioritization across six weighted evidence criteria with downloadable research dossiers.",
    href: "/hypotheses",
    badge: "Dossier Export",
    illustration: (
      <svg viewBox="0 0 160 88" className="w-full h-full" aria-hidden="true">
        <polygon points="80,14 110,30 110,58 80,74 50,58 50,30" fill="none" stroke="#5D7A68" strokeWidth="1.1" />
        <polygon points="80,22 102,34 98,54 80,66 58,52 60,33" fill="#C8833E" fillOpacity="0.22" stroke="#C8833E" strokeWidth="1.5" />
        <circle cx="80" cy="44" r="3" fill="#F7F5EE" />
      </svg>
    ),
  },
];

export default function ModulesGallery() {
  return (
    <section
      id="modules"
      className="bg-[#F5F0E6] text-[#151D19] py-20 sm:py-28 border-t border-[#DFD5C0]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-4">
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9E6024] font-medium">
              PLATFORM ARCHITECTURE
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#0E281D] leading-[1.08]">
              One platform. Eight scientific capabilities.
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#5A6560] max-w-md leading-relaxed">
            Every workspace is operational and directly accessible, combining curated ethnopharmacology with live external database adapters and interactive 3D visualizers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {MODULES.map((mod) => (
            <DepthCard key={mod.number} depth={7} glowColor="rgba(200, 131, 62, 0.14)" className="h-full">
              <Link
                href={mod.href}
                className="group h-full rounded-2xl bg-[#0E281D] hover:bg-[#153A2A] text-[#F7F5EE] border border-[#8BA794]/25 hover:border-[#C8833E]/65 p-6 sm:p-7 transition-colors duration-200 flex flex-col justify-between gap-6 shadow-botanical focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8833E]"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                  <div className="sm:col-span-7 space-y-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-[10px] tracking-[0.18em] text-[#C8833E] font-semibold">
                        {mod.number}
                      </span>
                      <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#091A13] border border-[#8BA794]/25 text-[#8BA794]">
                        {mod.badge}
                      </span>
                    </div>
                    <h3 className="font-serif text-2xl sm:text-[1.75rem] font-semibold text-[#F7F5EE] group-hover:text-[#C8833E] transition-colors">
                      {mod.name}
                    </h3>
                    <div className="font-mono text-[11px] text-[#8BA794]">{mod.subtitle}</div>
                    <p className="text-xs sm:text-sm text-[#A7B5AA] leading-relaxed pt-1">
                      {mod.description}
                    </p>
                  </div>

                  {/* Unique Botanical / Molecular Scientific Illustration */}
                  <div className="sm:col-span-5 h-28 rounded-xl bg-[#091A13]/85 border border-[#8BA794]/15 p-3 flex items-center justify-center">
                    {mod.illustration}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#8BA794]/15 flex items-center justify-between">
                  <span className="font-mono text-[11px] text-[#A7B5AA] group-hover:text-[#F7F5EE] transition-colors">
                    Route: {mod.href}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C8833E]">
                    <span>Explore Module</span>
                    <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </Link>
            </DepthCard>
          ))}
        </div>
      </div>
    </section>
  );
}
