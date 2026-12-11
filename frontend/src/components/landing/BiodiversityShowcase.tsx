"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Globe2, ShieldAlert, ArrowRight, ShieldCheck, MapPin } from "lucide-react";
import { API_BASE } from "@/lib/api";
import { FALLBACK_BIODIVERSITY_SPECIES, IntegrationStatus } from "@/lib/landingData";

const BioGlobe3D = dynamic(() => import("@/components/3d/BioGlobe3D"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-72 rounded-xl bg-[#091A13] border border-[#8BA794]/20 flex flex-col items-center justify-center">
      <div className="w-8 h-8 rounded-full border-2 border-[#C8833E]/30 border-t-[#C8833E] animate-spin" />
      <span className="mt-2 font-mono text-[10px] text-[#8BA794]">Loading 3D Biodiversity Globe</span>
    </div>
  ),
});

interface BiodiversityOccurrence {
  key?: number | string;
  country?: string;
  country_code?: string;
  state_province?: string;
  latitude: number;
  longitude: number;
  year?: number | string;
  basis_of_record?: string;
  coordinate_fuzzed?: boolean;
}

interface BiodiversityProfile {
  plant_id: string;
  scientific_name: string;
  family: string;
  common_name?: string;
  status_code: string;
  status_label: string;
  assessment_year: number;
  is_sensitive_species: boolean;
  threat_summary: string;
  cultivation_recommendation: string;
  geographic_distribution: string[];
  occurrences: BiodiversityOccurrence[];
}

export default function BiodiversityShowcase() {
  const [selectedPlantId, setSelectedPlantId] = useState<string>("PLANT_001");
  const [profile, setProfile] = useState<BiodiversityProfile>(FALLBACK_BIODIVERSITY_SPECIES[0]);
  const [selectedOcc, setSelectedOcc] = useState<BiodiversityOccurrence | null>(
    FALLBACK_BIODIVERSITY_SPECIES[0].occurrences[0]
  );
  const [dataStatus, setDataStatus] = useState<IntegrationStatus>("VERIFIED SAMPLE");

  useEffect(() => {
    const fallback =
      FALLBACK_BIODIVERSITY_SPECIES.find((s) => s.plant_id === selectedPlantId) ||
      FALLBACK_BIODIVERSITY_SPECIES[0];
    setProfile(fallback);
    setSelectedOcc(fallback.occurrences[0]);

    const controller = new AbortController();
    fetch(`${API_BASE}/biodiversity/${selectedPlantId}`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.plant_id) {
          setProfile({
            ...fallback,
            ...data,
            status_code: data.conservation_assessment?.status_code || fallback.status_code,
            status_label: data.conservation_assessment?.status_label || fallback.status_label,
            assessment_year: data.conservation_assessment?.assessment_year || fallback.assessment_year,
            threat_summary: data.conservation_assessment?.threat_summary || fallback.threat_summary,
            cultivation_recommendation:
              data.conservation_assessment?.cultivation_recommendation || fallback.cultivation_recommendation,
            occurrences:
              Array.isArray(data.occurrences) && data.occurrences.length > 0
                ? data.occurrences
                : fallback.occurrences,
          });
          setDataStatus(data.source_state === "LIVE" ? "LIVE" : "VERIFIED SAMPLE");
          if (Array.isArray(data.occurrences) && data.occurrences.length > 0) {
            setSelectedOcc(data.occurrences[0]);
          }
        }
      })
      .catch(() => setDataStatus("VERIFIED SAMPLE"));

    return () => controller.abort();
  }, [selectedPlantId]);

  return (
    <section
      id="biodiversity"
      className="bg-[#091A13] text-[#F7F5EE] py-20 sm:py-28 border-t border-[#8BA794]/15"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-4">
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C8833E]">
              BIODIVERSITY &amp; CONSERVATION INTELLIGENCE
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#F7F5EE] leading-[1.08]">
              Discovery must protect the biodiversity behind it.
            </h2>
            <p className="text-sm text-[#A7B5AA] leading-relaxed">
              Responsible research begins with responsible access. Every taxon is paired with regional occurrence context, conservation assessments, and coordinate-masking safeguards for threatened species.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-[10px] px-2.5 py-1.5 rounded bg-[#0E281D] border border-[#8BA794]/25 text-[#8BA794]">
              GBIF • {dataStatus}
            </span>
            <Link
              href={`/bioguard?plant=${selectedPlantId}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C8833E] hover:bg-[#D9924C] text-[#091A13] font-semibold text-xs tracking-wide transition-colors"
            >
              <Globe2 className="w-4 h-4" />
              <span>EXPLORE BIOGUARD</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Species Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {FALLBACK_BIODIVERSITY_SPECIES.map((sp) => {
            const active = sp.plant_id === selectedPlantId;
            return (
              <button
                key={sp.plant_id}
                type="button"
                onClick={() => setSelectedPlantId(sp.plant_id)}
                className={`px-4 py-2 rounded-lg text-xs border transition-colors ${
                  active
                    ? "bg-[#153A2A] border-[#C8833E] text-[#F7F5EE]"
                    : "bg-[#0E281D] border-[#8BA794]/20 text-[#A7B5AA] hover:text-[#F7F5EE]"
                }`}
              >
                <span className="font-serif italic font-semibold text-sm">{sp.scientific_name}</span>
                <span className="ml-2 font-mono text-[10px] text-[#C8833E]">{sp.status_code}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left 3D Terrestrial Globe */}
          <div className="lg:col-span-7 rounded-2xl bg-[#0E281D]/60 border border-[#8BA794]/25 p-4 sm:p-5 flex flex-col justify-between gap-4">
            <BioGlobe3D
              occurrences={profile.occurrences || []}
              isSensitiveSpecies={Boolean(profile.is_sensitive_species)}
              selectedOcc={selectedOcc}
              onSelectOcc={(occ) => setSelectedOcc(occ)}
              className="w-full"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-[#091A13] border border-[#8BA794]/20 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#C8833E] shrink-0 mt-0.5" />
                <div className="text-[11px] text-[#A7B5AA] leading-relaxed">
                  <strong className="text-[#F7F5EE] block mb-0.5">Protected Coordinate Policy</strong>
                  Precise coordinates of vulnerable or endangered medicinal flora are masked to regional administrative boundaries to prevent wild-harvest exploitation.
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#091A13] border border-[#8BA794]/20">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#C8833E] mb-1">
                  Active Occurrence Pin
                </div>
                {selectedOcc ? (
                  <div className="space-y-0.5 text-xs">
                    <div className="font-semibold text-[#F7F5EE] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#8BA794]" />
                      <span>
                        {selectedOcc.state_province || "Regional Basin"}, {selectedOcc.country}
                      </span>
                    </div>
                    <div className="font-mono text-[10px] text-[#A7B5AA]">
                      {selectedOcc.latitude}°N, {selectedOcc.longitude}°E • {selectedOcc.year || "Historical"}
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-[#A7B5AA]">Select a globe marker to inspect region</div>
                )}
              </div>
            </div>
          </div>

          {/* Right Conservation & Distribution Intelligence */}
          <div className="lg:col-span-5 rounded-2xl bg-[#FBF9F4] text-[#151D19] border border-[#DFD5C0] p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#DFD5C0]">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#9E6024] font-semibold">
                  Species Conservation Profile
                </span>
                <span className="font-mono text-[11px] px-2.5 py-0.5 rounded bg-[#0E281D] text-[#C8833E] font-semibold">
                  IUCN: {profile.status_code}
                </span>
              </div>

              <div>
                <h3 className="font-serif italic text-2xl sm:text-3xl font-semibold text-[#0E281D]">
                  {profile.scientific_name}
                </h3>
                <div className="font-mono text-[11px] text-[#5A6560] mt-0.5">
                  Family: {profile.family} • Assessment Year: {profile.assessment_year}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#F5F0E6] border border-[#DFD5C0] space-y-1.5">
                <div className="font-mono text-[10px] uppercase text-[#5A6560]">
                  Conservation Status ({profile.status_label})
                </div>
                <p className="text-xs text-[#232D28] leading-relaxed">{profile.threat_summary}</p>
              </div>

              <div className="p-4 rounded-xl bg-[#E3ECE6]/60 border border-[#5D7A68]/30 space-y-1.5">
                <div className="font-mono text-[10px] uppercase text-[#0E281D] font-semibold flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-[#C8833E]" />
                  <span>Cultivation-First Protocol</span>
                </div>
                <p className="text-xs text-[#151D19] leading-relaxed">
                  {profile.cultivation_recommendation}
                </p>
              </div>

              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#5A6560] mb-2">
                  Documented Geographic Range
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(profile.geographic_distribution || []).map((region: string) => (
                    <span
                      key={region}
                      className="font-mono text-[10px] px-2.5 py-1 rounded bg-[#F5F0E6] border border-[#DFD5C0] text-[#0E281D]"
                    >
                      {region}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#DFD5C0] font-serif italic text-base text-[#0E281D]">
              &ldquo;Responsible research begins with responsible access.&rdquo;
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
