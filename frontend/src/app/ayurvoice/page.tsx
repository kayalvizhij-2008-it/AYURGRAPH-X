"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Mic,
  Square,
  Send,
  Volume2,
  Pause,
  RotateCcw,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  History,
  Sparkles,
  Loader2,
  Bookmark,
  Navigation as NavIcon,
} from "lucide-react";
import { API_BASE } from "@/lib/api";

const SAMPLE_QUERIES = [
  { label: "Turmeric research", query: "Explain the medicinal research surrounding turmeric.", lang: "en" },
  { label: "Compare Triphala & Trikatu", query: "Compare Triphala and Trikatu.", lang: "en" },
  { label: "Withaferin A targets", query: "Which molecular targets are connected to Withaferin A?", lang: "en" },
  { label: "Haritaki conservation", query: "Show the conservation information for Terminalia chebula.", lang: "en" },
  { label: "Tamil: மஞ்சள்", query: "மஞ்சள்", lang: "ta" },
  { label: "Voice Nav: EthnoGraph", query: "Open EthnoGraph", lang: "en" },
  { label: "Voice Nav: Dossier", query: "Generate a research dossier", lang: "en" },
];

export default function AyurVoicePage() {
  const router = useRouter();

  const [voiceStatus, setVoiceStatus] = useState<any>(null);
  const [language, setLanguage] = useState<"en" | "ta" | "auto">("en");
  const [mode, setMode] = useState<"research" | "practitioner_notes">("research");

  // Recording state (ElevenLabs Scribe STT)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [recordingError, setRecordingError] = useState<string | null>(null);

  // Transcript preview & editable query
  const [transcript, setTranscript] = useState("");
  const [isQuerying, setIsQuerying] = useState(false);
  const [response, setResponse] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);

  // TTS Playback state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [ttsLoading, setTtsLoading] = useState(false);
  const [ttsState, setTtsState] = useState<"idle" | "playing" | "paused">("idle");
  const [ttsSpeed, setTtsSpeed] = useState(1.0);
  const [ttsVolume, setTtsVolume] = useState(0.9);
  const [ttsNotice, setTtsNotice] = useState<string | null>(null);

  // Confirmation modal for consequential voice commands
  const [pendingNavUrl, setPendingNavUrl] = useState<string | null>(null);
  const [savedNoteMsg, setSavedNoteMsg] = useState<string | null>(null);

  const loadHistory = () => {
    fetch(`${API_BASE}/voice/history`)
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => setHistory(d.items || []))
      .catch(() => {});
  };

  useEffect(() => {
    fetch(`${API_BASE}/voice/status`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setVoiceStatus(d))
      .catch(() => {});
    loadHistory();
  }, []);

  const startRecording = async () => {
    setRecordingError(null);
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setRecordingError("Microphone capture is unavailable in this browser context.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        await sendToScribe(blob);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch (err: any) {
      setRecordingError(err?.message || "Microphone permission denied.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const sendToScribe = async (audioBlob: Blob) => {
    setIsTranscribing(true);
    setRecordingError(null);
    try {
      const form = new FormData();
      form.append("file", audioBlob, "ayurvoice.webm");
      form.append("language_code", language);
      const res = await fetch(`${API_BASE}/voice/transcribe`, {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!data.configured || data.error) {
        setRecordingError(
          data.error || "ElevenLabs Scribe is not configured. Edit or type your query below."
        );
      } else if (data.transcript) {
        setTranscript(data.transcript);
      }
    } catch {
      setRecordingError("Failed to contact backend Scribe transcription endpoint.");
    } finally {
      setIsTranscribing(false);
    }
  };

  const submitQuery = async (overrideText?: string) => {
    const q = (overrideText ?? transcript).trim();
    if (!q) return;
    setIsQuerying(true);
    setTtsNotice(null);
    setSavedNoteMsg(null);
    try {
      const res = await fetch(`${API_BASE}/voice/query`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q, language, mode }),
      });
      if (res.ok) {
        const data = await res.json();
        setResponse(data);
        loadHistory();
        if (data.intent === "NAVIGATE" && data.navigation_url) {
          setPendingNavUrl(null);
        } else if (data.requires_confirmation && data.navigation_url) {
          setPendingNavUrl(data.navigation_url);
        }
      }
    } catch (err) {
      console.error("AYURVOICE query failed:", err);
    } finally {
      setIsQuerying(false);
    }
  };

  const speakResponse = async (textToSpeak: string) => {
    if (!textToSpeak) return;
    setTtsNotice(null);
    if (ttsState === "paused" && audioRef.current) {
      audioRef.current.play();
      setTtsState("playing");
      return;
    }

    setTtsLoading(true);
    try {
      const res = await fetch(`${API_BASE}/voice/tts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textToSpeak, speed: ttsSpeed }),
      });
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        if (audioRef.current) audioRef.current.pause();
        const audio = new Audio(url);
        audio.volume = ttsVolume;
        audio.playbackRate = ttsSpeed;
        audio.onended = () => {
          setTtsState("idle");
          URL.revokeObjectURL(url);
        };
        audioRef.current = audio;
        await audio.play();
        setTtsState("playing");
      } else {
        const err = await res.json().catch(() => ({}));
        setTtsNotice(err.detail || "ElevenLabs TTS is not configured on the backend.");
      }
    } catch {
      setTtsNotice("TTS endpoint unreachable.");
    } finally {
      setTtsLoading(false);
    }
  };

  const pauseTTS = () => {
    if (audioRef.current && ttsState === "playing") {
      audioRef.current.pause();
      setTtsState("paused");
    }
  };

  const stopTTS = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setTtsState("idle");
  };

  const saveVoiceNoteToWorkspace = async () => {
    if (!response) return;
    try {
      const res = await fetch(`${API_BASE}/workspace`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          item_type: "Note",
          entity_id: response.history_id || `NOTE_${Date.now()}`,
          title: `AYURVOICE: ${response.query.slice(0, 60)}`,
          subtitle: `Intent: ${response.intent}`,
          url: response.navigation_url || "/ayurvoice",
          notes: response.answer,
          collection_name: "AYURVOICE Transcripts",
        }),
      });
      if (res.ok) setSavedNoteMsg("Saved response to Research Library.");
    } catch {
      setSavedNoteMsg("Failed to save note.");
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* Header */}
      <div className="p-6 rounded-xl bg-botanical-forest-deep text-botanical-parchment border border-botanical-forest-mid shadow-botanical flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-botanical-amber/20 border border-botanical-amber/40 text-botanical-amber text-[11px] font-mono uppercase tracking-wider mb-2">
            <Mic className="w-3.5 h-3.5" />
            <span>AYURVOICE • ElevenLabs Scribe & Multilingual TTS</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold">
            Conversational BioCultural Discovery Assistant
          </h1>
          <p className="text-xs text-botanical-sage-light/85 mt-1 max-w-2xl leading-relaxed">
            Speak in Tamil or English, preview and edit transcripts before submission, query verified AYURGRAPH-X scientific evidence, and listen to narrated research summaries.
          </p>
        </div>

        <div className="flex flex-col items-start md:items-end gap-1.5 text-xs">
          <span
            className={`px-2.5 py-1 rounded font-mono text-[11px] border ${
              voiceStatus?.elevenlabs_configured
                ? "bg-emerald-500/20 border-emerald-400 text-emerald-200"
                : "bg-amber-500/20 border-amber-400 text-amber-200"
            }`}
          >
            {voiceStatus?.elevenlabs_configured
              ? "ElevenLabs Scribe + TTS Active"
              : "ElevenLabs API Key Missing (Text Copilot Active)"}
          </span>
          <Link href="/settings" className="text-[11px] text-botanical-amber hover:underline">
            View Backend Credential Setup →
          </Link>
        </div>
      </div>

      {/* Configuration Notice if ELEVENLABS_API_KEY is not set */}
      {voiceStatus && !voiceStatus.elevenlabs_configured && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <strong className="block">ElevenLabs Credentials Not Configured on Backend</strong>
            <p className="mt-0.5 leading-relaxed">{voiceStatus.status_message}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Workbench: Voice Recorder + Transcript Editor + Copilot Response (8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          {/* Controls Bar */}
          <div className="p-5 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs">
                <label className="font-semibold text-botanical-forest">Language:</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as any)}
                  className="bg-botanical-parchment border border-botanical-parchment-border rounded px-2.5 py-1.5 text-botanical-forest font-medium"
                >
                  <option value="en">English</option>
                  <option value="ta">Tamil (தமிழ்)</option>
                  <option value="auto">Multilingual Auto-Detect</option>
                </select>

                <label className="font-semibold text-botanical-forest ml-2">Mode:</label>
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value as any)}
                  className="bg-botanical-parchment border border-botanical-parchment-border rounded px-2.5 py-1.5 text-botanical-forest font-medium"
                >
                  <option value="research">Scientific Discovery</option>
                  <option value="practitioner_notes">Practitioner Research Notes (Consent-Gated)</option>
                </select>
              </div>

              {/* Record / Retry Buttons */}
              <div className="flex items-center gap-2">
                {!isRecording ? (
                  <button
                    type="button"
                    onClick={startRecording}
                    disabled={isTranscribing}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-botanical-forest text-botanical-parchment text-xs font-semibold hover:bg-botanical-forest-mid"
                  >
                    <Mic className="w-4 h-4 text-botanical-amber" />
                    <span>{isTranscribing ? "Transcribing (Scribe)..." : "Record Voice"}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-rose-700 text-white text-xs font-semibold animate-pulse"
                  >
                    <Square className="w-3.5 h-3.5" />
                    <span>Stop Recording</span>
                  </button>
                )}
                {transcript && (
                  <button
                    type="button"
                    onClick={() => {
                      setTranscript("");
                      setRecordingError(null);
                    }}
                    className="px-2.5 py-2 rounded-md bg-botanical-parchment border border-botanical-parchment-border text-xs text-botanical-charcoal-muted hover:text-botanical-forest"
                    title="Clear / Retry"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {recordingError && (
              <div className="p-2.5 rounded bg-amber-50 border border-amber-200 text-xs text-amber-900">
                {recordingError}
              </div>
            )}

            {/* Editable Transcript Preview */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono text-botanical-charcoal-muted uppercase">
                <span>Transcript Preview & Editable Query</span>
                <span>{language === "ta" ? "Tamil / Bilingual Input" : "English Input"}</span>
              </div>
              <textarea
                rows={3}
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="Record with ElevenLabs Scribe or type a question (e.g. 'Explain the medicinal research surrounding turmeric.' or 'மஞ்சள்')..."
                className="w-full bg-botanical-parchment border border-botanical-parchment-border rounded-lg p-3 text-xs outline-none focus:border-botanical-amber"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {SAMPLE_QUERIES.map((sq) => (
                    <button
                      key={sq.label}
                      type="button"
                      onClick={() => {
                        setTranscript(sq.query);
                        setLanguage(sq.lang as any);
                        submitQuery(sq.query);
                      }}
                      className="text-[10px] font-mono px-2 py-1 rounded bg-botanical-parchment border border-botanical-parchment-border text-botanical-forest hover:border-botanical-amber"
                    >
                      {sq.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => submitQuery()}
                  disabled={isQuerying || !transcript.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-botanical-amber text-botanical-forest-deep text-xs font-semibold hover:bg-botanical-amber-glow disabled:opacity-50"
                >
                  {isQuerying ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  <span>Ask AYURGRAPH-X</span>
                </button>
              </div>
            </div>
          </div>

          {/* Grounded Scientific Response Panel */}
          {response && (
            <div className="p-6 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-botanical-parchment-border">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-botanical-amber" />
                  <span className="font-serif font-bold text-base text-botanical-forest">
                    Grounded Scientific Response
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-botanical-forest text-botanical-parchment">
                    {response.intent}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={saveVoiceNoteToWorkspace}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-botanical-parchment border border-botanical-parchment-border text-xs font-medium text-botanical-forest hover:border-botanical-amber"
                  >
                    <Bookmark className="w-3.5 h-3.5 text-botanical-amber" />
                    <span>Save Note</span>
                  </button>
                  {response.navigation_url && !pendingNavUrl && (
                    <button
                      type="button"
                      onClick={() => router.push(response.navigation_url)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-botanical-forest text-botanical-parchment text-xs font-medium"
                    >
                      <NavIcon className="w-3.5 h-3.5 text-botanical-amber" />
                      <span>Execute Navigation</span>
                    </button>
                  )}
                </div>
              </div>

              {pendingNavUrl && (
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-300 text-xs flex items-center justify-between gap-3">
                  <span>
                    <strong>Confirmation Required:</strong> Proceed to {pendingNavUrl} for dossier generation?
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => router.push(pendingNavUrl)}
                      className="px-3 py-1 rounded bg-botanical-forest text-botanical-parchment font-semibold"
                    >
                      Confirm & Open
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingNavUrl(null)}
                      className="px-2.5 py-1 rounded border border-amber-300 text-amber-900"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <p className="text-sm text-botanical-charcoal leading-relaxed">{response.answer}</p>

              {/* ElevenLabs TTS Playback Bar */}
              <div className="p-3 rounded-lg bg-botanical-parchment border border-botanical-parchment-border flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {ttsState === "playing" ? (
                    <button
                      type="button"
                      onClick={pauseTTS}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-botanical-amber text-botanical-forest-deep text-xs font-semibold"
                    >
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pause</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => speakResponse(response.spoken_summary || response.answer)}
                      disabled={ttsLoading}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-botanical-forest text-botanical-parchment text-xs font-medium"
                    >
                      {ttsLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Volume2 className="w-3.5 h-3.5 text-botanical-amber" />}
                      <span>{ttsState === "paused" ? "Resume TTS" : "Speak with ElevenLabs"}</span>
                    </button>
                  )}
                  {ttsState !== "idle" && (
                    <button
                      type="button"
                      onClick={stopTTS}
                      className="px-2.5 py-1.5 rounded border border-botanical-parchment-border text-xs"
                    >
                      Stop
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3 text-[11px] font-mono text-botanical-charcoal-muted">
                  <label className="flex items-center gap-1">
                    Speed
                    <select
                      value={ttsSpeed}
                      onChange={(e) => {
                        const s = parseFloat(e.target.value);
                        setTtsSpeed(s);
                        if (audioRef.current) audioRef.current.playbackRate = s;
                      }}
                      className="bg-botanical-parchment-card border border-botanical-parchment-border rounded px-1 py-0.5"
                    >
                      <option value={0.85}>0.85x</option>
                      <option value={1.0}>1.0x</option>
                      <option value={1.15}>1.15x</option>
                    </select>
                  </label>
                  <label className="flex items-center gap-1">
                    Vol
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.1}
                      value={ttsVolume}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        setTtsVolume(v);
                        if (audioRef.current) audioRef.current.volume = v;
                      }}
                      className="w-16"
                    />
                  </label>
                </div>
              </div>

              {ttsNotice && (
                <div className="p-2.5 rounded bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
                  {ttsNotice}
                </div>
              )}

              {savedNoteMsg && (
                <div className="p-2 rounded bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{savedNoteMsg}</span>
                </div>
              )}

              {/* Underlying Records & Links */}
              {response.records?.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono uppercase text-botanical-charcoal-muted">
                    Linked Verified Records
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {response.records.map((rec: any, idx: number) => (
                      <Link
                        key={idx}
                        href={rec.url}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-botanical-parchment border border-botanical-parchment-border hover:border-botanical-amber text-xs font-medium text-botanical-forest"
                      >
                        <span>{rec.title}</span>
                        <ExternalLink className="w-3 h-3 text-botanical-amber" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-3 rounded-lg bg-botanical-forest text-botanical-parchment text-[11px] flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-botanical-amber shrink-0 mt-0.5" />
                <span>{response.safety_disclaimer}</span>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Transcript & Query History (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-5 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-botanical-parchment-border">
              <div className="flex items-center gap-1.5 font-serif font-bold text-botanical-forest">
                <History className="w-4 h-4 text-botanical-amber" />
                <span>Transcript & Query History</span>
              </div>
              <span className="text-[10px] font-mono text-botanical-charcoal-muted">{history.length} saved</span>
            </div>

            {history.length === 0 ? (
              <p className="text-xs text-botanical-charcoal-muted py-4 text-center">
                No voice queries logged yet in this SQLite workspace.
              </p>
            ) : (
              <div className="space-y-2 max-h-[460px] overflow-y-auto">
                {history.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTranscript(item.transcript);
                      submitQuery(item.transcript);
                    }}
                    className="w-full text-left p-3 rounded-lg bg-botanical-parchment border border-botanical-parchment-border hover:border-botanical-amber text-xs space-y-1"
                  >
                    <div className="flex justify-between text-[10px] font-mono text-botanical-amber-deep">
                      <span>{item.intent}</span>
                      <span>{item.language?.toUpperCase()}</span>
                    </div>
                    <div className="font-semibold text-botanical-forest line-clamp-2">{item.transcript}</div>
                    <div className="text-[11px] text-botanical-charcoal-muted line-clamp-2">{item.response_text}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
