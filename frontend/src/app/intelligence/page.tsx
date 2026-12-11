"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Radar, AlertTriangle, Scale, History, ShieldCheck, ExternalLink } from "lucide-react";
import { API_BASE } from "@/lib/api";

export default function IntelligenceRadarPage() {
  const [gapsData, setGapsData] = useState<any>(null);
  const [contraData, setContraData] = useState<any>(null);
  const [changesData, setChangesData] = useState<any>(null);
  const [severityFilter, setSeverityFilter] = useState<"ALL" | "High" | "Medium">("ALL");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/analytics/gaps`).then((r) => (r.ok ? r.json() : null)),
      fetch(`${API_BASE}/analytics/contradictions`).then((r) => (r.ok ? r.json() : null)),
      fetch(`${API_BASE}/analytics/changes`).then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([g, c, ch]) => {
        setGapsData(g);
        setContraData(c);
        setChangesData(ch);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filteredGaps = (gapsData?.gaps || []).filter(
    (g: any) => severityFilter === "ALL" || g.severity === severityFilter
  );

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-16">
      <div className="p-6 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-botanical-amber/10 border border-botanical-amber/30 text-botanical-amber-deep text-[11px] font-mono uppercase tracking-wider mb-2">
            <Radar className="w-3.5 h-3.5" />
            <span>Scientific Intelligence • Gap Radar & Contradictions</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-botanical-forest">
            Evidence Gap Radar & Contradiction Explorer
          </h1>
          <p className="text-xs text-botanical-charcoal-muted mt-1 max-w-2xl leading-relaxed">
            Surface under-investigated medicinal plants, unvalidated phytochemicals, PAINS interference alerts, and conflicting evidence without falsely claiming automated consensus.
          </p>
        </div>

        <div className="flex gap-1.5">
          {(["ALL", "High", "Medium"] as const).map((sev) => (
            <button
              key={sev}
              type="button"
              onClick={() => setSeverityFilter(sev)}
              className={`px-3 py-1.5 rounded text-xs font-medium ${
                severityFilter === sev
                  ? "bg-botanical-forest text-botanical-parchment"
                  : "bg-botanical-parchment border border-botanical-parchment-border text-botanical-charcoal"
              }`}
            >
              {sev === "ALL" ? "All Severities" : `${sev} Priority`}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-xs text-botanical-charcoal-muted">Analyzing gaps and contradictions...</div>
      ) : (
        <>
          {/* Section 1: Evidence Gap Radar */}
          <section className="p-6 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-botanical-parchment-border">
              <div className="flex items-center gap-2">
                <Radar className="w-5 h-5 text-botanical-amber" />
                <h2 className="font-serif text-xl font-bold text-botanical-forest">
                  Ranked Evidence Gap Radar ({filteredGaps.length})
                </h2>
              </div>
              <span className="text-[10px] font-mono text-botanical-charcoal-muted">
                Sorted by Priority Score
              </span>
            </div>

            {gapsData?.caveat && (
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                <strong>Methodological Caveat:</strong> {gapsData.caveat}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredGaps.map((gap: any) => (
                <Link
                  key={gap.id}
                  href={gap.url}
                  className="p-4 rounded-lg bg-botanical-parchment border border-botanical-parchment-border hover:border-botanical-amber transition-colors space-y-1.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-serif font-bold text-sm text-botanical-forest">{gap.entity_name}</span>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                        gap.severity === "High" ? "bg-amber-100 text-amber-900" : "bg-botanical-parchment-surface text-botanical-charcoal-muted"
                      }`}
                    >
                      Score {gap.priority_score} • {gap.severity}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-botanical-amber-deep">{gap.gap_type}</div>
                  <p className="text-botanical-charcoal leading-relaxed">{gap.summary}</p>
                  <div className="text-[11px] text-emerald-800 pt-1">
                    <strong>Next Step:</strong> {gap.recommended_action}
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Section 2: Contradiction & Consensus Explorer */}
          <section className="p-6 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-botanical-parchment-border">
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-botanical-forest" />
                <div>
                  <h2 className="font-serif text-xl font-bold text-botanical-forest">
                    Contradiction & Consensus Explorer
                  </h2>
                  <p className="text-xs text-botanical-charcoal-muted">
                    {contraData?.total_records || 0} records with caveats • {contraData?.pains_flagged_count || 0} PAINS / assay-interference alerts
                  </p>
                </div>
              </div>
            </div>

            {contraData?.methodology_note && (
              <div className="p-3 rounded-lg bg-botanical-forest text-botanical-parchment text-xs flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-botanical-amber shrink-0 mt-0.5" />
                <span>{contraData.methodology_note}</span>
              </div>
            )}

            <div className="space-y-3">
              {(contraData?.items || []).map((item: any) => (
                <div
                  key={item.evidence_id}
                  className="p-4 rounded-lg bg-botanical-parchment border border-botanical-parchment-border space-y-2 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-botanical-amber-deep font-bold">
                        {item.evidence_id} • {item.identifier}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-botanical-forest text-botanical-parchment">
                        {item.evidence_category}
                      </span>
                      {item.is_pains_flagged && (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-100 text-rose-800 border border-rose-200 font-bold">
                          PAINS / Interference Flag
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] font-mono text-botanical-charcoal-muted">
                      {item.publication_date} • {item.consensus_status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                    <div className="p-3 rounded bg-emerald-50/70 border border-emerald-200">
                      <span className="text-[10px] font-mono font-bold uppercase text-emerald-800 block mb-1">
                        Supporting Observation ({item.origin})
                      </span>
                      <p className="text-emerald-950">{item.supporting_claim}</p>
                    </div>
                    <div className="p-3 rounded bg-amber-50/80 border border-amber-200">
                      <span className="text-[10px] font-mono font-bold uppercase text-amber-800 flex items-center gap-1 mb-1">
                        <AlertTriangle className="w-3 h-3" />
                        <span>Contradiction / Limitation</span>
                      </span>
                      <p className="text-amber-950">
                        {item.contradictory_finding || item.limitations}
                      </p>
                    </div>
                  </div>
                  {item.source_url && (
                    <a
                      href={item.source_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-mono text-botanical-forest hover:underline"
                    >
                      <span>{item.source_name}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Section 3: Knowledge Change Tracker */}
          <section className="p-6 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-botanical-parchment-border">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-botanical-amber" />
                <h2 className="font-serif text-lg font-bold text-botanical-forest">
                  Scientific Knowledge Change Tracker
                </h2>
              </div>
              <span className="text-[10px] font-mono text-botanical-charcoal-muted">
                {changesData?.refresh_policy}
              </span>
            </div>
            <div className="space-y-2 text-xs">
              {(changesData?.changes || []).map((c: any) => (
                <div
                  key={c.id}
                  className="p-3 rounded bg-botanical-parchment border border-botanical-parchment-border flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <span className="font-mono text-[10px] text-botanical-amber-deep font-semibold">
                      {c.source_name} • {c.record_type} ({c.entity_id})
                    </span>
                    <p className="text-botanical-charcoal">{c.summary}</p>
                  </div>
                  <span className="text-[10px] font-mono text-botanical-charcoal-muted shrink-0">
                    {new Date(c.retrieved_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
