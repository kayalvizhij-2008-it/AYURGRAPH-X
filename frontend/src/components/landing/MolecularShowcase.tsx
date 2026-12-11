"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight, ExternalLink, AlertCircle, FlaskConical } from "lucide-react";
import { API_BASE } from "@/lib/api";
import { SHOWCASE_COMPOUNDS, CompoundShowcaseItem, IntegrationStatus } from "@/lib/landingData";

const FloatingMolecule = dynamic(() => import("@/components/3d/FloatingMolecule"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-56 flex flex-col items-center justify-center bg-[#091A13]/10 rounded-xl">
      <div className="w-8 h-8 rounded-full border-2 border-[#C8833E]/30 border-t-[#C8833E] animate-spin" />
      <span className="mt-2 font-mono text-[10px] text-[#5D7A68]">Building 3D Conformer</span>
    </div>
  ),
});

export default function MolecularShowcase() {
  const [compounds, setCompounds] = useState<CompoundShowcaseItem[]>(SHOWCASE_COMPOUNDS);
  const [selectedId, setSelectedId] = useState<string>("CMP_001");
  const [viewMode, setViewMode] = useState<"3D" | "2D">("3D");
  const [dataStatus, setDataStatus] = useState<IntegrationStatus>("VERIFIED SAMPLE");
  const [imgError, setImgError] = useState(false);

  const selected = compounds.find((c) => c.id === selectedId) || compounds[0];

  useEffect(() => {
    setImgError(false);
    const controller = new AbortController();
    fetch(`${API_BASE}/compounds/${selectedId}`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.id) {
          setDataStatus(data.data_source_state === "LIVE" ? "LIVE" : "VERIFIED SAMPLE");
          setCompounds((prev) =>
            prev.map((item) =>
              item.id === data.id
                ? {
                    ...item,
                    canonical_smiles: data.canonical_smiles || item.canonical_smiles,
                    properties: data.properties || item.properties,
                    bioactivities:
                      Array.isArray(data.bioactivities) && data.bioactivities.length > 0
                        ? data.bioactivities
                        : item.bioactivities,
                  }
                : item
            )
          );
        }
      })
      .catch(() => {
        setDataStatus("VERIFIED SAMPLE");
      });
    return () => controller.abort();
  }, [selectedId]);

  return (
    <section
      id="molecular"
      className="bg-[#FBF9F4] text-[#151D19] py-20 sm:py-28 border-t border-[#DFD5C0]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-4">
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9E6024] font-medium">
              PHYTOCHEMICAL DISCOVERY SHOWCASE
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#0E281D] leading-[1.08]">
              Explore the molecular language of medicinal plants.
            </h2>
          </div>

          <Link
            href={`/phytodiscover?compound=${selected.id}`}
            className="self-start lg:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0E281D] hover:bg-[#153A2A] text-[#FBF9F4] text-xs font-semibold tracking-wide transition-colors"
          >
            <FlaskConical className="w-4 h-4 text-[#C8833E]" />
            <span>EXPLORE PHYTOCHEMICALS</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Compound Selector Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {compounds.map((cmp) => {
            const active = cmp.id === selected.id;
            return (
              <button
                key={cmp.id}
                type="button"
                onClick={() => setSelectedId(cmp.id)}
                className={`px-4 py-2 rounded-lg text-xs font-medium border transition-colors ${
                  active
                    ? "bg-[#0E281D] text-[#FBF9F4] border-[#0E281D]"
                    : "bg-[#F5F0E6] text-[#151D19] border-[#DFD5C0] hover:border-[#C8833E]"
                }`}
              >
                <span className="font-serif text-sm font-semibold">{cmp.name}</span>
                <span className={`ml-2 font-mono text-[10px] ${active ? "text-[#C8833E]" : "text-[#5A6560]"}`}>
                  CID {cmp.pubchem_cid}
                </span>
              </button>
            );
          })}
        </div>

        {/* Split-Screen Molecular Explorer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* LEFT: Rotatable Molecular Structure Viewer */}
          <div className="lg:col-span-5 rounded-2xl bg-[#F5F0E6] border border-[#DFD5C0] p-5 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#DFD5C0]">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#9E6024]">
                  {viewMode === "3D" ? "Interactive 3D Conformer" : "PubChem 2D Structure"}
                </div>
                <div className="font-serif text-lg font-semibold text-[#0E281D]">
                  {selected.name} ({selected.formula})
                </div>
              </div>
              <div className="inline-flex rounded-lg bg-[#FBF9F4] p-0.5 border border-[#DFD5C0]">
                <button
                  type="button"
                  onClick={() => setViewMode("3D")}
                  className={`px-2.5 py-1 rounded font-mono text-[10px] transition-colors ${
                    viewMode === "3D" ? "bg-[#0E281D] text-[#FBF9F4]" : "text-[#5A6560]"
                  }`}
                >
                  3D View
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("2D")}
                  className={`px-2.5 py-1 rounded font-mono text-[10px] transition-colors ${
                    viewMode === "2D" ? "bg-[#0E281D] text-[#FBF9F4]" : "text-[#5A6560]"
                  }`}
                >
                  2D PubChem
                </button>
              </div>
            </div>

            {viewMode === "3D" ? (
              <div className="flex-1 flex flex-col justify-center">
                <FloatingMolecule compound={selected} className="w-full" />
              </div>
            ) : (
              <div className="h-56 rounded-xl bg-white border border-[#DFD5C0] flex items-center justify-center p-4">
                {!imgError && selected.pubchem_cid ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={`https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${selected.pubchem_cid}/PNG`}
                    alt={`${selected.name} 2D chemical structure from PubChem`}
                    onError={() => setImgError(true)}
                    className="max-h-48 max-w-full object-contain"
                  />
                ) : (
                  <div className="text-center space-y-1">
                    <div className="font-mono text-xs text-[#0E281D]">
                      2D Depiction Unavailable Offline
                    </div>
                    <div className="font-mono text-[10px] text-[#5A6560]">
                      PubChem CID: {selected.pubchem_cid} • Switch to 3D View
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2 pt-3 border-t border-[#DFD5C0]">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#5A6560]">Botanical Source</span>
                <span className="font-serif italic font-semibold text-[#0E281D]">
                  {selected.plant_source_name} ({selected.plant_part})
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#5A6560]">Chemical Class</span>
                <span className="font-medium text-[#0E281D]">{selected.chemical_class}</span>
              </div>
            </div>
          </div>

          {/* RIGHT: Scientific Information Panel */}
          <div className="lg:col-span-7 rounded-2xl bg-[#0E281D] text-[#F7F5EE] border border-[#153A2A] p-6 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#8BA794]/20">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C8833E]">
                  PubChem &amp; ChEMBL Record • {dataStatus}
                </div>
                <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F7F5EE] mt-0.5">
                  {selected.name}
                </h3>
                <p className="text-xs text-[#A7B5AA] italic mt-1 line-clamp-2">
                  {selected.iupac_name}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 font-mono text-[10px]">
                <a
                  href={`https://pubchem.ncbi.nlm.nih.gov/compound/${selected.pubchem_cid}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#091A13] border border-[#8BA794]/25 text-[#F7F5EE] hover:border-[#C8833E]"
                >
                  <span>CID: {selected.pubchem_cid}</span>
                  <ExternalLink className="w-3 h-3 text-[#C8833E]" />
                </a>
                <a
                  href={`https://www.ebi.ac.uk/chembl/compound_report_card/${selected.chembl_id}/`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#091A13] border border-[#8BA794]/25 text-[#8BA794] hover:border-[#C8833E]"
                >
                  <span>{selected.chembl_id}</span>
                  <ExternalLink className="w-3 h-3 text-[#C8833E]" />
                </a>
              </div>
            </div>

            {/* Physicochemical Descriptors */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { label: "Molecular Formula", value: selected.formula },
                { label: "Molecular Weight", value: `${selected.properties.molecular_weight} g/mol` },
                { label: "cLogP", value: String(selected.properties.logp) },
                { label: "TPSA", value: `${selected.properties.tpsa} A^2` },
                { label: "H-Bond Donors / Acc", value: `${selected.properties.h_bond_donors} / ${selected.properties.h_bond_acceptors}` },
                { label: "Rotatable Bonds", value: String(selected.properties.rotatable_bonds) },
              ].map((prop) => (
                <div
                  key={prop.label}
                  className="p-3 rounded-lg bg-[#091A13]/85 border border-[#8BA794]/20"
                >
                  <div className="font-mono text-[10px] uppercase text-[#A7B5AA]">{prop.label}</div>
                  <div className="font-mono text-sm font-semibold text-[#F7F5EE] mt-0.5 tabular-nums">
                    {prop.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Canonical SMILES */}
            <div className="p-3.5 rounded-lg bg-[#091A13] border border-[#8BA794]/20">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#A7B5AA] mb-1">
                Canonical SMILES
              </div>
              <div className="font-mono text-[11px] text-[#8BA794] break-all select-all">
                {selected.canonical_smiles}
              </div>
            </div>

            {/* Experimental Bioactivity Measurements */}
            <div className="space-y-2.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#C8833E]">
                Experimental Bioactivity Records (ChEMBL)
              </div>
              {selected.bioactivities.length > 0 ? (
                <div className="space-y-2">
                  {selected.bioactivities.map((bio) => (
                    <div
                      key={bio.id}
                      className="p-3 rounded-lg bg-[#153A2A]/85 border border-[#8BA794]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-[#F7F5EE]">{bio.target_name}</div>
                        <div className="font-mono text-[10px] text-[#A7B5AA] mt-0.5">
                          Assay: {bio.assay_type} • {bio.chembl_assay_id}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-mono font-semibold text-[#C8833E] bg-[#091A13] px-2.5 py-1 rounded border border-[#C8833E]/35">
                          {bio.activity_type} = {bio.activity_value} {bio.activity_unit}
                        </span>
                        <a
                          href={`https://pubmed.ncbi.nlm.nih.gov/${bio.pubmed_id}/`}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-[10px] text-[#8BA794] hover:text-[#F7F5EE] flex items-center gap-1"
                        >
                          <span>PMID:{bio.pubmed_id}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-3 rounded-lg bg-[#091A13]/75 border border-[#8BA794]/20 text-xs text-[#A7B5AA]">
                  Bioactivity measurements unavailable in local curated index.
                </div>
              )}
            </div>

            {selected.caution && (
              <div className="p-3 rounded-lg bg-[#C8833E]/12 border border-[#C8833E]/35 text-xs text-[#F7F5EE] flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-[#C8833E] shrink-0 mt-0.5" />
                <span>{selected.caution}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
