"use client";

import React, { useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

interface MagneticActionProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

/**
 * Restrained magnetic micro-interaction wrapper for primary CTAs.
 * Respects prefers-reduced-motion and limits displacement to a calm few pixels.
 */
export default function MagneticAction({
  children,
  className = "",
  strength = 0.22,
}: MagneticActionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    setOffset({
      x: Math.max(-6, Math.min(6, dx)),
      y: Math.max(-5, Math.min(5, dy)),
    });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`inline-block transition-transform duration-200 ease-out ${className}`}
      style={{
        transform: `translate3d(${offset.x.toFixed(2)}px, ${offset.y.toFixed(2)}px, 0)`,
      }}
    >
      {children}
    </div>
  );
}
