"use client";

import React, { createContext, useContext, useState } from "react";

interface ResearchContextValue {
  activePlantId: string;
  setActivePlantId: (id: string) => void;
  activePlantName: string;
  setActivePlantName: (name: string) => void;
  language: "en" | "ta" | "auto";
  setLanguage: (lang: "en" | "ta" | "auto") => void;
  voiceNavEnabled: boolean;
  setVoiceNavEnabled: (v: boolean) => void;
  captionsEnabled: boolean;
  setCaptionsEnabled: (v: boolean) => void;
  speechSpeed: number;
  setSpeechSpeed: (s: number) => void;
  pageSummary: string;
  setPageSummary: (s: string) => void;
}

const ResearchContext = createContext<ResearchContextValue | undefined>(undefined);

export function ResearchProvider({ children }: { children: React.ReactNode }) {
  const [activePlantId, setActivePlantId] = useState<string>("PLANT_001");
  const [activePlantName, setActivePlantName] = useState<string>("Withania somnifera");
  const [language, setLanguage] = useState<"en" | "ta" | "auto">("en");
  const [voiceNavEnabled, setVoiceNavEnabled] = useState<boolean>(true);
  const [captionsEnabled, setCaptionsEnabled] = useState<boolean>(true);
  const [speechSpeed, setSpeechSpeed] = useState<number>(1.0);
  const [pageSummary, setPageSummary] = useState<string>(
    "AYURGRAPH-X BioCultural Intelligence Platform connecting traditional medicinal knowledge with molecular targets, pathways, and conservation."
  );

  return (
    <ResearchContext.Provider
      value={{
        activePlantId,
        setActivePlantId,
        activePlantName,
        setActivePlantName,
        language,
        setLanguage,
        voiceNavEnabled,
        setVoiceNavEnabled,
        captionsEnabled,
        setCaptionsEnabled,
        speechSpeed,
        setSpeechSpeed,
        pageSummary,
        setPageSummary,
      }}
    >
      {children}
    </ResearchContext.Provider>
  );
}

export function useResearchContext() {
  const ctx = useContext(ResearchContext);
  if (!ctx) {
    throw new Error("useResearchContext must be used inside ResearchProvider");
  }
  return ctx;
}
