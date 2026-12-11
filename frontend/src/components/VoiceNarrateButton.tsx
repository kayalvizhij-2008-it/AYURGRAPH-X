"use client";

import React, { useRef, useState } from "react";
import { Volume2, Pause, Play, Square, RotateCcw, Loader2 } from "lucide-react";
import { API_BASE } from "@/lib/api";

interface VoiceNarrateButtonProps {
  text: string;
  label?: string;
  className?: string;
}

export default function VoiceNarrateButton({
  text,
  label = "Narrate Summary",
  className = "",
}: VoiceNarrateButtonProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<"idle" | "playing" | "paused">("idle");
  const [speed, setSpeed] = useState(1.0);
  const [notice, setNotice] = useState<string | null>(null);

  const stopPlayback = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setStatus("idle");
  };

  const handlePlay = async () => {
    if (!text.trim()) return;
    setNotice(null);

    if (status === "paused" && audioRef.current) {
      audioRef.current.play();
      setStatus("playing");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/voice/tts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, speed }),
      });

      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        if (audioRef.current) {
          audioRef.current.pause();
        }
        const audio = new Audio(url);
        audio.playbackRate = speed;
        audio.onended = () => {
          setStatus("idle");
          URL.revokeObjectURL(url);
        };
        audioRef.current = audio;
        await audio.play();
        setStatus("playing");
      } else {
        const errPayload = await res.json().catch(() => ({}));
        setNotice(
          errPayload.detail ||
            "ElevenLabs TTS is not configured on the backend. Configure ELEVENLABS_API_KEY for studio voice narration."
        );
      }
    } catch {
      setNotice("Backend voice endpoint unreachable.");
    } finally {
      setLoading(false);
    }
  };

  const handlePause = () => {
    if (audioRef.current && status === "playing") {
      audioRef.current.pause();
      setStatus("paused");
    }
  };

  return (
    <div className={`inline-flex flex-col gap-1 ${className}`}>
      <div className="inline-flex items-center gap-1.5 flex-wrap">
        {status === "playing" ? (
          <button
            type="button"
            onClick={handlePause}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-botanical-amber text-botanical-forest-deep text-xs font-semibold"
          >
            <Pause className="w-3.5 h-3.5" />
            <span>Pause</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handlePlay}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-botanical-forest text-botanical-parchment hover:bg-botanical-forest-mid text-xs font-medium border border-botanical-forest-light"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : status === "paused" ? <Play className="w-3.5 h-3.5 text-botanical-amber" /> : <Volume2 className="w-3.5 h-3.5 text-botanical-amber" />}
            <span>{status === "paused" ? "Resume" : label}</span>
          </button>
        )}

        {status !== "idle" && (
          <>
            <button
              type="button"
              onClick={stopPlayback}
              className="p-1.5 rounded bg-botanical-parchment border border-botanical-parchment-border text-botanical-charcoal hover:text-rose-700"
              title="Stop Audio"
            >
              <Square className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => {
                stopPlayback();
                setTimeout(handlePlay, 50);
              }}
              className="p-1.5 rounded bg-botanical-parchment border border-botanical-parchment-border text-botanical-charcoal"
              title="Replay"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </>
        )}

        <select
          value={speed}
          onChange={(e) => {
            const s = parseFloat(e.target.value);
            setSpeed(s);
            if (audioRef.current) audioRef.current.playbackRate = s;
          }}
          aria-label="Playback speed"
          className="text-[10px] font-mono bg-botanical-parchment border border-botanical-parchment-border rounded px-1.5 py-1 text-botanical-forest"
        >
          <option value={0.85}>0.85x</option>
          <option value={1.0}>1.0x</option>
          <option value={1.15}>1.15x</option>
        </select>
      </div>
      {notice && (
        <span className="text-[10px] text-amber-800 bg-amber-50 border border-amber-200 rounded px-2 py-1">
          {notice}
        </span>
      )}
    </div>
  );
}
