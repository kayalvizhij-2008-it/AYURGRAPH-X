"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Sparkles,
  Send,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
  FlaskConical,
  Search,
  ArrowRight,
} from "lucide-react";
import { API_BASE, apiFetch } from "@/lib/api";
import VoiceResearchAssistant from "@/components/VoiceResearchAssistant";

interface CopilotResponse {
  question: string;
  answer: string;
  matched_plant?: string;
  matched_compound?: string;
  experimental_findings: string[];
  computational_or_inferred: string[];
  citations: { label: string; url: string }[];
  research_gaps: string[];
  evidence_status: string;
  recommended_routes: { label: string; href: string }[];
}

interface ResearchGapItem {
  id: string;
  category: string;
  severity: string;
  plant_id?: string | null;
  plant_name: string;
  title: string;
  description: string;
  recommended_investigation: string;
  label: string;
}

const SUGGESTED_QUESTIONS = [
  "What phytochemicals have been reported for Withania somnifera?",
  "Which plant parts have documented medicinal uses in Withania somnifera?",
  "What molecular targets are associated with Curcumin?",
  "What is experimentally reported versus computationally predicted?",
  "What research gaps remain across indexed medicinal plants?",
];

function CopilotContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialPlant = searchParams.get("plant");

  const [question, setQuestion] = useState<string>(
    initialPlant
      ? "What phytochemicals and molecular targets are reported for this plant?"
      : SUGGESTED_QUESTIONS[0]
  );
  const [asking, setAsking] = useState(false);
  const [response, setResponse] = useState<CopilotResponse | null>(null);
  const [gaps, setGaps] = useState<ResearchGapItem[]>([]);
  const [gapFilter, setGapFilter] = useState<string>("ALL");
  const [apiError, setApiError] = useState<string | null>(null);

  const runAsk = async (queryText: string) => {
    if (!queryText.trim()) return;
    const lowered = queryText.toLowerCase();

    // Optional voice/text navigation commands
    if (lowered.includes("open digital twin")) {
      router.push("/digital-twin");
      return;
    }
    if (lowered.includes("open ethnograph")) {
      router.push("/ethnograph");
      return;
    }
    if (lowered.includes("open bioguard")) {
      router.push("/bioguard");
      return;
    }

    setAsking(true);
    setApiError(null);
    try {
      const res = await apiFetch(`${API_BASE}/copilot/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: queryText.trim(),
          plant_id: initialPlant || undefined,
        }),
      });
      if (res.ok) {
        const data: CopilotResponse = await res.json();
        setResponse(data);
      } else {
        setApiError(`Copilot endpoint returned HTTP ${res.status} (${API_BASE}).`);
      }
    } catch {
      setApiError(`Backend API unreachable (${API_BASE}). Deploy Render backend & configure NEXT_PUBLIC_API_URL in Vercel.`);
    } finally {
      setAsking(false);
    }
  };

  useEffect(() => {
    runAsk(question);
    apiFetch(`${API_BASE}/copilot/gaps`)
      .then((r) => (r.ok ? r.json() : { gaps: [] }))
      .then((data) => {
        if (Array.isArray(data.gaps)) setGaps(data.gaps);
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredGaps = gaps.filter((g) => {
    if (gapFilter === "ALL") return true;
    return g.category === gapFilter;
  });

  const gapCategories = Array.from(new Set(gaps.map((g) => g.category)));

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* Header */}
      <div className="p-6 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#0E281D] text-[#C8833E] text-[11px] font-mono uppercase tracking-wider mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI Research Intelligence • Copilot &amp; Gap Detector</span>
        </div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-botanical-forest">
          Explainable Ethnopharmacology Copilot
        </h1>
        <p className="text-xs text-botanical-charcoal-muted mt-1 max-w-2xl leading-relaxed">
          Query phytochemicals, plant parts, molecular targets, citations, and research gaps. Every answer separates empirical measurements from computational predictions and reports insufficient evidence honestly.
        </p>
      </div>

      {/* ElevenLabs Voice + Speech Input Bar */}
      {apiError && (
        <div className="p-3.5 rounded-lg bg-[#FDF8EB] border border-[#C8833E]/40 text-xs text-[#9E6024] font-mono">
          {apiError}
        </div>
      )}
      <VoiceResearchAssistant
        latestAnswerText={response?.answer}
        onVoiceTranscript={(t) => {
          setQuestion(t);
          runAsk(t);
        }}
      />

      {/* Question Input & Suggested Prompts */}
      <div className="p-5 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runAsk(question);
          }}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-botanical-charcoal-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about a plant, compound, target, citation, or research gap..."
              className="w-full bg-botanical-parchment border border-botanical-parchment-border rounded-lg pl-9 pr-4 py-2.5 text-xs sm:text-sm text-botanical-forest outline-none focus:border-botanical-amber"
            />
          </div>
          <button
            type="submit"
            disabled={asking || !question.trim()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-botanical-forest hover:bg-botanical-forest-mid text-botanical-parchment text-xs font-semibold disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5 text-botanical-amber" />
            <span>{asking ? "Analyzing..." : "Ask Copilot"}</span>
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {SUGGESTED_QUESTIONS.map((sq) => (
            <button
              key={sq}
              type="button"
              onClick={() => {
                setQuestion(sq);
                runAsk(sq);
              }}
              className="text-left text-[11px] px-3 py-1.5 rounded-lg bg-botanical-parchment border border-botanical-parchment-border text-botanical-charcoal hover:border-botanical-amber transition-colors"
            >
              {sq}
            </button>
          ))}
        </div>
      </div>

      {/* Copilot Grounded Response */}
      {response && (
        <div className="p-6 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-botanical-parchment-border">
            <span className="font-mono text-[10px] uppercase tracking-wider px-2.5 py-1 rounded bg-[#0E281D] text-[#C8833E] font-semibold">
              {response.evidence_status}
            </span>
            {response.matched_plant && (
              <span className="font-serif italic text-sm font-semibold text-botanical-forest">
                Context: {response.matched_plant}
                {response.matched_compound ? ` • ${response.matched_compound}` : ""}
              </span>
            )}
          </div>

          <p className="text-sm text-botanical-charcoal leading-relaxed font-medium">
            {response.answer}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Experimental Findings */}
            <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-emerald-800 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Experimental &amp; Literature Reported</span>
              </div>
              {response.experimental_findings.length > 0 ? (
                <ul className="space-y-1.5 text-xs text-emerald-950">
                  {response.experimental_findings.map((item, idx) => (
                    <li key={idx} className="leading-relaxed">
                      • {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-emerald-900/75">
                  No direct experimental ChEMBL assay measurements matched this specific prompt.
                </p>
              )}
            </div>

            {/* Computational & Cautionary Caveats */}
            <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 space-y-2">
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-amber-800 font-semibold">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Computational Boundaries &amp; Gaps</span>
              </div>
              <ul className="space-y-1.5 text-xs text-amber-950">
                {response.computational_or_inferred.map((item, idx) => (
                  <li key={`comp-${idx}`} className="leading-relaxed">
                    • {item}
                  </li>
                ))}
                {response.research_gaps.map((g, idx) => (
                  <li key={`gap-${idx}`} className="leading-relaxed font-medium">
                    • Gap: {g}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Citations & Deep-Dive Navigation */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-botanical-parchment-border">
            <div className="flex flex-wrap gap-2">
              {response.citations.map((cit, idx) =>
                cit.url.startsWith("/") ? (
                  <Link
                    key={idx}
                    href={cit.url}
                    className="font-mono text-[10px] px-2.5 py-1 rounded bg-botanical-parchment border border-botanical-parchment-border text-botanical-forest hover:border-botanical-amber"
                  >
                    {cit.label}
                  </Link>
                ) : (
                  <a
                    key={idx}
                    href={cit.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[10px] px-2.5 py-1 rounded bg-botanical-parchment border border-botanical-parchment-border text-botanical-forest hover:border-botanical-amber"
                  >
                    <span>{cit.label}</span>
                    <ExternalLink className="w-3 h-3 text-botanical-amber" />
                  </a>
                )
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {response.recommended_routes.map((rt) => (
                <Link
                  key={rt.href}
                  href={rt.href}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-botanical-forest text-botanical-parchment text-[11px] font-medium hover:bg-botanical-forest-mid"
                >
                  <span>{rt.label}</span>
                  <ArrowRight className="w-3 h-3 text-botanical-amber" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Programmatic Research Gap Detector */}
      <div className="p-6 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-botanical-parchment-border">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-botanical-amber-deep font-semibold">
              Automated Knowledge Graph Audit
            </div>
            <h2 className="font-serif text-xl font-bold text-botanical-forest">
              Research Gap Detector ({filteredGaps.length})
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setGapFilter("ALL")}
              className={`px-2.5 py-1 rounded font-mono text-[10px] ${
                gapFilter === "ALL"
                  ? "bg-botanical-forest text-botanical-parchment"
                  : "bg-botanical-parchment border border-botanical-parchment-border text-botanical-charcoal"
              }`}
            >
              All ({gaps.length})
            </button>
            {gapCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setGapFilter(cat)}
                className={`px-2.5 py-1 rounded font-mono text-[10px] ${
                  gapFilter === cat
                    ? "bg-botanical-forest text-botanical-parchment"
                    : "bg-botanical-parchment border border-botanical-parchment-border text-botanical-charcoal"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredGaps.map((gap) => (
            <div
              key={gap.id}
              className="p-4 rounded-xl bg-botanical-parchment border border-botanical-parchment-border space-y-2 text-xs flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] text-botanical-amber-deep font-semibold">
                    {gap.category}
                  </span>
                  <span className="font-mono text-[9px] px-2 py-0.5 rounded bg-[#0E281D] text-[#F7F5EE]">
                    {gap.severity}
                  </span>
                </div>
                <h3 className="font-serif text-base font-bold text-botanical-forest">
                  {gap.title}
                </h3>
                <p className="text-botanical-charcoal-muted leading-relaxed">{gap.description}</p>
              </div>
              <div className="pt-2 border-t border-botanical-parchment-border flex items-center justify-between text-[10px] font-mono text-botanical-sage-dark">
                <span>{gap.label}</span>
                {gap.plant_id && (
                  <Link
                    href={`/digital-twin?plant=${gap.plant_id}`}
                    className="text-botanical-amber-deep hover:underline inline-flex items-center gap-1"
                  >
                    <FlaskConical className="w-3 h-3" />
                    <span>Inspect Plant</span>
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function CopilotPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-xs text-botanical-charcoal-muted">
          Loading AI Research Copilot...
        </div>
      }
    >
      <CopilotContent />
    </Suspense>
  );
}
