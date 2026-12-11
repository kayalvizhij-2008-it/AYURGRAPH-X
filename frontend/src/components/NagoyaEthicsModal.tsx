"use client";

import React from "react";
import { ShieldCheck, X } from "lucide-react";

interface NagoyaEthicsModalProps {
  open: boolean;
  onClose: () => void;
}

export default function NagoyaEthicsModal({ open, onClose }: NagoyaEthicsModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="nagoya-ethics-title"
    >
      <div className="bg-botanical-parchment max-w-xl w-full rounded-xl border border-botanical-parchment-border shadow-2xl p-6 relative text-botanical-charcoal">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-botanical-charcoal-muted hover:text-botanical-charcoal p-1 rounded"
          aria-label="Close ethics modal"
        >
          <X className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-botanical-amber/10 border border-botanical-amber/30 flex items-center justify-center text-botanical-amber shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 id="nagoya-ethics-title" className="font-serif text-xl font-bold text-botanical-forest">
              BioCultural Ethics & Traditional Knowledge Governance
            </h3>
            <p className="text-xs text-botanical-charcoal-muted">
              Compliance with the Nagoya Protocol on Access and Benefit Sharing
            </p>
          </div>
        </div>

        <div className="space-y-3 text-xs text-botanical-charcoal leading-relaxed">
          <div className="p-3 bg-botanical-parchment-surface rounded-md border border-botanical-parchment-border">
            <span className="font-semibold text-botanical-forest block mb-1">
              1. Community Attribution & Heritage Protection
            </span>
            Traditional medicinal knowledge is preserved from classical pharmacopeias (Ayurveda, Siddha, Unani, Folk systems) and indigenous wisdom. AYURGRAPH-X functions solely as a research hypothesis engine and strictly disclaims exclusive ownership or patents over traditional practices.
          </div>

          <div className="p-3 bg-botanical-parchment-surface rounded-md border border-botanical-parchment-border">
            <span className="font-semibold text-botanical-forest block mb-1">
              2. Vulnerable Species Coordinate Masking
            </span>
            In accordance with IUCN and CITES safeguards, exact geospatial coordinates for endangered or vulnerable taxa are blurred to regional administrative levels to prevent facilitating illicit wild-harvest bio-prospecting.
          </div>

          <div className="p-3 bg-botanical-parchment-surface rounded-md border border-botanical-parchment-border">
            <span className="font-semibold text-botanical-forest block mb-1">
              3. Non-Clinical Preclinical Research Boundary
            </span>
            AYURGRAPH-X is a scientific research and hypothesis-generation platform. Computational associations do not establish clinical efficacy, medical safety or treatment recommendations.
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-botanical-forest text-botanical-parchment rounded text-xs font-medium hover:bg-botanical-forest-mid transition-colors"
          >
            I Understand & Acknowledge
          </button>
        </div>
      </div>
    </div>
  );
}
