"use client";

import React from "react";

interface AyurGraphLogoProps {
  size?: number;
  className?: string;
}

/**
 * Minimal botanical-molecular monogram combining a hexagonal aromatic ring
 * with a single-vein medicinal leaf and central molecular bond.
 */
export default function AyurGraphLogo({ size = 32, className = "" }: AyurGraphLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer Molecular Hexagon */}
      <polygon
        points="20,3 35,11.5 35,28.5 20,37 5,28.5 5,11.5"
        stroke="#8BA794"
        strokeWidth="1.35"
        strokeOpacity="0.65"
        fill="#0E281D"
        fillOpacity="0.7"
      />
      {/* Botanical Leaf Silhouette */}
      <path
        d="M20 9.5C25.5 13 28.2 18.6 26.8 24.4C25.6 28.4 22.8 30.2 20 31.2C17.2 30.2 14.4 28.4 13.2 24.4C11.8 18.6 14.5 13 20 9.5Z"
        stroke="#C8833E"
        strokeWidth="1.45"
        fill="#153A2A"
        fillOpacity="0.8"
      />
      {/* Central Midrib & Lateral Veins */}
      <path
        d="M20 11.5V29.5M20 18.5L24.2 15.8M20 22.8L15.8 20M20 26L23.5 23.6"
        stroke="#F7F5EE"
        strokeWidth="1.15"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />
      {/* Molecular Vertex Nodes */}
      <circle cx="20" cy="3" r="1.8" fill="#C8833E" />
      <circle cx="35" cy="11.5" r="1.4" fill="#8BA794" />
      <circle cx="5" cy="28.5" r="1.4" fill="#8BA794" />
      <circle cx="20" cy="20" r="1.7" fill="#C8833E" />
    </svg>
  );
}
