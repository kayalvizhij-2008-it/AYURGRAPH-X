"use client";

import React from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { ArrowRight, ArrowDown, FlaskConical } from "lucide-react";
import MagneticAction from "@/components/landing/MagneticAction";
import { IntegrationStatus } from "@/lib/landingData";

const BotanicalSpecimen3D = dynamic(() => import("@/components/3d/BotanicalSpecimen3D"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[380px] flex flex-col items-center justify-center">
      <div className="w-14 h-14 rounded-full border border-[#C8833E]/30 border-t-[#C8833E] animate-spin" />
      <span className="mt-4 font-mono text-[10px] tracking-[0.2em] uppercase text-[#A7B5AA]">
        Initializing Botanical Specimen
      </span>
    </div>
  ),
});

const ParticleEngine = dynamic(() => import("@/components/3d/ParticleEngine"), {
  ssr: false,
});

interface HeroSectionProps {
  stats: {
    plants: number;
    compounds: number;
    targets: number;
    pathways: number;
    evidence_records: number;
  };
  apiStatus: IntegrationStatus;
}

const DISCIPLINES = [
  "ETHNOPHARMACOLOGY",
  "COMPUTATIONAL BIOLOGY",
  "PHYTOCHEMISTRY",
  "BIODIVERSITY INTELLIGENCE",
];

export default function HeroSection({ stats, apiStatus }: HeroSectionProps) {
  return (
    <section
      aria-label="AYURGRAPH-X Hero"
      className="relative min-h-[100svh] bg-[#091A13] text-[#F7F5EE] overflow-hidden flex flex-col justify-between pt-20 pb-8"
    >
      {/* Atmospheric Forest Background & Subtle Grid */}
      <div className="absolute inset-0 bg-botanical-radial pointer-events-none" />
      <div className="absolute inset-0 bg-dark-grid opacity-35 pointer-events-none" />

      {/* GPU-efficient Botanical Particle Field */}
      <div className="absolute inset-0 pointer-events-none opacity-80">
        <ParticleEngine mode="botanical" count={88} intensity={0.95} className="w-full h-full" />
      </div>

      {/* Main Above-the-Fold Composition */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 flex-1 flex items-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center w-full py-6 lg:py-8">
          {/* Left Editorial Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-[#0E281D]/90 border border-[#8BA794]/25">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C8833E]" />
              <span className="font-mono text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-[#C8833E] font-medium">
                BIOCULTURAL INTELLIGENCE PLATFORM
              </span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[4.15rem] xl:text-[4.5rem] font-semibold tracking-[-0.02em] leading-[1.04] text-[#F7F5EE]">
              Where Ancient Wisdom
              <br />
              <span className="text-[#C8833E] italic font-medium">Meets Molecular Intelligence.</span>
            </h1>

            <p className="text-sm sm:text-base text-[#A7B5AA] max-w-xl leading-[1.7] font-normal">
              Explore the scientific connections between medicinal plants, traditional knowledge, phytochemical compounds and molecular biology through one explainable discovery ecosystem.
            </p>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <MagneticAction>
                <Link
                  href="/ethnograph"
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-lg bg-[#C8833E] hover:bg-[#D9924C] text-[#091A13] font-semibold text-xs sm:text-sm tracking-wide transition-colors shadow-[0_12px_28px_rgba(200,131,62,0.22)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F7F5EE]"
                >
                  <span>EXPLORE THE PLATFORM</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </MagneticAction>

              <a
                href="#pathway"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0E281D]/85 hover:bg-[#153A2A] border border-[#8BA794]/30 hover:border-[#C8833E]/60 text-[#F7F5EE] font-medium text-xs sm:text-sm tracking-wide transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8833E]"
              >
                <FlaskConical className="w-4 h-4 text-[#8BA794]" />
                <span>DISCOVER OUR METHODOLOGY</span>
              </a>
            </div>

            {/* Scientific Disciplines Metadata */}
            <div className="pt-4 border-t border-[#8BA794]/15">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                {DISCIPLINES.map((disc, idx) => (
                  <div key={disc} className="flex items-center gap-2.5">
                    {idx > 0 && (
                      <span className="hidden sm:inline-block w-1 h-1 rounded-full bg-[#5D7A68]" aria-hidden="true" />
                    )}
                    <span className="font-mono text-[10px] tracking-[0.16em] text-[#8BA794]">
                      {disc}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right 3D Botanical Specimen Showcase */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 relative flex items-center justify-center"
          >
            <div className="relative w-full h-[380px] sm:h-[440px] lg:h-[520px] rounded-2xl border border-[#8BA794]/15 bg-[#0E281D]/35 backdrop-blur-[2px] overflow-hidden">
              {/* Soft Volumetric Halo Behind Specimen */}
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "radial-gradient(circle at 52% 48%, rgba(37, 93, 68, 0.38) 0%, rgba(14, 40, 29, 0.12) 55%, transparent 78%)",
                }}
              />

              <BotanicalSpecimen3D className="w-full h-full" />

              {/* Restrained Museum Specimen Callouts */}
              <div className="absolute top-4 left-4 pointer-events-none space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#091A13]/85 border border-[#8BA794]/25 font-mono text-[10px] text-[#F7F5EE]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#8BA794]" />
                  <span>SPECIMEN • Withania somnifera</span>
                </div>
                <div className="font-mono text-[10px] text-[#A7B5AA] pl-1">
                  Solanaceae • Drag to inspect
                </div>
              </div>

              <div className="hidden sm:block absolute bottom-4 left-4 pointer-events-none px-2.5 py-1.5 rounded bg-[#091A13]/85 border border-[#8BA794]/20 font-mono text-[10px] text-[#A7B5AA]">
                <span className="text-[#C8833E]">CID: 265237</span> • Withaferin A • NFKB1 / HSP90AA1
              </div>

              <Link
                href="/digital-twin"
                className="absolute bottom-4 right-4 px-2.5 py-1 rounded bg-[#091A13]/90 border border-[#C8833E]/45 hover:bg-[#C8833E] hover:text-[#091A13] font-mono text-[10px] text-[#C8833E] transition-colors"
              >
                Open Digital Twin Lab →
              </Link>
              <div className="hidden sm:block absolute top-4 right-4 pointer-events-none px-2.5 py-1 rounded bg-[#091A13]/85 border border-[#8BA794]/20 font-mono text-[10px] text-[#8BA794]">
                {apiStatus === "LIVE" ? "LIVE API INDEX" : "VERIFIED SAMPLE INDEX"}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom Verified Index Strip + Scroll Cue */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-2">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-t border-[#8BA794]/15 pt-5">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 sm:gap-6 flex-1">
            {[
              { label: "Curated Taxa", value: stats.plants },
              { label: "Phytochemicals", value: stats.compounds },
              { label: "Human Targets", value: stats.targets },
              { label: "Pathway Cascades", value: stats.pathways },
              { label: "Audited Records", value: stats.evidence_records },
            ].map((item) => (
              <div key={item.label} className="space-y-0.5">
                <div className="font-serif text-2xl sm:text-3xl font-semibold text-[#F7F5EE] tabular-nums leading-none">
                  {item.value}
                </div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#A7B5AA]">
                  {item.label}
                </div>
              </div>
            ))}
          </div>

          <a
            href="#discover"
            className="self-start md:self-auto inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] uppercase text-[#A7B5AA] hover:text-[#C8833E] transition-colors"
            aria-label="Scroll to Research Gap section"
          >
            <span>Scroll to Explore</span>
            <span className="w-7 h-7 rounded-full border border-[#8BA794]/30 flex items-center justify-center">
              <ArrowDown className="w-3.5 h-3.5" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
