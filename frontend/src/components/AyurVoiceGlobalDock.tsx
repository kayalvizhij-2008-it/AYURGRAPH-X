"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Mic,
  Square,
  Volume2,
  Pause,
  Send,
  X,
  Subtitles,
  Compass,
  Gauge,
  Loader2,
  ExternalLink,
  RotateCcw,
} from "lucide-react";
import { API_BASE } from "@/lib/api";
import { useResearchContext } from "@/context/ResearchContext";

export default function AyurVoiceGlobalDock() {
  const router = useRouter();
  const {
    activePlantName,
    language,
    setLanguage,
    voiceNavEnabled,
    setVoiceNavEnabled,
    captionsEnabled,
    setCaptionsEnabled,
    speechSpeed,
    setSpeechSpeed,
    pageSummary,
  } = useResearchContext();

  const [isOpen, setIsOpen] = useState(false);
  const [queryText, setQueryText] = useState("");
  const [loading, setLoading] = useState(false);
  const [reply, setReply] = useState<any>(null);

  // Scribe STT mic state
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  // TTS state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [ttsState, setTtsState] = useState<"idle" | "playing" | "paused">("idle");
  const [ttsLoading, setTtsLoading] = useState(false);

  // Keyboard shortcut Alt+V
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === "v") {
        e.preventDefault();
        setIsOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setTtsState("idle");
  };

  const speakText = async (text: string) => {
    if (!text.trim()) return;
    setVoiceError(null);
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
        body: JSON.stringify({ text, speed: speechSpeed }),
      });
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        if (audioRef.current) audioRef.current.pause();
        const audio = new Audio(url);
        audio.playbackRate = speechSpeed;
        audio.onended = () => {
          setTtsState("idle");
          URL.revokeObjectURL(url);
        };
        audioRef.current = audio;
        await audio.play();
        setTtsState("playing");
      } else {
        const err = await res.json().catch(() => ({}));
        setVoiceError(err.detail || "ElevenLabs TTS not configured on backend.");
      }
    } catch {
      setVoiceError("Unable to reach backend TTS endpoint.");
    } finally {
      setTtsLoading(false);
    }
  };

  const startMic = async () => {
    setVoiceError(null);
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setVoiceError("Microphone capture unavailable in this browser.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setIsTranscribing(true);
        try {
          const fd = new FormData();
          fd.append("file", blob, "dock.webm");
          fd.append("language_code", language);
          const r = await fetch(`${API_BASE}/voice/transcribe`, { method: "POST", body: fd });
          const d = await r.json();
          if (d.error || !d.configured) {
            setVoiceError(d.error || "ElevenLabs Scribe not configured on backend.");
          } else if (d.transcript) {
            setQueryText(d.transcript);
          }
        } catch {
          setVoiceError("Scribe transcription failed.");
        } finally {
          setIsTranscribing(false);
        }
      };
      recorderRef.current = rec;
      rec.start();
      setIsRecording(true);
    } catch (err: any) {
      setVoiceError(err?.message || "Microphone access denied.");
    }
  };

  const stopMic = () => {
    if (recorderRef.current && isRecording) {
      recorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const askCopilot = async (override?: string) => {
    const q = (override ?? queryText).trim();
    if (!q) return;
    setLoading(true);
    setVoiceError(null);
    try {
      const res = await fetch(`${API_BASE}/voice/query`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q, language, mode: "research" }),
      });
      if (res.ok) {
        const data = await res.json();
        setReply(data);
        if (voiceNavEnabled && data.intent === "NAVIGATE" && data.navigation_url) {
          router.push(data.navigation_url);
        }
      }
    } catch {
      setVoiceError("AYURVOICE query failed; check backend connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {!isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open AYURVOICE Assistant and Accessibility Controls (Alt+V)"
          className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-botanical-forest-deep text-botanical-parchment border border-botanical-amber/60 shadow-2xl hover:bg-botanical-forest transition-all text-xs font-medium"
        >
          <Mic className="w-4 h-4 text-botanical-amber" />
          <span>AYURVOICE & Accessibility</span>
        </button>
      ) : (
        <div className="w-80 sm:w-96 rounded-2xl bg-botanical-parchment border border-botanical-forest-mid shadow-2xl overflow-hidden text-xs">
          {/* Header */}
          <div className="bg-botanical-forest-deep text-botanical-parchment px-4 py-3 flex items-center justify-between">
            <div>
              <div className="font-serif font-bold text-sm flex items-center gap-1.5">
                <Mic className="w-4 h-4 text-botanical-amber" />
                <span>AYURVOICE Dock</span>
              </div>
              <div className="text-[10px] font-mono text-botanical-sage-light">
                Active Context: {activePlantName} • Alt+V
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1 text-botanical-sage-light hover:text-botanical-parchment"
              aria-label="Close AYURVOICE dock"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-3 max-h-[75vh] overflow-y-auto">
            {/* Dedicated Individual Accessibility Controls */}
            <div className="grid grid-cols-2 gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={() => setVoiceNavEnabled(!voiceNavEnabled)}
                className={`flex items-center justify-between px-2.5 py-1.5 rounded border ${
                  voiceNavEnabled
                    ? "bg-botanical-forest text-botanical-parchment border-botanical-forest"
                    : "bg-botanical-parchment-card border-botanical-parchment-border text-botanical-charcoal"
                }`}
              >
                <span className="flex items-center gap-1">
                  <Compass className="w-3 h-3 text-botanical-amber" />
                  Voice Nav
                </span>
                <span className="font-mono text-[9px]">{voiceNavEnabled ? "ON" : "OFF"}</span>
              </button>

              <button
                type="button"
                onClick={() => setCaptionsEnabled(!captionsEnabled)}
                className={`flex items-center justify-between px-2.5 py-1.5 rounded border ${
                  captionsEnabled
                    ? "bg-botanical-forest text-botanical-parchment border-botanical-forest"
                    : "bg-botanical-parchment-card border-botanical-parchment-border text-botanical-charcoal"
                }`}
              >
                <span className="flex items-center gap-1">
                  <Subtitles className="w-3 h-3 text-botanical-amber" />
                  Captions
                </span>
                <span className="font-mono text-[9px]">{captionsEnabled ? "ON" : "OFF"}</span>
              </button>

              <select
                aria-label="Voice Language"
                value={language}
                onChange={(e) => setLanguage(e.target.value as any)}
                className="px-2 py-1.5 rounded bg-botanical-parchment-card border border-botanical-parchment-border text-botanical-forest font-medium"
              >
                <option value="en">Language: English</option>
                <option value="ta">Language: Tamil (தமிழ்)</option>
                <option value="auto">Auto-Detect</option>
              </select>

              <label className="flex items-center justify-between px-2 py-1.5 rounded bg-botanical-parchment-card border border-botanical-parchment-border text-botanical-forest">
                <span className="flex items-center gap-1">
                  <Gauge className="w-3 h-3 text-botanical-amber" />
                  Speed
                </span>
                <select
                  aria-label="Speech Speed"
                  value={speechSpeed}
                  onChange={(e) => {
                    const s = parseFloat(e.target.value);
                    setSpeechSpeed(s);
                    if (audioRef.current) audioRef.current.playbackRate = s;
                  }}
                  className="bg-transparent font-mono text-[10px]"
                >
                  <option value={0.85}>0.85x</option>
                  <option value={1.0}>1.0x</option>
                  <option value={1.15}>1.15x</option>
                </select>
              </label>
            </div>

            {/* Read Current Page Aloud Controls */}
            <div className="p-2.5 rounded-lg bg-botanical-parchment-card border border-botanical-parchment-border flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-botanical-forest">Spoken Page Summary</span>
              <div className="flex items-center gap-1">
                {ttsState === "playing" ? (
                  <button
                    type="button"
                    onClick={() => {
                      audioRef.current?.pause();
                      setTtsState("paused");
                    }}
                    className="px-2 py-1 rounded bg-botanical-amber text-botanical-forest-deep font-semibold flex items-center gap-1"
                  >
                    <Pause className="w-3 h-3" /> Pause
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => speakText(reply?.spoken_summary || pageSummary)}
                    disabled={ttsLoading}
                    className="px-2 py-1 rounded bg-botanical-forest text-botanical-parchment font-medium flex items-center gap-1"
                  >
                    {ttsLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Volume2 className="w-3 h-3 text-botanical-amber" />}
                    <span>{ttsState === "paused" ? "Resume" : "Listen"}</span>
                  </button>
                )}
                {ttsState !== "idle" && (
                  <button
                    type="button"
                    onClick={stopAudio}
                    className="p-1 rounded border border-botanical-parchment-border"
                    title="Stop speech"
                  >
                    <Square className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            {/* Speech-to-Text + Query Input */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5">
                {!isRecording ? (
                  <button
                    type="button"
                    onClick={startMic}
                    disabled={isTranscribing}
                    className="px-2.5 py-2 rounded bg-botanical-forest text-botanical-parchment flex items-center gap-1 shrink-0"
                    title="Speak with ElevenLabs Scribe"
                  >
                    <Mic className="w-3.5 h-3.5 text-botanical-amber" />
                    <span>{isTranscribing ? "..." : "Speak"}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopMic}
                    className="px-2.5 py-2 rounded bg-rose-700 text-white flex items-center gap-1 shrink-0 animate-pulse"
                  >
                    <Square className="w-3 h-3" />
                    <span>Stop</span>
                  </button>
                )}
                <input
                  type="text"
                  value={queryText}
                  onChange={(e) => setQueryText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && askCopilot()}
                  placeholder={language === "ta" ? "தமிழில் கேளுங்கள் (எ.கா. மஞ்சள்)..." : "Ask about current plant or navigate..."}
                  className="flex-1 bg-botanical-parchment-card border border-botanical-parchment-border rounded px-2.5 py-1.5 outline-none focus:border-botanical-amber"
                />
                <button
                  type="button"
                  onClick={() => askCopilot()}
                  disabled={loading || !queryText.trim()}
                  className="p-2 rounded bg-botanical-amber text-botanical-forest-deep disabled:opacity-50"
                  aria-label="Submit voice query"
                >
                  {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                </button>
              </div>

              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => {
                    const q = language === "ta" ? activePlantName : `Explain ${activePlantName}`;
                    setQueryText(q);
                    askCopilot(q);
                  }}
                  className="text-[10px] font-mono px-2 py-0.5 rounded bg-botanical-parchment-surface border border-botanical-parchment-border text-botanical-forest"
                >
                  Explain {activePlantName}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQueryText("");
                    setReply(null);
                    setVoiceError(null);
                  }}
                  className="text-[10px] font-mono px-2 py-0.5 rounded bg-botanical-parchment-surface border border-botanical-parchment-border text-botanical-charcoal-muted flex items-center gap-1"
                >
                  <RotateCcw className="w-2.5 h-2.5" /> Clear
                </button>
              </div>
            </div>

            {voiceError && (
              <div className="p-2 rounded bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
                {voiceError}
              </div>
            )}

            {/* Captions / Transcript Panel */}
            {captionsEnabled && reply && (
              <div className="p-3 rounded-lg bg-botanical-parchment-card border border-botanical-parchment-border space-y-2">
                <div className="text-[10px] font-mono uppercase text-botanical-amber-deep">
                  Transcript ({reply.language?.toUpperCase()}) • {reply.intent}
                </div>
                <p className="text-botanical-charcoal leading-relaxed">{reply.answer}</p>
                {reply.records?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {reply.records.slice(0, 3).map((rec: any, i: number) => (
                      <Link
                        key={i}
                        href={rec.url}
                        className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-botanical-parchment border border-botanical-parchment-border text-botanical-forest hover:border-botanical-amber"
                      >
                        <span>{rec.title}</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="text-right">
              <Link href="/ayurvoice" onClick={() => setIsOpen(false)} className="text-[11px] font-medium text-botanical-forest hover:underline">
                Open Full AYURVOICE Studio →
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
