"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export type ParticleMode = "botanical" | "molecular" | "network" | "discovery" | "environment";

interface ParticleEngineProps {
  mode?: ParticleMode;
  count?: number;
  intensity?: number;
  interactive?: boolean;
  className?: string;
}

export default function ParticleEngine({
  mode = "botanical",
  count = 96,
  intensity = 1,
  interactive = true,
  className = "",
}: ParticleEngineProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [fallbackActive, setFallbackActive] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFallbackActive(true);
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    const isMobile = window.innerWidth < 768;
    const effectiveCount = Math.max(24, Math.floor((isMobile ? count * 0.45 : count) * Math.min(1.5, Math.max(0.3, intensity))));

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 400;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);
    camera.position.z = 24;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: "low-power",
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
      container.appendChild(renderer.domElement);
    } catch {
      setFallbackActive(true);
      return;
    }

    const positions = new Float32Array(effectiveCount * 3);
    const velocities = new Float32Array(effectiveCount * 3);
    const phases = new Float32Array(effectiveCount);
    const sizes = new Float32Array(effectiveCount);
    const colors = new Float32Array(effectiveCount * 3);

    const paletteByMode: Record<ParticleMode, THREE.Color[]> = {
      botanical: [
        new THREE.Color("#C8833E"),
        new THREE.Color("#8BA794"),
        new THREE.Color("#5D7A68"),
        new THREE.Color("#F7F5EE"),
      ],
      molecular: [
        new THREE.Color("#C8833E"),
        new THREE.Color("#8BA794"),
        new THREE.Color("#F7F5EE"),
      ],
      network: [
        new THREE.Color("#8BA794"),
        new THREE.Color("#C8833E"),
        new THREE.Color("#5D7A68"),
      ],
      discovery: [
        new THREE.Color("#C8833E"),
        new THREE.Color("#E59E53"),
        new THREE.Color("#8BA794"),
      ],
      environment: [
        new THREE.Color("#5D7A68"),
        new THREE.Color("#8BA794"),
        new THREE.Color("#C8833E"),
      ],
    };

    const palette = paletteByMode[mode];

    for (let i = 0; i < effectiveCount; i++) {
      if (mode === "discovery") {
        positions[i * 3] = (Math.random() - 0.5) * 44;
        positions[i * 3 + 1] = Math.sin(positions[i * 3] * 0.18) * 3.5 + (Math.random() - 0.5) * 3.5;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
        velocities[i * 3] = 0.03 + Math.random() * 0.035;
        velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.008;
        velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.005;
      } else {
        positions[i * 3] = (Math.random() - 0.5) * 42;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 26;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 16;

        const driftSpeed = mode === "environment" ? 0.006 : 0.014;
        velocities[i * 3] = (Math.random() - 0.5) * driftSpeed;
        velocities[i * 3 + 1] =
          mode === "botanical" ? 0.008 + Math.random() * 0.016 : (Math.random() - 0.5) * driftSpeed;
        velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.008;
      }

      phases[i] = Math.random() * Math.PI * 2;
      sizes[i] = (mode === "environment" ? 0.7 : 0.9) + Math.random() * 1.4;

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

    const uniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 1.75) },
      uAlpha: { value: Math.min(0.9, 0.55 * intensity) },
    };

    const material = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
      vertexShader: `
        attribute float aSize;
        attribute float aPhase;
        uniform float uTime;
        uniform float uPixelRatio;
        varying vec3 vColor;
        varying float vPulse;

        void main() {
          vColor = color;
          vPulse = 0.65 + 0.35 * sin(uTime * 1.6 + aPhase);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * uPixelRatio * (110.0 / max(-mvPosition.z, 1.0));
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform float uAlpha;
        varying vec3 vColor;
        varying float vPulse;

        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          float strength = smoothstep(0.5, 0.0, dist);
          strength = pow(strength, 1.7);
          gl_FragColor = vec4(vColor, strength * vPulse * uAlpha);
        }
      `,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    // Optional connecting filaments for molecular & network modes
    let linesMesh: THREE.LineSegments | null = null;
    let linePositions: Float32Array | null = null;
    const maxConnections = 180;

    if (mode === "molecular" || mode === "network") {
      linePositions = new Float32Array(maxConnections * 6);
      const lineGeo = new THREE.BufferGeometry();
      lineGeo.setAttribute("position", new THREE.BufferAttribute(linePositions, 3));
      const lineMat = new THREE.LineBasicMaterial({
        color: mode === "molecular" ? 0xc8833e : 0x8ba794,
        transparent: true,
        opacity: 0.16 * intensity,
        depthWrite: false,
      });
      linesMesh = new THREE.LineSegments(lineGeo, lineMat);
      scene.add(linesMesh);
    }

    let mouseX = 0;
    let mouseY = 0;
    let mouseActive = false;

    const handleMouseMove = (e: MouseEvent) => {
      if (!interactive) return;
      const rect = container.getBoundingClientRect();
      mouseX = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      mouseY = -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);
      mouseActive = true;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    io.observe(container);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const elapsed = clock.getElapsedTime();
      uniforms.uTime.value = elapsed;

      const posAttr = geometry.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;

      const worldMouseX = mouseX * 18;
      const worldMouseY = mouseY * 11;

      for (let i = 0; i < effectiveCount; i++) {
        const ix = i * 3;
        arr[ix] += velocities[ix];
        arr[ix + 1] += velocities[ix + 1];
        arr[ix + 2] += velocities[ix + 2];

        if (mode === "discovery") {
          arr[ix + 1] = Math.sin(arr[ix] * 0.18 + elapsed * 0.6) * 3.2 + Math.cos(phases[i]) * 1.4;
          if (arr[ix] > 22) arr[ix] = -22;
        } else {
          if (arr[ix + 1] > 14) arr[ix + 1] = -14;
          if (arr[ix + 1] < -14) arr[ix + 1] = 14;
          if (arr[ix] > 22) arr[ix] = -22;
          if (arr[ix] < -22) arr[ix] = 22;
        }

        if (interactive && mouseActive) {
          const dx = arr[ix] - worldMouseX;
          const dy = arr[ix + 1] - worldMouseY;
          const distSq = dx * dx + dy * dy;
          if (distSq < 18 && distSq > 0.01) {
            const push = (1 - distSq / 18) * 0.04;
            arr[ix] += dx * push;
            arr[ix + 1] += dy * push;
          }
        }
      }
      posAttr.needsUpdate = true;

      if (linesMesh && linePositions) {
        let segIdx = 0;
        const maxDistSq = 28;
        const limit = Math.min(effectiveCount, 55);
        for (let i = 0; i < limit && segIdx < maxConnections; i++) {
          for (let j = i + 1; j < limit && segIdx < maxConnections; j++) {
            const dx = arr[i * 3] - arr[j * 3];
            const dy = arr[i * 3 + 1] - arr[j * 3 + 1];
            const dz = arr[i * 3 + 2] - arr[j * 3 + 2];
            const dSq = dx * dx + dy * dy + dz * dz;
            if (dSq < maxDistSq) {
              const offset = segIdx * 6;
              linePositions[offset] = arr[i * 3];
              linePositions[offset + 1] = arr[i * 3 + 1];
              linePositions[offset + 2] = arr[i * 3 + 2];
              linePositions[offset + 3] = arr[j * 3];
              linePositions[offset + 4] = arr[j * 3 + 1];
              linePositions[offset + 5] = arr[j * 3 + 2];
              segIdx++;
            }
          }
        }
        const lineGeo = linesMesh.geometry;
        lineGeo.setDrawRange(0, segIdx * 2);
        (lineGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      }

      if (mode === "molecular") {
        points.rotation.y = elapsed * 0.03;
      }
      camera.position.x += (mouseX * 1.2 - camera.position.x) * 0.03;
      camera.position.y += (mouseY * 0.9 - camera.position.y) * 0.03;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      io.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("mousemove", handleMouseMove);

      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      geometry.dispose();
      material.dispose();
      if (linesMesh) {
        linesMesh.geometry.dispose();
        (linesMesh.material as THREE.Material).dispose();
      }
    };
  }, [mode, count, intensity, interactive]);

  if (fallbackActive) {
    return (
      <div
        className={`pointer-events-none ${className}`}
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 30%, rgba(200,131,62,0.12) 1px, transparent 1px), radial-gradient(circle at 75% 65%, rgba(139,167,148,0.12) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
    );
  }

  return <div ref={containerRef} className={`pointer-events-none ${className}`} />;
}
