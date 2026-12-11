"use client";

import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export function isWebGLAvailable(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

interface BoundaryProps {
  children: React.ReactNode;
  fallbackTitle?: string;
  fallbackNode?: React.ReactNode;
}

interface BoundaryState {
  hasError: boolean;
  errorMsg: string;
}

export class Scene3DErrorBoundary extends React.Component<BoundaryProps, BoundaryState> {
  constructor(props: BoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMsg: "" };
  }

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { hasError: true, errorMsg: error?.message || "3D rendering unavailable" };
  }

  componentDidCatch(error: Error) {
    console.warn("3D Visualizer boundary caught error:", error);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallbackNode) return this.props.fallbackNode;
      return (
        <div className="w-full min-h-[260px] rounded-xl bg-botanical-forest-deep text-botanical-parchment border border-botanical-forest-mid p-6 flex flex-col items-center justify-center text-center gap-3">
          <AlertTriangle className="w-7 h-7 text-botanical-amber" />
          <div>
            <h4 className="font-serif text-sm font-bold">
              {this.props.fallbackTitle || "3D WebGL Renderer Unavailable"}
            </h4>
            <p className="text-xs text-botanical-sage-light/80 mt-1 max-w-md">
              {this.state.errorMsg}. Switch to 2D view or retry rendering.
            </p>
          </div>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, errorMsg: "" })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-botanical-amber text-botanical-forest-deep text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry 3D Renderer</span>
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
