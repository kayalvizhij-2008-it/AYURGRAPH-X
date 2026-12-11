"use client";

import React, { useEffect, useState } from "react";
import { Settings, RefreshCw, KeyRound, CheckCircle2, AlertCircle, Database } from "lucide-react";
import { API_BASE } from "@/lib/api";

export default function SettingsPage() {
  const [sources, setSources] = useState<any>(null);
  const [voiceStatus, setVoiceStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const probe = () => {
    setLoading(true);
    Promise.all([
      fetch(`${API_BASE}/analytics/sources/status`).then((r) => (r.ok ? r.json() : null)),
      fetch(`${API_BASE}/voice/status`).then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([s, v]) => {
        setSources(s);
        setVoiceStatus(v);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    probe();
  }, []);

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      <div className="p-6 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen flex items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-botanical-forest/10 border border-botanical-forest/20 text-botanical-forest text-[11px] font-mono uppercase tracking-wider mb-2">
            <Settings className="w-3.5 h-3.5" />
            <span>Platform Configuration & Diagnostics</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-botanical-forest">
            Data Sources & ElevenLabs Voice Setup
          </h1>
          <p className="text-xs text-botanical-charcoal-muted mt-1">
            Inspect live connectivity to PubChem, ChEMBL, GBIF, PubMed, and backend-only ElevenLabs speech credentials.
          </p>
        </div>
        <button
          type="button"
          onClick={probe}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-botanical-forest text-botanical-parchment text-xs font-medium"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Re-Check Sources</span>
        </button>
      </div>

      {/* External API Health */}
      <div className="p-6 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen space-y-4">
        <div className="flex items-center gap-2 font-serif text-lg font-bold text-botanical-forest">
          <Database className="w-5 h-5 text-botanical-amber" />
          <span>Scientific API Adapter Status</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {sources?.sources ? (
            Object.entries(sources.sources).map(([key, val]: [string, any]) => (
              <div key={key} className="p-3.5 rounded-lg bg-botanical-parchment border border-botanical-parchment-border flex items-center justify-between">
                <span className="font-mono uppercase font-semibold text-botanical-forest">{key}</span>
                <span className={`inline-flex items-center gap-1 font-mono text-[11px] ${val.reachable ? "text-emerald-700" : "text-amber-800"}`}>
                  {val.reachable ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                  {val.status}
                </span>
              </div>
            ))
          ) : (
            <div className="text-xs text-botanical-charcoal-muted">Probing external adapters...</div>
          )}
        </div>
      </div>

      {/* ElevenLabs Setup Guide */}
      <div className="p-6 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen space-y-4 text-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-serif text-lg font-bold text-botanical-forest">
            <KeyRound className="w-5 h-5 text-botanical-amber" />
            <span>AYURVOICE (ElevenLabs) Backend Configuration</span>
          </div>
          <span className={`px-2.5 py-1 rounded font-mono text-[10px] ${voiceStatus?.elevenlabs_configured ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}`}>
            {voiceStatus?.elevenlabs_configured ? "CONFIGURED" : "UNCONFIGURED"}
          </span>
        </div>

        <p className="text-botanical-charcoal-muted leading-relaxed">
          ElevenLabs API credentials are kept strictly on the Python FastAPI backend and are never exposed to client browsers or committed to Git. To enable Scribe speech-to-text and ElevenLabs TTS audio, set the following variables in <code className="font-mono bg-botanical-parchment px-1 py-0.5 rounded">backend/.env</code> (or Render environment settings):
        </p>

        <pre className="p-4 rounded-lg bg-botanical-forest-deep text-botanical-parchment font-mono text-[11px] overflow-x-auto">
{`ELEVENLABS_API_KEY=your_elevenlabs_api_key_here
ELEVENLABS_VOICE_ID=EXAVITQu4vr4xnSDxMaL
ELEVENLABS_TTS_MODEL=eleven_multilingual_v2
ELEVENLABS_STT_MODEL=scribe_v1`}
        </pre>
      </div>
    </div>
  );
}
