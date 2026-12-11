"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Layers, ArrowRight, RotateCcw, AlertTriangle } from "lucide-react";
import { API_BASE } from "@/lib/api";
import { TRIPHALA_DATA, IntegrationStatus } from "@/lib/landingData";

export default function FormulationShowcase() {
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [apiStatus, setApiStatus] = useState<IntegrationStatus>("VERIFIED SAMPLE");

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_BASE}/formulations/${TRIPHALA_DATA.formulationId}/analysis`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.formulation_id === TRIPHALA_DATA.formulationId) {
          setApiStatus("LIVE");
        }
      })
      .catch(() => setApiStatus("VERIFIED SAMPLE"));
    return () => controller.abort();
  }, []);

  const toggleIngredient = (id: string) => {
    setRemovedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const activeIngredients = useMemo(
    () => TRIPHALA_DATA.ingredients.filter((ing) => !removedIds.includes(ing.id)),
    [removedIds]
  );

  const chemicalState = useMemo(() => {
    const activeSet = new Set(activeIngredients.map((i) => i.id));
    return TRIPHALA_DATA.phytochemicals.map((chem) => {
      const activeSources = chem.sharedBy.filter((s) => activeSet.has(s));
      const isRetained = activeSources.length > 0;
      const isShared = activeSources.length > 1;
      return {
        ...chem,
        activeSources,
        isRetained,
        isShared,
      };
    });
  }, [activeIngredients]);

  const retainedCount = chemicalState.filter((c) => c.isRetained).length;
  const lostChemicals = chemicalState.filter((c) => !c.isRetained);

  const sensitivityExplanation = useMemo(() => {
    if (removedIds.length === 0) {
      return "All three Triphala pericarp ingredients active: 7 documented phytochemicals mapped, with Gallic Acid and Ellagic Acid shared across all three species.";
    }
    if (removedIds.length === TRIPHALA_DATA.ingredients.length) {
      return "All constituent ingredients removed: 0 active phytochemical nodes remain in the sensitivity model.";
    }
    const removedNames = TRIPHALA_DATA.ingredients
      .filter((i) => removedIds.includes(i.id))
      .map((i) => i.sanskrit)
      .join(", ");
    const lostNames = lostChemicals.map((c) => c.name).join(", ");
    return `Removing ${removedNames} eliminates ${lostChemicals.length} unique constituent(s)${
      lostNames ? ` (${lostNames})` : ""
    }, while core gallotannins remain buffered by surviving species.`;
  }, [removedIds, lostChemicals]);

  return (
    <section
      id="formulations"
      className="bg-[#0E281D] text-[#F7F5EE] py-20 sm:py-28 border-t border-[#8BA794]/15"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-4">
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C8833E]">
              FORMULATION INTELLIGENCE • TRIPHALA CHURNA
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#F7F5EE] leading-[1.08]">
              Investigating the complexity of traditional formulations.
            </h2>
            <p className="text-sm text-[#A7B5AA] leading-relaxed">
              Deconstruct classical polyherbal formulations into documented phytochemicals and simulate remove-one-ingredient sensitivity perturbations in real time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-[10px] px-2.5 py-1.5 rounded bg-[#091A13] border border-[#8BA794]/25 text-[#8BA794]">
              {apiStatus} • {TRIPHALA_DATA.reference}
            </span>
            <Link
              href="/formulalab?id=FORM_001"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C8833E] hover:bg-[#D9924C] text-[#091A13] font-semibold text-xs tracking-wide transition-colors"
            >
              <Layers className="w-4 h-4" />
              <span>EXPLORE FORMULALAB</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive Constituent Network Visualization */}
          <div className="lg:col-span-7 rounded-2xl bg-[#091A13] border border-[#8BA794]/25 p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#C8833E]">
                  Ingredient-to-Phytochemical Network
                </div>
                <div className="text-xs text-[#A7B5AA] mt-0.5">
                  Toggle ingredients on the right to simulate constituent loss.
                </div>
              </div>
              {removedIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setRemovedIds([])}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#0E281D] border border-[#8BA794]/25 font-mono text-[10px] text-[#F7F5EE] hover:border-[#C8833E]"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Restore All</span>
                </button>
              )}
            </div>

            <div className="overflow-x-auto">
              <svg viewBox="0 0 640 320" className="w-full min-w-[460px] h-auto" role="img" aria-label="Triphala constituent network diagram">
                {/* Edges from Ingredients (Left) to Phytochemicals (Right) */}
                {TRIPHALA_DATA.ingredients.map((ing, iIdx) => {
                  const ingY = 64 + iIdx * 96;
                  const isRemoved = removedIds.includes(ing.id);
                  return TRIPHALA_DATA.phytochemicals.map((chem, cIdx) => {
                    if (!chem.sharedBy.includes(ing.id)) return null;
                    const chemY = 34 + cIdx * 42;
                    return (
                      <path
                        key={`${ing.id}-${chem.name}`}
                        d={`M 188 ${ingY} C 285 ${ingY}, 315 ${chemY}, 418 ${chemY}`}
                        fill="none"
                        stroke={isRemoved ? "#5A6560" : chem.sharedBy.length > 1 ? "#C8833E" : "#8BA794"}
                        strokeWidth={isRemoved ? 1 : 1.7}
                        strokeDasharray={isRemoved ? "4,4" : "none"}
                        strokeOpacity={isRemoved ? 0.2 : 0.72}
                        style={{ transition: "all 0.3s ease" }}
                      />
                    );
                  });
                })}

                {/* Left Ingredient Nodes */}
                {TRIPHALA_DATA.ingredients.map((ing, idx) => {
                  const y = 64 + idx * 96;
                  const isRemoved = removedIds.includes(ing.id);
                  return (
                    <g
                      key={ing.id}
                      onClick={() => toggleIngredient(ing.id)}
                      style={{ cursor: "pointer", opacity: isRemoved ? 0.42 : 1, transition: "opacity 0.25s ease" }}
                    >
                      <rect
                        x="14"
                        y={y - 26}
                        width="174"
                        height="52"
                        rx="10"
                        fill={isRemoved ? "#091A13" : "#153A2A"}
                        stroke={isRemoved ? "#5A6560" : "#C8833E"}
                        strokeWidth="1.4"
                      />
                      <text x="28" y={y - 4} fill="#F7F5EE" fontSize="12.5" fontFamily="serif" fontWeight="600">
                        {ing.sanskrit} ({ing.proportion})
                      </text>
                      <text x="28" y={y + 13} fill="#A7B5AA" fontSize="9.5" fontFamily="monospace">
                        {ing.scientificName}
                      </text>
                    </g>
                  );
                })}

                {/* Right Phytochemical Nodes */}
                {chemicalState.map((chem, idx) => {
                  const y = 34 + idx * 42;
                  return (
                    <g
                      key={chem.name}
                      style={{ opacity: chem.isRetained ? 1 : 0.32, transition: "opacity 0.25s ease" }}
                    >
                      <rect
                        x="418"
                        y={y - 15}
                        width="206"
                        height="30"
                        rx="7"
                        fill={chem.isRetained ? "#0E281D" : "#091A13"}
                        stroke={chem.isRetained ? (chem.isShared ? "#C8833E" : "#8BA794") : "#5A6560"}
                        strokeWidth="1.2"
                      />
                      <text x="430" y={y + 4} fill={chem.isRetained ? "#F7F5EE" : "#A7B5AA"} fontSize="11" fontFamily="sans-serif" fontWeight="600">
                        {chem.name}
                      </text>
                      <text x="614" y={y + 4} textAnchor="end" fill={chem.isRetained ? "#C8833E" : "#5A6560"} fontSize="9" fontFamily="monospace">
                        {chem.isRetained ? `${chem.activeSources.length}x` : "LOST"}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="pt-3 border-t border-[#8BA794]/15 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-[#A7B5AA]">
              <span>Click any plant node or toggle card to perturb</span>
              <span>
                Retained Compounds: <strong className="text-[#C8833E]">{retainedCount}</strong> / {TRIPHALA_DATA.phytochemicals.length}
              </span>
            </div>
          </div>

          {/* Right Ingredient Controls & Sensitivity Readout */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              {TRIPHALA_DATA.ingredients.map((ing) => {
                const isRemoved = removedIds.includes(ing.id);
                const contributionPct = Math.round((ing.phytochemicals.length / TRIPHALA_DATA.phytochemicals.length) * 100);
                return (
                  <div
                    key={ing.id}
                    className={`p-4 rounded-xl border transition-colors ${
                      isRemoved
                        ? "bg-[#091A13]/60 border-[#8BA794]/15 opacity-75"
                        : "bg-[#153A2A]/85 border-[#8BA794]/30"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-serif text-lg font-semibold text-[#F7F5EE]">
                            {ing.sanskrit}
                          </span>
                          <span className="font-mono text-[10px] text-[#8BA794] italic">
                            {ing.scientificName}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#A7B5AA] mt-1 leading-relaxed">{ing.note}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleIngredient(ing.id)}
                        className={`shrink-0 px-3 py-1.5 rounded-lg font-mono text-[10px] font-semibold transition-colors ${
                          isRemoved
                            ? "bg-[#C8833E] text-[#091A13]"
                            : "bg-[#091A13] text-[#F7F5EE] border border-[#8BA794]/30 hover:border-[#C8833E]"
                        }`}
                      >
                        {isRemoved ? "Restore" : "Remove"}
                      </button>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-[#8BA794]/15 flex items-center justify-between font-mono text-[10px] text-[#A7B5AA]">
                      <span>{ing.part} • {ing.proportion}</span>
                      <span className="text-[#C8833E]">Coverage: {contributionPct}%</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Computational Impact Summary & Synergy Boundary */}
            <div className="p-5 rounded-xl bg-[#FBF9F4] text-[#151D19] border border-[#DFD5C0] space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#9E6024] font-semibold">
                  Remove-One Sensitivity Output
                </span>
                <span className="font-mono text-xs font-semibold text-[#0E281D] tabular-nums">
                  {retainedCount}/{TRIPHALA_DATA.phytochemicals.length} Active
                </span>
              </div>
              <p className="text-xs text-[#232D28] leading-relaxed">{sensitivityExplanation}</p>
              <div className="p-3 rounded-lg bg-[#F5F0E6] border border-[#DFD5C0] flex items-start gap-2 text-[11px] text-[#5A6560]">
                <AlertTriangle className="w-4 h-4 text-[#C8833E] shrink-0 mt-0.5" />
                <span>
                  Network-based constituent sensitivity analysis only. Shared phytochemical presence does not constitute proof of pharmacological synergy or clinical effectiveness.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
