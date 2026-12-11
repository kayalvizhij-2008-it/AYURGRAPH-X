"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import {
  Leaf,
  FlaskConical,
  Layers,
  ExternalLink,
  Network,
  Globe2,
  Bookmark,
  BookmarkCheck,
  Sun,
  Moon,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { API_BASE, apiFetch } from "@/lib/api";
import type { CameraPreset } from "@/components/3d/BotanicalDigitalTwin3D";

const BotanicalDigitalTwin3D = dynamic(
  () => import("@/components/3d/BotanicalDigitalTwin3D"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[460px] rounded-2xl bg-[#091A13] border border-[#8BA794]/20 flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-2 border-[#C8833E]/30 border-t-[#C8833E] rounded-full animate-spin" />
        <span className="mt-3 font-mono text-xs text-[#8BA794]">
          Initializing Botanical Digital Twin...
        </span>
      </div>
    ),
  }
);

const FloatingMolecule = dynamic(() => import("@/components/3d/FloatingMolecule"), {
  ssr: false,
});

interface PlantRecord {
  id: string;
  scientific_name: string;
  family: string;
  common_names: string[];
  traditional_names: { language: string; name: string }[];
  synonyms: { name: string; status: string }[];
  plant_parts: string[];
  habitat_description?: string;
  geographic_distribution: string[];
  conservation?: {
    status_code: string;
    status_label: string;
    threat_summary?: string;
    cultivation_recommendation?: string;
  };
  traditional_uses: {
    id: string;
    system: string;
    use_name: string;
    traditional_indication: string;
    plant_part: string;
    source_citation: string;
  }[];
  powo_id?: string;
  gbif_taxon_key?: number;
}

interface CompoundRecord {
  id: string;
  name: string;
  iupac_name?: string;
  canonical_smiles?: string;
  pubchem_cid?: number;
  chembl_id?: string;
  chemical_class?: string;
  plant_parts_detected: string[];
  properties?: {
    molecular_weight?: number;
    logp?: number;
    tpsa?: number;
    h_bond_donors?: number;
    h_bond_acceptors?: number;
    rotatable_bonds?: number;
  };
  bioactivities: {
    id: string;
    target_id: string;
    target_name: string;
    assay_type: string;
    activity_type: string;
    activity_value?: number;
    activity_unit?: string;
    pubmed_id?: string;
    chembl_assay_id?: string;
    is_experimental: boolean;
  }[];
}

const BOOKMARKS_KEY = "ayurgraph_saved_bookmarks_v1";

const OFFLINE_PLANT_FALLBACK: PlantRecord = {
  id: "PLANT_001",
  scientific_name: "Withania somnifera",
  family: "Solanaceae",
  common_names: ["Ashwagandha", "Indian Ginseng", "Winter Cherry"],
  traditional_names: [
    { language: "Sanskrit", name: "Ashwagandha (अश्वगन्धा)" },
    { language: "Tamil", name: "Amukkara" },
  ],
  synonyms: [{ name: "Physalis somnifera L.", status: "Basionym" }],
  plant_parts: ["Root", "Leaf", "Berry", "Stem Bark"],
  habitat_description: "Dry stony soils, scrublands, and semi-arid subtropical cultivation belts.",
  geographic_distribution: ["India (Madhya Pradesh, Rajasthan, Punjab)", "Mediterranean", "Sub-Saharan Africa"],
  conservation: {
    status_code: "LC",
    status_label: "Least Concern",
    threat_summary: "Widely cultivated agricultural crop in arid agronomic zones.",
    cultivation_recommendation: "Prefer cultivated agronomic varieties to minimize wild rhizosphere collection pressure.",
  },
  traditional_uses: [
    {
      id: "TU_001",
      system: "Ayurveda",
      use_name: "Rasayana (Rejuvenation & Longevity)",
      traditional_indication: "General debility, somatic exhaustion, cognitive decline",
      plant_part: "Root",
      source_citation: "Charaka Samhita Chikitsasthana 1.1:75",
    },
    {
      id: "TU_002",
      system: "Ayurveda",
      use_name: "Medhya (Nootropic & Mind Stability)",
      traditional_indication: "Stress adaptation, sleep dysregulation, neurological fatigue",
      plant_part: "Root",
      source_citation: "Ashtanga Hridaya Uttarasthana 39",
    },
  ],
  powo_id: "urn:lsid:ipni.org:names:821709-1",
  gbif_taxon_key: 2928823,
};

const OFFLINE_COMPOUNDS_FALLBACK: CompoundRecord[] = [
  {
    id: "CMP_001",
    name: "Withaferin A",
    canonical_smiles: "CC12CCC3C(C1CCC2(C(C)C4=CC(=O)C(=CO4)C)O)C5(C6CC(C=CC6=O)O5)C",
    pubchem_cid: 265237,
    chembl_id: "CHEMBL452107",
    chemical_class: "Steroidal Lactone (Withanolide)",
    plant_parts_detected: ["Root", "Leaf"],
    properties: { molecular_weight: 470.6, logp: 3.4, tpsa: 96.2, h_bond_donors: 2, h_bond_acceptors: 6, rotatable_bonds: 1 },
    bioactivities: [
      {
        id: "BIO_001",
        target_id: "TGT_001",
        target_name: "Nuclear Factor NF-kappa-B p105 (NFKB1)",
        assay_type: "Inhibition",
        activity_type: "IC50",
        activity_value: 1.2,
        activity_unit: "uM",
        pubmed_id: "19800773",
        chembl_assay_id: "CHEMBL829104",
        is_experimental: true,
      },
      {
        id: "BIO_002",
        target_id: "TGT_002",
        target_name: "Heat Shock Protein 90-alpha (HSP90AA1)",
        assay_type: "Binding",
        activity_type: "Ki",
        activity_value: 0.24,
        activity_unit: "uM",
        pubmed_id: "16709705",
        chembl_assay_id: "CHEMBL864119",
        is_experimental: true,
      },
    ],
  },
];

function DigitalTwinContent() {
  const searchParams = useSearchParams();
  const urlPlant = searchParams.get("plant");

  const [plants, setPlants] = useState<PlantRecord[]>([]);
  const [selectedPlantId, setSelectedPlantId] = useState<string>(urlPlant || "PLANT_001");
  const [compounds, setCompounds] = useState<CompoundRecord[]>([]);
  const [selectedPart, setSelectedPart] = useState<string>("Root");
  const [selectedCompoundId, setSelectedCompoundId] = useState<string>("");
  const [exploded, setExploded] = useState<boolean>(false);
  const [darkLab, setDarkLab] = useState<boolean>(true);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("full");
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [offlineFallback, setOfflineFallback] = useState<boolean>(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(BOOKMARKS_KEY);
      if (raw) setSavedIds(JSON.parse(raw));
    } catch {
      // Ignore storage errors
    }
    apiFetch(`${API_BASE}/plants`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data: PlantRecord[]) => {
        if (Array.isArray(data) && data.length > 0) {
          setPlants(data);
          setOfflineFallback(false);
        } else {
          setPlants([OFFLINE_PLANT_FALLBACK]);
          setOfflineFallback(true);
        }
        setLoading(false);
      })
      .catch(() => {
        setPlants([OFFLINE_PLANT_FALLBACK]);
        setCompounds(OFFLINE_COMPOUNDS_FALLBACK);
        setSelectedCompoundId("CMP_001");
        setOfflineFallback(true);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (urlPlant) setSelectedPlantId(urlPlant);
  }, [urlPlant]);

  const activePlant = useMemo(
    () => plants.find((p) => p.id === selectedPlantId) || plants[0] || null,
    [plants, selectedPlantId]
  );

  useEffect(() => {
    if (!selectedPlantId) return;
    apiFetch(`${API_BASE}/plants/${selectedPlantId}/compounds`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data: CompoundRecord[]) => {
        if (Array.isArray(data) && data.length > 0) {
          setCompounds(data);
          setSelectedCompoundId(data[0].id);
        }
      })
      .catch(() => {
        setCompounds(OFFLINE_COMPOUNDS_FALLBACK);
        setSelectedCompoundId("CMP_001");
      });
  }, [selectedPlantId]);

  useEffect(() => {
    if (activePlant && activePlant.plant_parts.length > 0) {
      setSelectedPart(activePlant.plant_parts[0]);
    }
  }, [activePlant]);

  const partFilteredCompounds = useMemo(() => {
    const partLower = selectedPart.toLowerCase();
    const matches = compounds.filter((c) =>
      c.plant_parts_detected.some(
        (p) => p.toLowerCase().includes(partLower) || partLower.includes(p.toLowerCase())
      )
    );
    return matches.length > 0 ? matches : compounds;
  }, [compounds, selectedPart]);

  useEffect(() => {
    if (
      partFilteredCompounds.length > 0 &&
      !partFilteredCompounds.some((c) => c.id === selectedCompoundId)
    ) {
      setSelectedCompoundId(partFilteredCompounds[0].id);
    }
  }, [partFilteredCompounds, selectedCompoundId]);

  const activeCompound =
    partFilteredCompounds.find((c) => c.id === selectedCompoundId) ||
    partFilteredCompounds[0] ||
    null;

  const toggleSave = (id: string) => {
    try {
      const next = savedIds.includes(id)
        ? savedIds.filter((s) => s !== id)
        : [...savedIds, id];
      setSavedIds(next);
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* Header Banner */}
      <div className="p-6 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#0E281D] text-[#C8833E] text-[11px] font-mono uppercase tracking-wider mb-2">
            <Leaf className="w-3.5 h-3.5" />
            <span>Signature Laboratory • Living 3D Botanical Digital Twin</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-botanical-forest">
            Interactive Botanical Specimen &amp; Molecular Anatomy
          </h1>
          <p className="text-xs text-botanical-charcoal-muted mt-1 max-w-2xl leading-relaxed">
            Rotate the 3D plant in 360°, toggle exploded anatomy, select individual medicinal organs, and trace organ-specific phytochemicals to verified ChEMBL targets and evidence provenance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Select Medicinal Plant"
            value={selectedPlantId}
            onChange={(e) => setSelectedPlantId(e.target.value)}
            className="text-xs bg-botanical-parchment border border-botanical-parchment-border rounded-md px-3 py-2 text-botanical-forest font-medium outline-none focus:border-botanical-amber"
          >
            {plants.map((p) => (
              <option key={p.id} value={p.id}>
                {p.scientific_name} ({p.common_names[0]})
              </option>
            ))}
          </select>

          {activePlant && (
            <button
              type="button"
              onClick={() => toggleSave(activePlant.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium border transition-colors ${
                savedIds.includes(activePlant.id)
                  ? "bg-botanical-forest text-botanical-parchment border-botanical-forest"
                  : "bg-botanical-parchment border-botanical-parchment-border text-botanical-forest hover:border-botanical-amber"
              }`}
            >
              {savedIds.includes(activePlant.id) ? (
                <BookmarkCheck className="w-3.5 h-3.5 text-botanical-amber" />
              ) : (
                <Bookmark className="w-3.5 h-3.5" />
              )}
              <span>{savedIds.includes(activePlant.id) ? "Saved" : "Bookmark"}</span>
            </button>
          )}
        </div>
      </div>

      {offlineFallback && (
        <div className="px-4 py-2.5 rounded-lg bg-[#FDF8EB] border border-[#C8833E]/40 text-[#9E6024] text-xs font-mono">
          VERIFIED SAMPLE FALLBACK • Live FastAPI backend unreachable ({API_BASE}). Displaying curated Withania somnifera specimen and Withaferin A conformer.
        </div>
      )}

      {loading || !activePlant ? (
        <div className="p-12 text-center text-xs text-botanical-charcoal-muted">
          Loading botanical digital twin specimen...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 7 Cols: 3D Botanical Digital Twin + Camera / Organ Controls */}
          <div className="lg:col-span-7 space-y-4">
            {/* Toolbar Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-[10px] uppercase text-botanical-charcoal-muted mr-1">
                  Camera:
                </span>
                {(["full", "root", "leaf", "crown"] as CameraPreset[]).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setCameraPreset(preset)}
                    className={`px-2.5 py-1 rounded font-mono text-[10px] capitalize transition-colors ${
                      cameraPreset === preset
                        ? "bg-botanical-forest text-botanical-parchment font-semibold"
                        : "bg-botanical-parchment text-botanical-charcoal border border-botanical-parchment-border"
                    }`}
                  >
                    {preset === "full" ? "Full Plant" : preset}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setExploded((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded font-mono text-[10px] border transition-colors ${
                    exploded
                      ? "bg-botanical-amber text-botanical-forest-deep border-botanical-amber font-semibold"
                      : "bg-botanical-parchment text-botanical-forest border-botanical-parchment-border"
                  }`}
                >
                  <Layers className="w-3 h-3" />
                  <span>{exploded ? "Assemble Twin" : "Exploded Anatomy"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDarkLab((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-botanical-parchment border border-botanical-parchment-border font-mono text-[10px] text-botanical-forest"
                  title="Toggle Dark Laboratory / Light Specimen Mode"
                >
                  {darkLab ? <Sun className="w-3 h-3 text-botanical-amber" /> : <Moon className="w-3 h-3" />}
                  <span>{darkLab ? "Light Lab" : "Dark Lab"}</span>
                </button>
              </div>
            </div>

            {/* 3D Interactive Specimen */}
            <BotanicalDigitalTwin3D
              plantId={activePlant.id}
              scientificName={activePlant.scientific_name}
              selectedPart={selectedPart}
              onSelectPart={(org) => setSelectedPart(org)}
              exploded={exploded}
              darkLab={darkLab}
              cameraPreset={cameraPreset}
            />

            {/* Plant Part Selector + Taxonomy & Traditional Attribution */}
            <div className="p-5 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-botanical-amber-deep font-semibold">
                    Select Medicinal Plant Part
                  </span>
                  <h2 className="font-serif italic text-xl font-bold text-botanical-forest">
                    {activePlant.scientific_name} — {activePlant.family}
                  </h2>
                </div>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-botanical-forest text-botanical-parchment">
                  IUCN: {activePlant.conservation?.status_code || "LC"}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {activePlant.plant_parts.map((part) => {
                  const active = selectedPart.toLowerCase() === part.toLowerCase();
                  return (
                    <button
                      key={part}
                      type="button"
                      onClick={() => setSelectedPart(part)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        active
                          ? "bg-botanical-forest text-botanical-parchment border-botanical-amber"
                          : "bg-botanical-parchment text-botanical-charcoal border-botanical-parchment-border hover:border-botanical-amber"
                      }`}
                    >
                      {part}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2 border-t border-botanical-parchment-border">
                <div className="p-3 rounded-lg bg-botanical-parchment border border-botanical-parchment-border space-y-1">
                  <div className="font-mono text-[10px] uppercase text-botanical-charcoal-muted">
                    Traditional Knowledge Attribution
                  </div>
                  {activePlant.traditional_uses.slice(0, 2).map((tu) => (
                    <div key={tu.id} className="text-[11px]">
                      <strong className="text-botanical-forest">{tu.use_name}</strong> ({tu.plant_part}) —{" "}
                      <span className="text-botanical-charcoal-muted">{tu.source_citation}</span>
                    </div>
                  ))}
                </div>
                <div className="p-3 rounded-lg bg-botanical-parchment border border-botanical-parchment-border space-y-1">
                  <div className="font-mono text-[10px] uppercase text-botanical-charcoal-muted">
                    Biodiversity &amp; Taxonomic Identifiers
                  </div>
                  <div className="font-mono text-[10px] text-botanical-forest">
                    POWO: {activePlant.powo_id || "Curated"}
                  </div>
                  <div className="font-mono text-[10px] text-botanical-forest">
                    GBIF Taxon Key: {activePlant.gbif_taxon_key || "N/A"}
                  </div>
                  <div className="text-[11px] text-botanical-charcoal-muted">
                    Range: {activePlant.geographic_distribution.slice(0, 2).join(", ")}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right 5 Cols: Organ-Linked Phytochemicals -> 3D Molecule -> Targets & Evidence */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-5 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-botanical-parchment-border">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-botanical-amber-deep font-semibold">
                    Phytochemical Connection ({selectedPart})
                  </span>
                  <h3 className="font-serif text-lg font-bold text-botanical-forest">
                    Detected Compounds ({partFilteredCompounds.length})
                  </h3>
                </div>
                <FlaskConical className="w-5 h-5 text-botanical-amber" />
              </div>

              {/* Compound Pills */}
              <div className="flex flex-wrap gap-1.5">
                {partFilteredCompounds.map((cmp) => {
                  const active = activeCompound?.id === cmp.id;
                  return (
                    <button
                      key={cmp.id}
                      type="button"
                      onClick={() => setSelectedCompoundId(cmp.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        active
                          ? "bg-botanical-forest text-botanical-parchment border-botanical-amber"
                          : "bg-botanical-parchment text-botanical-charcoal border-botanical-parchment-border hover:border-botanical-amber"
                      }`}
                    >
                      {cmp.name}
                    </button>
                  );
                })}
              </div>

              {/* Selected Compound 3D Structure + Properties + Targets */}
              {activeCompound ? (
                <div className="space-y-4">
                  <FloatingMolecule compound={activeCompound} className="w-full" />

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="font-serif text-xl font-bold text-botanical-forest">
                        {activeCompound.name}
                      </h4>
                      {activeCompound.pubchem_cid && (
                        <a
                          href={`https://pubchem.ncbi.nlm.nih.gov/compound/${activeCompound.pubchem_cid}`}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-[10px] text-botanical-amber-deep hover:underline flex items-center gap-1"
                        >
                          <span>CID {activeCompound.pubchem_cid}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                    <p className="font-mono text-[10px] text-botanical-charcoal-muted break-all">
                      SMILES: {activeCompound.canonical_smiles || "Unavailable"}
                    </p>
                    <div className="grid grid-cols-3 gap-2 text-[11px]">
                      <div className="p-2 rounded bg-botanical-parchment border border-botanical-parchment-border">
                        <span className="font-mono text-[9px] text-botanical-charcoal-muted block">MW</span>
                        <strong className="text-botanical-forest">
                          {activeCompound.properties?.molecular_weight ?? "N/A"}
                        </strong>
                      </div>
                      <div className="p-2 rounded bg-botanical-parchment border border-botanical-parchment-border">
                        <span className="font-mono text-[9px] text-botanical-charcoal-muted block">cLogP</span>
                        <strong className="text-botanical-forest">
                          {activeCompound.properties?.logp ?? "N/A"}
                        </strong>
                      </div>
                      <div className="p-2 rounded bg-botanical-parchment border border-botanical-parchment-border">
                        <span className="font-mono text-[9px] text-botanical-charcoal-muted block">TPSA</span>
                        <strong className="text-botanical-forest">
                          {activeCompound.properties?.tpsa ?? "N/A"} A²
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* Molecular Targets & Evidence Classification */}
                  <div className="space-y-2 pt-2 border-t border-botanical-parchment-border">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-botanical-charcoal-muted font-semibold">
                      Reported Molecular Targets (ChEMBL)
                    </div>
                    {activeCompound.bioactivities.length > 0 ? (
                      <div className="space-y-2">
                        {activeCompound.bioactivities.map((bio) => (
                          <div
                            key={bio.id}
                            className="p-2.5 rounded-lg bg-botanical-parchment border border-botanical-parchment-border text-xs space-y-1"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <strong className="text-botanical-forest">{bio.target_name}</strong>
                              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                                {bio.is_experimental ? "Experimental" : "Predicted"}
                              </span>
                            </div>
                            <div className="flex items-center justify-between font-mono text-[10px] text-botanical-charcoal-muted">
                              <span>
                                {bio.activity_type} = {bio.activity_value} {bio.activity_unit}
                              </span>
                              {bio.pubmed_id && (
                                <a
                                  href={`https://pubmed.ncbi.nlm.nih.gov/${bio.pubmed_id}/`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-botanical-amber-deep hover:underline"
                                >
                                  PMID:{bio.pubmed_id}
                                </a>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900 flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>
                          No direct ChEMBL experimental bioassays indexed for {activeCompound.name} (flagged as Research Gap).
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Quick Navigation Actions */}
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <Link
                      href={`/phytodiscover?compound=${activeCompound.id}`}
                      className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-botanical-forest text-botanical-parchment text-xs font-medium hover:bg-botanical-forest-mid"
                    >
                      <FlaskConical className="w-3.5 h-3.5 text-botanical-amber" />
                      <span>PhytoDiscover</span>
                    </Link>
                    <Link
                      href={`/ethnograph`}
                      className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-botanical-parchment border border-botanical-parchment-border text-botanical-forest text-xs font-medium hover:border-botanical-amber"
                    >
                      <Network className="w-3.5 h-3.5 text-botanical-amber" />
                      <span>Graph View</span>
                    </Link>
                    <Link
                      href={`/bioguard?plant=${activePlant.id}`}
                      className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-botanical-parchment border border-botanical-parchment-border text-botanical-forest text-xs font-medium hover:border-botanical-amber"
                    >
                      <Globe2 className="w-3.5 h-3.5 text-botanical-amber" />
                      <span>BioGuard</span>
                    </Link>
                    <Link
                      href={`/copilot?plant=${activePlant.id}`}
                      className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-botanical-amber text-botanical-forest-deep text-xs font-semibold hover:bg-botanical-amber-glow"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Ask Copilot</span>
                    </Link>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DigitalTwinPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-xs text-botanical-charcoal-muted">
          Loading Botanical Digital Twin...
        </div>
      }
    >
      <DigitalTwinContent />
    </Suspense>
  );
}
