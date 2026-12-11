"use client";

import React, { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { API_BASE } from "@/lib/api";
import { DATA_SOURCES_REGISTRY, IntegrationStatus } from "@/lib/landingData";
import LandingNavbar from "@/components/landing/LandingNavbar";
import HeroSection from "@/components/landing/HeroSection";
import ChallengeAndSolution from "@/components/landing/ChallengeAndSolution";
import PathwayShowcase from "@/components/landing/PathwayShowcase";
import ModulesGallery from "@/components/landing/ModulesGallery";
import KnowledgeGraphShowcase from "@/components/landing/KnowledgeGraphShowcase";
import MolecularShowcase from "@/components/landing/MolecularShowcase";
import FormulationShowcase from "@/components/landing/FormulationShowcase";
import BiodiversityShowcase from "@/components/landing/BiodiversityShowcase";
import EvidenceAndWorkflowShowcase from "@/components/landing/EvidenceAndWorkflowShowcase";
import FoundationAndImpactShowcase from "@/components/landing/FoundationAndImpactShowcase";

export default function HomePage() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 24, restDelta: 0.001 });

  const [stats, setStats] = useState({
    plants: 6,
    compounds: 16,
    targets: 6,
    pathways: 5,
    evidence_records: 9,
  });

  const [apiStatus, setApiStatus] = useState<IntegrationStatus>("VERIFIED SAMPLE");

  const [sourceStatuses, setSourceStatuses] = useState<Record<string, IntegrationStatus>>(() => {
    const initial: Record<string, IntegrationStatus> = {};
    DATA_SOURCES_REGISTRY.forEach((s) => {
      initial[s.id] = s.defaultStatus;
    });
    return initial;
  });

  useEffect(() => {
    const controller = new AbortController();
    const rootUrl = API_BASE.replace(/\/api\/v1$/, "");

    // Probe root indexed counts
    fetch(`${rootUrl}/`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.indexed_records) {
          setApiStatus("LIVE");
          setStats({
            plants: data.indexed_records.plants ?? 5,
            compounds: data.indexed_records.compounds ?? 15,
            targets: data.indexed_records.targets ?? 6,
            pathways: data.indexed_records.pathways ?? 5,
            evidence_records: data.indexed_records.evidence_records ?? 8,
          });
        }
      })
      .catch(() => {
        setApiStatus("VERIFIED SAMPLE");
      });

    // Probe real source adapter states honestly without fabricating LIVE flags
    Promise.allSettled([
      fetch(`${API_BASE}/compounds/CMP_001`, { signal: controller.signal }).then((r) => (r.ok ? r.json() : null)),
      fetch(`${API_BASE}/compounds/CMP_001/bioactivity`, { signal: controller.signal }).then((r) => (r.ok ? r.json() : null)),
      fetch(`${API_BASE}/biodiversity/PLANT_001`, { signal: controller.signal }).then((r) => (r.ok ? r.json() : null)),
      fetch(`${API_BASE}/literature/snippets`, { signal: controller.signal }).then((r) => (r.ok ? r.json() : null)),
    ]).then(([cmpRes, bioRes, gbifRes, pubmedRes]) => {
      setSourceStatuses((prev) => {
        const next = { ...prev };
        if (cmpRes.status === "fulfilled" && cmpRes.value) {
          next.pubchem = cmpRes.value.data_source_state === "LIVE" ? "LIVE" : "VERIFIED SAMPLE";
        }
        if (bioRes.status === "fulfilled" && bioRes.value) {
          next.chembl = bioRes.value.source_state === "LIVE" ? "LIVE" : "VERIFIED SAMPLE";
        }
        if (gbifRes.status === "fulfilled" && gbifRes.value) {
          const st = gbifRes.value.source_state;
          next.gbif = st === "LIVE" ? "LIVE" : st === "CACHED" ? "CACHED" : "VERIFIED SAMPLE";
        }
        if (pubmedRes.status === "fulfilled" && Array.isArray(pubmedRes.value) && pubmedRes.value.length > 0) {
          next.pubmed = "VERIFIED SAMPLE";
        }
        return next;
      });
    });

    return () => controller.abort();
  }, []);

  return (
    <div className="relative w-full overflow-x-clip">
      {/* Subtle Scientific Scroll Progress Indicator */}
      <motion.div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2px] bg-[#C8833E] origin-left z-50 pointer-events-none"
        style={{ scaleX }}
      />

      <LandingNavbar />

      <main id="main-content">
        {/* Section 01: Cinematic 3D Botanical Hero */}
        <HeroSection stats={stats} apiStatus={apiStatus} />

        {/* Sections 02 & 03: The Research Gap & AYURGRAPH-X Solution */}
        <ChallengeAndSolution />

        {/* Section 04: Signature 8-Stage Evidence-to-Discovery Pathway */}
        <PathwayShowcase />

        {/* Section 05: Eight Intelligence Modules Gallery */}
        <ModulesGallery />

        {/* Section 06: Interactive Cytoscape.js Scientific Knowledge Graph */}
        <KnowledgeGraphShowcase />

        {/* Section 07: Split-Screen Molecular Discovery Showcase */}
        <MolecularShowcase />

        {/* Section 08: Triphala Formulation Intelligence Simulator */}
        <FormulationShowcase />

        {/* Section 09: Biodiversity & Conservation 3D Globe */}
        <BiodiversityShowcase />

        {/* Sections 10 & 11: 6-Tier EvidenceTrust Pyramid & 6-Stage Workflow */}
        <EvidenceAndWorkflowShowcase />

        {/* Sections 12-16: Data Foundation, Applications, Ethics, Final CTA & Footer */}
        <FoundationAndImpactShowcase sourceStatuses={sourceStatuses} />
      </main>
    </div>
  );
}
