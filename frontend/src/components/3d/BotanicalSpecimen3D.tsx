"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface BotanicalSpecimen3DProps {
  className?: string;
}

/**
 * Generates an organic botanical leaf texture with central midrib,
 * arcuate lateral venation, and faint bio-luminescent edge trace.
 */
function createLeafTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Rich botanical chlorophyll gradient
    const bgGrad = ctx.createLinearGradient(0, 512, 0, 0);
    bgGrad.addColorStop(0, "#103222");
    bgGrad.addColorStop(0.5, "#1D563B");
    bgGrad.addColorStop(1, "#357B56");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle cellular texture micro-noise
    for (let i = 0; i < 1800; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      ctx.fillStyle = i % 2 === 0 ? "rgba(139, 167, 148, 0.06)" : "rgba(9, 26, 19, 0.08)";
      ctx.fillRect(x, y, 2, 2);
    }

    // Central Midrib Vein
    const midribGrad = ctx.createLinearGradient(256, 512, 256, 12);
    midribGrad.addColorStop(0, "rgba(200, 131, 62, 0.78)");
    midribGrad.addColorStop(0.55, "rgba(227, 236, 230, 0.65)");
    midribGrad.addColorStop(1, "rgba(247, 245, 238, 0.45)");
    ctx.strokeStyle = midribGrad;
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(256, 508);
    ctx.quadraticCurveTo(254, 256, 256, 18);
    ctx.stroke();

    // Arcuate Secondary Lateral Veins & Tertiary Veinlets
    for (let i = 1; i <= 10; i++) {
      const t = i / 11;
      const startY = 485 - t * 430;
      const spanX = Math.sin(t * Math.PI) * 195 + 24;
      const endY = startY - 68 * (1 - t * 0.35);

      for (const dir of [-1, 1]) {
        ctx.strokeStyle = "rgba(227, 236, 230, 0.42)";
        ctx.lineWidth = Math.max(1.1, 2.6 - t * 1.4);
        ctx.beginPath();
        ctx.moveTo(256, startY);
        ctx.bezierCurveTo(
          256 + dir * spanX * 0.48,
          startY - 12,
          256 + dir * spanX * 0.85,
          startY - 36,
          256 + dir * spanX,
          endY
        );
        ctx.stroke();

        // Fine tertiary sub-vein
        ctx.strokeStyle = "rgba(200, 131, 62, 0.22)";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(256 + dir * spanX * 0.48, startY - 16);
        ctx.lineTo(256 + dir * spanX * 0.75, endY - 18);
        ctx.stroke();
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Builds a realistic sculpted botanical leaf mesh with natural midrib fold,
 * curved blade profile, and tapered acuminate tip.
 */
function createLeafGeometry(length = 2.0, maxWidth = 0.92): THREE.BufferGeometry {
  const segX = 14;
  const segY = 22;
  const geo = new THREE.PlaneGeometry(maxWidth, length, segX, segY);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i); // -maxWidth/2 .. +maxWidth/2
    const y = pos.getY(i); // -length/2 .. +length/2
    const v = Math.max(0, Math.min(1, (y + length / 2) / length)); // 0 (petiole base) .. 1 (tip)
    const u = Math.max(-1, Math.min(1, x / (maxWidth / 2))); // -1 .. 1

    // Ovate-lanceolate botanical outline envelope (Withania somnifera leaf shape)
    const envelope = Math.sin(Math.pow(v, 0.72) * Math.PI) * (1 - 0.12 * v);
    const shapedX = x * envelope;

    // Natural midrib V-trough + longitudinal leaf arch droop
    const midribFold = Math.abs(u) * 0.08 * envelope;
    const archDroop = -Math.pow(v, 1.8) * 0.38 + Math.sin(v * Math.PI) * 0.14;
    const edgeRipple = Math.sin(v * Math.PI * 5) * 0.015 * Math.abs(u) * envelope;

    pos.setX(i, shapedX);
    pos.setY(i, v * length); // Anchor pivot cleanly at petiole base y=0
    pos.setZ(i, midribFold + archDroop + edgeRipple);
  }

  geo.computeVertexNormals();
  return geo;
}

export default function BotanicalSpecimen3D({ className = "" }: BotanicalSpecimen3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglFallback, setWebglFallback] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setWebglFallback(true);
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 540;
    const height = container.clientHeight || 560;
    const isMobile = window.innerWidth < 768;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0.2, 0.4, 7.6);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      container.appendChild(renderer.domElement);
    } catch {
      setWebglFallback(true);
      return;
    }

    // Museum-grade botanical lighting
    const ambientLight = new THREE.AmbientLight(0xd9e8de, 0.65);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfbf9f4, 2.2);
    keyLight.position.set(4.5, 6, 5);
    scene.add(keyLight);

    const copperRimLight = new THREE.PointLight(0xc8833e, 5.5, 16);
    copperRimLight.position.set(-3.8, 2.2, 3.2);
    scene.add(copperRimLight);

    const emeraldBackLight = new THREE.PointLight(0x52b788, 4.0, 14);
    emeraldBackLight.position.set(3.2, -1.8, -3.5);
    scene.add(emeraldBackLight);

    const specimenRoot = new THREE.Group();
    specimenRoot.position.y = -0.35;
    scene.add(specimenRoot);

    const plantGroup = new THREE.Group();
    specimenRoot.add(plantGroup);

    // 1. Main Botanical Stem (curved organic axis)
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -2.35, 0),
      new THREE.Vector3(-0.08, -1.2, 0.12),
      new THREE.Vector3(0.1, 0.15, -0.05),
      new THREE.Vector3(-0.04, 1.35, 0.08),
      new THREE.Vector3(0.02, 2.05, 0),
    ]);
    const stemGeo = new THREE.TubeGeometry(stemCurve, 40, 0.052, 10, false);
    const stemMat = new THREE.MeshStandardMaterial({
      color: 0x265c42,
      roughness: 0.55,
      metalness: 0.12,
    });
    const stemMesh = new THREE.Mesh(stemGeo, stemMat);
    plantGroup.add(stemMesh);

    // 2. Procedurally Veined Phyllotaxis Leaves
    const leafTexture = createLeafTexture();
    const leafMat = new THREE.MeshPhysicalMaterial({
      map: leafTexture,
      roughness: 0.34,
      metalness: 0.06,
      clearcoat: 0.35,
      clearcoatRoughness: 0.28,
      emissive: new THREE.Color(0x0d2b1e),
      emissiveIntensity: 0.35,
      side: THREE.DoubleSide,
    });

    const veinEdgeMat = new THREE.LineBasicMaterial({
      color: 0xc8833e,
      transparent: true,
      opacity: 0.25,
    });

    const leafSpecs = [
      { y: -1.55, rotY: 0.4, tiltX: 1.05, scale: 1.08 },
      { y: -1.25, rotY: 2.7, tiltX: 1.0, scale: 1.02 },
      { y: -0.78, rotY: 4.9, tiltX: 0.96, scale: 1.18 },
      { y: -0.32, rotY: 1.25, tiltX: 0.92, scale: 1.12 },
      { y: 0.18, rotY: 3.65, tiltX: 0.88, scale: 1.05 },
      { y: 0.68, rotY: 5.75, tiltX: 0.82, scale: 0.92 },
      { y: 1.15, rotY: 2.05, tiltX: 0.72, scale: 0.78 },
      { y: 1.52, rotY: 4.3, tiltX: 0.6, scale: 0.62 },
    ];

    const leafMeshes: { pivot: THREE.Group; baseTilt: number; phase: number }[] = [];
    const sharedLeafGeo = createLeafGeometry(1.85, 0.88);

    leafSpecs.forEach((spec, idx) => {
      const t = (spec.y + 2.35) / 4.4;
      const stemPoint = stemCurve.getPoint(Math.min(1, Math.max(0, t)));

      const pivot = new THREE.Group();
      pivot.position.copy(stemPoint);
      pivot.rotation.y = spec.rotY;

      const bladeHolder = new THREE.Group();
      bladeHolder.rotation.x = spec.tiltX;
      bladeHolder.scale.setScalar(spec.scale);

      // Petiole stemlet
      const petioleGeo = new THREE.CylinderGeometry(0.015, 0.024, 0.28, 6);
      petioleGeo.translate(0, 0.14, 0);
      const petiole = new THREE.Mesh(petioleGeo, stemMat);
      bladeHolder.add(petiole);

      const leafMesh = new THREE.Mesh(sharedLeafGeo, leafMat);
      leafMesh.position.y = 0.24;
      bladeHolder.add(leafMesh);

      if (idx % 2 === 0) {
        const wire = new THREE.LineSegments(new THREE.WireframeGeometry(sharedLeafGeo), veinEdgeMat);
        wire.position.y = 0.242;
        bladeHolder.add(wire);
      }

      pivot.add(bladeHolder);
      plantGroup.add(pivot);
      leafMeshes.push({ pivot: bladeHolder, baseTilt: spec.tiltX, phase: idx * 0.85 });
    });

    // 3. Botanical Calyx Crown & Berry Core (Withania somnifera apex)
    const apexPoint = stemCurve.getPoint(1);
    const calyxGroup = new THREE.Group();
    calyxGroup.position.copy(apexPoint);
    plantGroup.add(calyxGroup);

    const berryGeo = new THREE.SphereGeometry(0.18, 20, 20);
    const berryMat = new THREE.MeshPhysicalMaterial({
      color: 0xc8833e,
      emissive: 0x7c3e0f,
      emissiveIntensity: 0.45,
      roughness: 0.22,
      metalness: 0.15,
      clearcoat: 0.7,
    });
    const berry = new THREE.Mesh(berryGeo, berryMat);
    berry.position.y = 0.14;
    calyxGroup.add(berry);

    const sepalGeo = createLeafGeometry(0.62, 0.36);
    const sepalMat = new THREE.MeshPhysicalMaterial({
      color: 0x8ba794,
      roughness: 0.35,
      metalness: 0.1,
      transparent: true,
      opacity: 0.48,
      emissive: 0x255d44,
      emissiveIntensity: 0.25,
      side: THREE.DoubleSide,
    });
    for (let s = 0; s < 5; s++) {
      const sepalPivot = new THREE.Group();
      sepalPivot.rotation.y = (s / 5) * Math.PI * 2;
      const sepal = new THREE.Mesh(sepalGeo, sepalMat);
      sepal.rotation.x = 0.42;
      sepalPivot.add(sepal);
      calyxGroup.add(sepalPivot);
    }

    // 4. Fine Molecular Orbit Rings & Rotating Tetracyclic Molecular Cluster
    const orbitGroup = new THREE.Group();
    specimenRoot.add(orbitGroup);

    const orbitRingGeo1 = new THREE.TorusGeometry(2.25, 0.011, 8, 96);
    const orbitRingMat1 = new THREE.MeshBasicMaterial({
      color: 0xc8833e,
      transparent: true,
      opacity: 0.42,
    });
    const orbitRing1 = new THREE.Mesh(orbitRingGeo1, orbitRingMat1);
    orbitRing1.rotation.set(Math.PI / 2.7, 0.25, 0);
    orbitGroup.add(orbitRing1);

    const orbitRingGeo2 = new THREE.TorusGeometry(1.75, 0.009, 8, 84);
    const orbitRingMat2 = new THREE.MeshBasicMaterial({
      color: 0x8ba794,
      transparent: true,
      opacity: 0.35,
    });
    const orbitRing2 = new THREE.Mesh(orbitRingGeo2, orbitRingMat2);
    orbitRing2.rotation.set(-Math.PI / 3.2, -0.4, 0.2);
    orbitGroup.add(orbitRing2);

    // Subtle Rotating Steroidal Molecular Lattice (Withaferin A motif)
    const molCluster = new THREE.Group();
    molCluster.position.set(1.55, 0.65, 0.85);
    orbitGroup.add(molCluster);

    const molPoints: THREE.Vector3[] = [];
    const molBonds: [number, number][] = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      molPoints.push(new THREE.Vector3(Math.cos(a) * 0.36 - 0.28, Math.sin(a) * 0.36, (i % 2) * 0.08));
    }
    for (let i = 0; i < 6; i++) molBonds.push([i, (i + 1) % 6]);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI;
      molPoints.push(new THREE.Vector3(Math.cos(a) * 0.35 + 0.25, Math.sin(a) * 0.35 + 0.08, (i % 2) * -0.08));
    }
    molBonds.push([1, 6], [6, 7], [7, 8], [8, 9], [9, 2]);

    const atomGeo = new THREE.SphereGeometry(0.052, 12, 12);
    const carbonMat = new THREE.MeshStandardMaterial({ color: 0x8ba794, roughness: 0.3, metalness: 0.6 });
    const oxygenMat = new THREE.MeshStandardMaterial({
      color: 0xc8833e,
      emissive: 0xc8833e,
      emissiveIntensity: 0.5,
      roughness: 0.2,
    });

    molPoints.forEach((pt, i) => {
      const atom = new THREE.Mesh(atomGeo, i === 0 || i === 7 ? oxygenMat : carbonMat);
      atom.position.copy(pt);
      molCluster.add(atom);
    });

    const bondPts: THREE.Vector3[] = [];
    molBonds.forEach(([a, b]) => {
      bondPts.push(molPoints[a], molPoints[b]);
    });
    const bondGeo = new THREE.BufferGeometry().setFromPoints(bondPts);
    const bondMat = new THREE.LineBasicMaterial({ color: 0xf7f5ee, transparent: true, opacity: 0.55 });
    molCluster.add(new THREE.LineSegments(bondGeo, bondMat));

    // Fine botanical-to-molecular filament connections
    const linkPts = [
      new THREE.Vector3(0.45, 0.3, 0.3),
      molCluster.position.clone(),
      new THREE.Vector3(-0.6, -0.45, 0.4),
      new THREE.Vector3(-1.45, -0.75, 0.5),
      new THREE.Vector3(0.1, 1.35, 0.1),
      molCluster.position.clone(),
    ];
    const linkGeo = new THREE.BufferGeometry().setFromPoints(linkPts);
    const linkMat = new THREE.LineBasicMaterial({ color: 0xc8833e, transparent: true, opacity: 0.28 });
    const linkSegments = new THREE.LineSegments(linkGeo, linkMat);
    orbitGroup.add(linkSegments);

    // 5. Floating Botanical Particles
    const sporeCount = isMobile ? 35 : 70;
    const sporePos = new Float32Array(sporeCount * 3);
    for (let i = 0; i < sporeCount; i++) {
      sporePos[i * 3] = (Math.random() - 0.5) * 5.2;
      sporePos[i * 3 + 1] = (Math.random() - 0.5) * 4.8;
      sporePos[i * 3 + 2] = (Math.random() - 0.5) * 3.8;
    }
    const sporeGeo = new THREE.BufferGeometry();
    sporeGeo.setAttribute("position", new THREE.BufferAttribute(sporePos, 3));
    const sporeMat = new THREE.PointsMaterial({
      color: 0xe59e53,
      size: 0.048,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const spores = new THREE.Points(sporeGeo, sporeMat);
    specimenRoot.add(spores);

    // Mouse Parallax & Drag Rotation
    let targetMouseX = 0;
    let targetMouseY = 0;
    let isDragging = false;
    let dragStartX = 0;
    let manualRotY = 0;

    const onPointerDown = (e: MouseEvent) => {
      isDragging = true;
      dragStartX = e.clientX;
    };
    const onPointerUp = () => {
      isDragging = false;
    };
    const onMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      targetMouseX = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      targetMouseY = -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);
      if (isDragging) {
        manualRotY += (e.clientX - dragStartX) * 0.008;
        dragStartX = e.clientX;
      }
    };

    container.addEventListener("mousedown", onPointerDown);
    window.addEventListener("mouseup", onPointerUp);
    window.addEventListener("mousemove", onMouseMove, { passive: true });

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
      { threshold: 0.05 }
    );
    io.observe(container);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const t = clock.getElapsedTime();

      // Organic slow rotation + mouse parallax
      if (!isDragging) {
        manualRotY += 0.0028;
      }
      plantGroup.rotation.y += (manualRotY + targetMouseX * 0.28 - plantGroup.rotation.y) * 0.05;
      plantGroup.rotation.x += (targetMouseY * -0.14 - plantGroup.rotation.x) * 0.05;

      // Subtle breathing sway on leaves
      for (let i = 0; i < leafMeshes.length; i++) {
        const lm = leafMeshes[i];
        lm.pivot.rotation.x = lm.baseTilt + Math.sin(t * 1.1 + lm.phase) * 0.035;
      }

      // Orbiting molecular rings and lattice
      orbitGroup.rotation.y = t * 0.14;
      molCluster.rotation.x = t * 0.55;
      molCluster.rotation.y = t * 0.42;

      // Drift botanical spores upwards gently
      const sArr = (sporeGeo.attributes.position as THREE.BufferAttribute).array as Float32Array;
      for (let i = 0; i < sporeCount; i++) {
        sArr[i * 3 + 1] += 0.004;
        if (sArr[i * 3 + 1] > 2.4) sArr[i * 3 + 1] = -2.4;
      }
      sporeGeo.attributes.position.needsUpdate = true;
      spores.rotation.y = -t * 0.05;

      // Camera subtle parallax
      camera.position.x += (0.2 + targetMouseX * 0.35 - camera.position.x) * 0.04;
      camera.position.y += (0.4 + targetMouseY * 0.25 - camera.position.y) * 0.04;
      camera.lookAt(0, 0.05, 0);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      io.disconnect();
      resizeObserver.disconnect();
      container.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("mouseup", onPointerUp);
      window.removeEventListener("mousemove", onMouseMove);

      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      leafTexture.dispose();
      sharedLeafGeo.dispose();
      leafMat.dispose();
      stemGeo.dispose();
      stemMat.dispose();
      berryGeo.dispose();
      berryMat.dispose();
      sepalGeo.dispose();
      sepalMat.dispose();
      orbitRingGeo1.dispose();
      orbitRingMat1.dispose();
      orbitRingGeo2.dispose();
      orbitRingMat2.dispose();
      atomGeo.dispose();
      carbonMat.dispose();
      oxygenMat.dispose();
      bondGeo.dispose();
      bondMat.dispose();
      linkGeo.dispose();
      linkMat.dispose();
      sporeGeo.dispose();
      sporeMat.dispose();
    };
  }, []);

  if (webglFallback) {
    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        <svg viewBox="0 0 420 460" className="w-full h-full max-h-[460px]" aria-label="Withania somnifera botanical specimen diagram">
          <defs>
            <radialGradient id="specimenHalo" cx="50%" cy="48%" r="45%">
              <stop offset="0%" stopColor="#1D563B" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#091A13" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="210" cy="230" r="190" fill="url(#specimenHalo)" />
          <ellipse cx="210" cy="230" rx="158" ry="62" transform="rotate(-18 210 230)" stroke="#C8833E" strokeOpacity="0.45" strokeWidth="1.2" fill="none" />
          <ellipse cx="210" cy="230" rx="130" ry="52" transform="rotate(24 210 230)" stroke="#8BA794" strokeOpacity="0.4" strokeWidth="1" fill="none" />
          <path d="M210 385 C206 300 214 210 210 95" stroke="#5D7A68" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M210 285 C155 268 125 235 120 198 C162 206 196 240 210 285Z" fill="#153A2A" stroke="#8BA794" strokeWidth="1.2" />
          <path d="M210 245 C268 228 298 192 302 156 C258 166 226 202 210 245Z" fill="#1B4734" stroke="#C8833E" strokeWidth="1.2" />
          <path d="M210 190 C158 175 135 142 138 110 C176 122 200 152 210 190Z" fill="#153A2A" stroke="#8BA794" strokeWidth="1.2" />
          <circle cx="210" cy="86" r="12" fill="#C8833E" />
        </svg>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full cursor-grab active:cursor-grabbing ${className}`}
      aria-label="Interactive 3D Withania somnifera botanical and molecular specimen"
    />
  );
}
