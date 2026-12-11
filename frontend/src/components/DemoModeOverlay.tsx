"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Play, X, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

interface DemoStep {
  step: number;
  title: string;
  route: string;
  cue: string;
}

const DEMO_STEPS: DemoStep[] = [
  {
    step: 1,
    title: "Problem & Discovery Architecture",
    route: "/",
    cue: "Observe the 3D botanical specimen, fragmented-to-connected research gap, and 8-stage pathway.",
  },
  {
    step: 2,
    title: "Living 3D Botanical Digital Twin",
    route: "/digital-twin",
    cue: "Rotate Withania somnifera 360°, toggle Exploded Anatomy, and switch to Dark/Light Lab.",
  },
  {
    step: 3,
    title: "Plant-Part → Phytochemical Link",
    route: "/digital-twin?plant=PLANT_001",
    cue: "Click the Root or Leaf organ to reveal part-specific phytochemicals and Withaferin A.",
  },
  {
    step: 4,
    title: "Molecular Structure & ChEMBL Bioactivity",
    route: "/phytodiscover?compound=CMP_001",
    cue: "Inspect the 3D conformer, PubChem CID 265237, SMILES, and NFKB1 / HSP90AA1 assays.",
  },
  {
    step: 5,
    title: "EthnoGraph Knowledge Network",
    route: "/ethnograph",
    cue: "Switch between 3D Constellation and 2D Cytoscape layouts, filter entities, or export JSON.",
  },
  {
    step: 6,
    title: "EvidenceTrust Provenance Audit",
    route: "/evidencetrust",
    cue: "Explore the 6 evidence categories, PAINS alerts, and open licence registry.",
  },
  {
    step: 7,
    title: "AI Research Copilot & Voice Assistant",
    route: "/copilot",
    cue: "Ask a research question, inspect experimental vs computational tags, and view detected gaps.",
  },
  {
    step: 8,
    title: "Explainable Hypothesis & Dossier",
    route: "/hypotheses",
    cue: "Inspect 6-factor scoring weights, missing links, and download a structured research dossier.",
  },
  {
    step: 9,
    title: "BioGuard Biodiversity Intelligence",
    route: "/bioguard",
    cue: "Explore the 3D biodiversity globe, GBIF observations, and sensitive-coordinate masking.",
  },
];

export default function DemoModeOverlay() {
  const router = useRouter();
  const pathname = usePathname();
  const [active, setActive] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const openHandler = () => {
      setActive(true);
      setStepIndex(0);
    };
    window.addEventListener("ayurgraph:start-demo", openHandler);
    if (typeof window !== "undefined" && window.location.search.includes("demo=1")) {
      setActive(true);
    }
    return () => window.removeEventListener("ayurgraph:start-demo", openHandler);
  }, []);

  const current = DEMO_STEPS[stepIndex] || DEMO_STEPS[0];

  const goToStep = (idx: number) => {
    const clamped = Math.max(0, Math.min(DEMO_STEPS.length - 1, idx));
    setStepIndex(clamped);
    const target = DEMO_STEPS[clamped];
    if (pathname !== target.route.split("?")[0]) {
      router.push(target.route);
    }
  };

  if (!active) return null;

  return (
    <div
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[430px] z-50 rounded-2xl bg-[#091A13]/95 backdrop-blur-md border border-[#C8833E] shadow-2xl p-4 text-[#F7F5EE]"
      role="region"
      aria-label="Guided 3-Minute Hackathon Demonstration"
    >
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#8BA794]/20">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#C8833E]" />
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#C8833E] font-semibold">
            Judge Demo Guide • Step {current.step} / {DEMO_STEPS.length}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setActive(false)}
          className="p-1 rounded text-[#A7B5AA] hover:text-[#F7F5EE]"
          aria-label="Close Guided Demo"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="py-3 space-y-1.5">
        <div className="font-serif text-lg font-semibold text-[#F7F5EE]">{current.title}</div>
        <p className="text-xs text-[#A7B5AA] leading-relaxed">{current.cue}</p>
      </div>

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#8BA794]/20">
        <button
          type="button"
          onClick={() => goToStep(stepIndex - 1)}
          disabled={stepIndex === 0}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0E281D] border border-[#8BA794]/25 text-xs text-[#F7F5EE] disabled:opacity-40"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>Prev</span>
        </button>

        <button
          type="button"
          onClick={() => router.push(current.route)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#153A2A] border border-[#C8833E]/45 text-[11px] font-mono text-[#C8833E]"
        >
          <Play className="w-3 h-3" />
          <span>Open Step Route</span>
        </button>

        <button
          type="button"
          onClick={() => (stepIndex < DEMO_STEPS.length - 1 ? goToStep(stepIndex + 1) : setActive(false))}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#C8833E] text-[#091A13] text-xs font-semibold"
        >
          <span>{stepIndex < DEMO_STEPS.length - 1 ? "Next" : "Finish"}</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
