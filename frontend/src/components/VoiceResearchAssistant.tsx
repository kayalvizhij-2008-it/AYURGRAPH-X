"use client";

import React, { useEffect, useState } from "react";
import { Mic, MicOff, Volume2, VolumeX, AlertCircle, CheckCircle2 } from "lucide-react";
import { API_BASE, apiFetch } from "@/lib/api";

interface VoiceStatusResponse {
  provider: string;
  configured: boolean;
  status: string;
  voice_id: string;
  model_id: string;
  message: string;
}

interface VoiceResearchAssistantProps {
  latestAnswerText?: string;
  onVoiceTranscript: (transcript: string) => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  results: {
    0: SpeechRecognitionResultLike;
  };
}
interface SpeechRecognitionErrorEventLike {
  error?: string;
}
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((e: SpeechRecognitionErrorEventLike) => void) | null;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  start: () => void;
  stop: () => void;
}

export default function VoiceResearchAssistant({
  latestAnswerText,
  onVoiceTranscript,
}: VoiceResearchAssistantProps) {
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatusResponse | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcriptPreview, setTranscriptPreview] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [recognitionInstance, setRecognitionInstance] = useState<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    apiFetch(`${API_BASE}/voice/status`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: VoiceStatusResponse | null) => {
        if (data) setVoiceStatus(data);
      })
      .catch(() => {
        setVoiceStatus({
          provider: "ElevenLabs",
          configured: false,
          status: "UNREACHABLE",
          voice_id: "",
          model_id: "",
          message: "Backend voice endpoint unavailable; text queries operate normally.",
        });
      });
  }, []);

  const startListening = () => {
    setErrorMsg(null);
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setErrorMsg(
        "Microphone speech recognition is not supported in this browser. Use the text input below."
      );
      return;
    }

    if (isListening && recognitionInstance) {
      recognitionInstance.stop();
      setIsListening(false);
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = "en-US";
      rec.interimResults = false;
      rec.maxAlternatives = 1;

      rec.onstart = () => setIsListening(true);
      rec.onend = () => setIsListening(false);
      rec.onerror = (evt) => {
        setIsListening(false);
        if (evt.error === "not-allowed") {
          setErrorMsg("Microphone permission denied. Allow microphone access or type your question.");
        } else {
          setErrorMsg(`Speech recognition notice (${evt.error || "unavailable"}). Use text input.`);
        }
      };
      rec.onresult = (evt) => {
        const text = evt.results?.[0]?.[0]?.transcript || "";
        if (text.trim()) {
          setTranscriptPreview(text.trim());
          onVoiceTranscript(text.trim());
        }
      };

      setRecognitionInstance(rec);
      rec.start();
    } catch {
      setIsListening(false);
      setErrorMsg("Unable to start microphone capture. Use the text alternative below.");
    }
  };

  const handleReadAloudElevenLabs = async () => {
    if (!latestAnswerText) return;
    setErrorMsg(null);

    if (!voiceStatus?.configured) {
      setErrorMsg(
        "ElevenLabs synthesis is disabled because ELEVENLABS_API_KEY is not configured on the server."
      );
      return;
    }

    setIsSpeaking(true);
    try {
      const resp = await apiFetch(`${API_BASE}/voice/speak`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: latestAnswerText.slice(0, 1400) }),
      });

      if (!resp.ok) {
        const errData = await resp.json().catch(() => ({}));
        throw new Error(errData.detail || `ElevenLabs returned HTTP ${resp.status}`);
      }

      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.onended = () => {
        setIsSpeaking(false);
        URL.revokeObjectURL(url);
      };
      audio.onerror = () => {
        setIsSpeaking(false);
        URL.revokeObjectURL(url);
      };
      await audio.play();
    } catch (err) {
      setIsSpeaking(false);
      setErrorMsg(err instanceof Error ? err.message : "Failed to play ElevenLabs speech.");
    }
  };

  const handleBrowserSpeechFallback = () => {
    if (!latestAnswerText || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(latestAnswerText);
    utterance.rate = 0.96;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="p-4 rounded-xl bg-[#091A13] text-[#F7F5EE] border border-[#8BA794]/25 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className={`w-2.5 h-2.5 rounded-full ${
              voiceStatus?.configured ? "bg-emerald-400" : "bg-[#C8833E]"
            }`}
          />
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#C8833E]">
              ElevenLabs Voice Research Assistant
            </div>
            <div className="text-xs text-[#A7B5AA]">
              {voiceStatus?.configured ? (
                <span className="inline-flex items-center gap-1 text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>ElevenLabs API Configured ({voiceStatus.model_id})</span>
                </span>
              ) : (
                <span>
                  ElevenLabs Disabled (ELEVENLABS_API_KEY not configured) — Microphone STT &amp; Text Mode Active
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={startListening}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              isListening
                ? "bg-rose-600 text-white"
                : "bg-[#C8833E] hover:bg-[#D9924C] text-[#091A13]"
            }`}
          >
            {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            <span>{isListening ? "Stop Listening" : "Ask by Voice"}</span>
          </button>

          <button
            type="button"
            onClick={handleReadAloudElevenLabs}
            disabled={!latestAnswerText || !voiceStatus?.configured || isSpeaking}
            title={
              voiceStatus?.configured
                ? "Synthesize answer with ElevenLabs"
                : "Disabled: ELEVENLABS_API_KEY not configured"
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0E281D] border border-[#8BA794]/25 text-xs text-[#F7F5EE] hover:border-[#C8833E] disabled:opacity-45 disabled:cursor-not-allowed"
          >
            {isSpeaking ? <VolumeX className="w-3.5 h-3.5 text-[#C8833E]" /> : <Volume2 className="w-3.5 h-3.5 text-[#C8833E]" />}
            <span>ElevenLabs Read-Aloud</span>
          </button>

          {!voiceStatus?.configured && latestAnswerText && (
            <button
              type="button"
              onClick={handleBrowserSpeechFallback}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0E281D] border border-[#8BA794]/25 text-[11px] font-mono text-[#8BA794] hover:text-[#F7F5EE]"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Browser Speech Fallback</span>
            </button>
          )}
        </div>
      </div>

      {transcriptPreview && (
        <div className="px-3 py-2 rounded-lg bg-[#0E281D] border border-[#8BA794]/20 font-mono text-[11px] text-[#8BA794]">
          Transcribed Query: &ldquo;{transcriptPreview}&rdquo;
        </div>
      )}

      {errorMsg && (
        <div className="px-3 py-2 rounded-lg bg-[#C8833E]/15 border border-[#C8833E]/40 text-xs text-[#F7F5EE] flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-[#C8833E] shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}
