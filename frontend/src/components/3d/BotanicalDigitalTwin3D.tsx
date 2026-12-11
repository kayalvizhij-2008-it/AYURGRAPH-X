"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export type BotanicalOrgan = "Root" | "Rhizome" | "Stem" | "Leaf" | "Crown";
export type CameraPreset = "full" | "root" | "leaf" | "crown";

interface BotanicalDigitalTwin3DProps {
  plantId: string;
  scientificName: string;
  selectedPart: string;
  onSelectPart: (part: string) => void;
  exploded: boolean;
  darkLab: boolean;
  cameraPreset: CameraPreset;
  className?: string;
}

function createProceduralLeafTexture(accentHex: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 256, 0, 0);
    grad.addColorStop(0, "#123826");
    grad.addColorStop(0.55, "#1E593D");
    grad.addColorStop(1, "#2F7552");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(128, 254);
    ctx.lineTo(128, 10);
    ctx.stroke();

    ctx.strokeStyle = "rgba(227, 236, 230, 0.42)";
    ctx.lineWidth = 1.1;
    for (let i = 1; i <= 8; i++) {
      const y = 240 - i * 26;
      const w = Math.sin((i / 9) * Math.PI) * 95 + 14;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(128, y);
        ctx.quadraticCurveTo(128 + dir * w * 0.55, y - 8, 128 + dir * w, y - 28);
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildCurvedLeafGeo(length = 1.6, maxWidth = 0.72): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(maxWidth, length, 10, 16);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const v = Math.max(0, Math.min(1, (y + length / 2) / length));
    const u = Math.max(-1, Math.min(1, x / (maxWidth / 2)));
    const env = Math.sin(Math.pow(v, 0.72) * Math.PI) * (1 - 0.1 * v);
    pos.setX(i, x * env);
    pos.setY(i, v * length);
    pos.setZ(i, Math.abs(u) * 0.06 * env - Math.pow(v, 1.7) * 0.28);
  }
  geo.computeVertexNormals();
  return geo;
}

export default function BotanicalDigitalTwin3D({
  plantId,
  scientificName,
  selectedPart,
  onSelectPart,
  exploded,
  darkLab,
  cameraPreset,
  className = "",
}: BotanicalDigitalTwin3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredOrgan, setHoveredOrgan] = useState<string | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  // Store interactive props in refs so camera/explosion animate smoothly without rebuilding the scene
  const explodedRef = useRef(exploded);
  const presetRef = useRef<CameraPreset>(cameraPreset);
  const selectedRef = useRef(selectedPart);
  const onSelectRef = useRef(onSelectPart);

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);
  useEffect(() => {
    presetRef.current = cameraPreset;
  }, [cameraPreset]);
  useEffect(() => {
    selectedRef.current = selectedPart;
  }, [selectedPart]);
  useEffect(() => {
    onSelectRef.current = onSelectPart;
  }, [onSelectPart]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFallbackMode(true);
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 460;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0.3, 0.6, 8.2);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      container.appendChild(renderer.domElement);
    } catch {
      setFallbackMode(true);
      return;
    }

    // Lighting
    const ambient = new THREE.AmbientLight(0xfbf9f4, 0.85);
    scene.add(ambient);

    const key = new THREE.DirectionalLight(0xfbf9f4, 1.9);
    key.position.set(4, 7, 5);
    scene.add(key);

    const rim = new THREE.PointLight(0xc8833e, 4.2, 16);
    rim.position.set(-4, 2, 3);
    scene.add(rim);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const isRhizomeSpecies = plantId === "PLANT_002" || plantId === "PLANT_005";
    const isTreeSpecies = plantId === "PLANT_003";

    // Organ Groups for Exploded View + Raycasting
    const undergroundGroup = new THREE.Group();
    const stemGroup = new THREE.Group();
    const foliageGroup = new THREE.Group();
    const crownGroup = new THREE.Group();
    rootGroup.add(undergroundGroup, stemGroup, foliageGroup, crownGroup);

    const clickableMeshes: THREE.Mesh[] = [];
    const registerOrgan = (mesh: THREE.Mesh, organName: string) => {
      mesh.userData = { organ: organName };
      clickableMeshes.push(mesh);
    };

    // 1. UNDERGROUND ORGAN: Taproot or Segmented Rhizome
    const undergroundOrganLabel = isRhizomeSpecies ? "Rhizome" : "Root";
    const rootMat = new THREE.MeshStandardMaterial({
      color: plantId === "PLANT_002" ? 0xd97706 : isRhizomeSpecies ? 0xc8a97e : 0x8d6e4c,
      roughness: 0.65,
      metalness: 0.08,
    });

    if (isRhizomeSpecies) {
      // Segmented turmeric / ginger rhizome lobes
      const lobeSpecs = [
        { pos: [0, -1.55, 0], scale: [0.46, 0.28, 0.34], rot: 0.2 },
        { pos: [0.52, -1.68, 0.15], scale: [0.38, 0.22, 0.26], rot: -0.35 },
        { pos: [-0.48, -1.62, -0.1], scale: [0.34, 0.22, 0.25], rot: 0.45 },
        { pos: [0.18, -1.85, -0.2], scale: [0.28, 0.18, 0.2], rot: 0.1 },
      ];
      lobeSpecs.forEach((l) => {
        const g = new THREE.SphereGeometry(1, 16, 14);
        const m = new THREE.Mesh(g, rootMat.clone());
        m.position.set(l.pos[0], l.pos[1], l.pos[2]);
        m.scale.set(l.scale[0], l.scale[1], l.scale[2]);
        m.rotation.z = l.rot;
        registerOrgan(m, undergroundOrganLabel);
        undergroundGroup.add(m);
      });
    } else {
      // Branching medicinal taproot
      const mainRootCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -1.25, 0),
        new THREE.Vector3(0.06, -1.8, 0.05),
        new THREE.Vector3(-0.08, -2.45, -0.04),
      ]);
      const mainRoot = new THREE.Mesh(new THREE.TubeGeometry(mainRootCurve, 20, 0.09, 8, false), rootMat.clone());
      registerOrgan(mainRoot, undergroundOrganLabel);
      undergroundGroup.add(mainRoot);

      for (let b = 0; b < 4; b++) {
        const angle = (b / 4) * Math.PI * 2 + 0.4;
        const branchCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, -1.45 - b * 0.18, 0),
          new THREE.Vector3(Math.cos(angle) * 0.42, -1.85 - b * 0.15, Math.sin(angle) * 0.42),
          new THREE.Vector3(Math.cos(angle) * 0.72, -2.25 - b * 0.1, Math.sin(angle) * 0.72),
        ]);
        const br = new THREE.Mesh(new THREE.TubeGeometry(branchCurve, 14, 0.036, 6, false), rootMat.clone());
        registerOrgan(br, undergroundOrganLabel);
        undergroundGroup.add(br);
      }
    }

    // 2. STEM / BARK AXIS
    const stemOrganLabel = isTreeSpecies ? "Bark" : "Stem";
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -1.28, 0),
      new THREE.Vector3(-0.05, -0.2, 0.08),
      new THREE.Vector3(0.06, 0.85, -0.04),
      new THREE.Vector3(0, 1.78, 0),
    ]);
    const stemMat = new THREE.MeshStandardMaterial({
      color: isTreeSpecies ? 0x5c4632 : 0x2a6648,
      roughness: 0.6,
      metalness: 0.08,
    });
    const stemMesh = new THREE.Mesh(
      new THREE.TubeGeometry(stemCurve, 32, isTreeSpecies ? 0.09 : 0.058, 10, false),
      stemMat
    );
    registerOrgan(stemMesh, stemOrganLabel);
    stemGroup.add(stemMesh);

    // 3. FOLIAGE LEAVES
    const leafTex = createProceduralLeafTexture("rgba(200, 131, 62, 0.65)");
    const leafGeo = buildCurvedLeafGeo(isRhizomeSpecies ? 1.95 : 1.48, isRhizomeSpecies ? 0.56 : 0.76);
    const leafMatBase = new THREE.MeshPhysicalMaterial({
      map: leafTex,
      roughness: 0.35,
      metalness: 0.05,
      clearcoat: 0.3,
      side: THREE.DoubleSide,
    });

    const leafCount = isTreeSpecies ? 10 : isRhizomeSpecies ? 6 : 8;
    for (let i = 0; i < leafCount; i++) {
      const t = 0.22 + (i / Math.max(leafCount - 1, 1)) * 0.68;
      const pt = stemCurve.getPoint(Math.min(0.95, t));
      const pivot = new THREE.Group();
      pivot.position.copy(pt);
      pivot.rotation.y = (i * 2.39996) % (Math.PI * 2); // Golden-angle phyllotaxis

      const mesh = new THREE.Mesh(leafGeo, leafMatBase.clone());
      mesh.rotation.x = isRhizomeSpecies ? 0.65 : 0.92;
      mesh.scale.setScalar(1.08 - t * 0.35);
      registerOrgan(mesh, "Leaf");
      pivot.add(mesh);
      foliageGroup.add(pivot);
    }

    // 4. APEX CROWN (Fruit / Berry / Seed / Inflorescence)
    const crownOrganLabel = isTreeSpecies ? "Seed" : plantId === "PLANT_001" ? "Berry" : "Flower";
    const apexPt = stemCurve.getPoint(1);
    crownGroup.position.copy(apexPt);

    const coreGeo = new THREE.SphereGeometry(0.17, 18, 18);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: plantId === "PLANT_004" ? 0x9b6b9e : 0xc8833e,
      emissive: 0x5c2e0a,
      emissiveIntensity: 0.3,
      roughness: 0.25,
      clearcoat: 0.65,
    });
    const crownCore = new THREE.Mesh(coreGeo, coreMat);
    crownCore.position.y = 0.14;
    registerOrgan(crownCore, crownOrganLabel);
    crownGroup.add(crownCore);

    const sepalGeo = buildCurvedLeafGeo(0.55, 0.32);
    const sepalMat = new THREE.MeshPhysicalMaterial({
      color: 0x8ba794,
      transparent: true,
      opacity: 0.62,
      roughness: 0.35,
      side: THREE.DoubleSide,
    });
    for (let s = 0; s < 5; s++) {
      const sp = new THREE.Group();
      sp.rotation.y = (s / 5) * Math.PI * 2;
      const sm = new THREE.Mesh(sepalGeo, sepalMat.clone());
      sm.rotation.x = 0.45;
      registerOrgan(sm, crownOrganLabel);
      sp.add(sm);
      crownGroup.add(sp);
    }

    // Orbit Ring Marker
    const ringGeo = new THREE.TorusGeometry(2.35, 0.012, 8, 84);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xc8833e, transparent: true, opacity: 0.32 });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2;
    ringMesh.position.y = -1.25;
    rootGroup.add(ringMesh);

    // Raycaster & Drag Controls
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2(-10, -10);
    let isDragging = false;
    let dragMoved = false;
    let prevX = 0;
    let prevY = 0;
    let rotY = 0.35;
    let rotX = 0.08;

    const onDown = (e: MouseEvent) => {
      isDragging = true;
      dragMoved = false;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onUp = () => {
      isDragging = false;
    };
    const onMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      mouse.y = -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);

      if (isDragging) {
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        if (Math.abs(dx) + Math.abs(dy) > 2) dragMoved = true;
        rotY += dx * 0.009;
        rotX = Math.max(-0.7, Math.min(0.85, rotX + dy * 0.006));
        prevX = e.clientX;
        prevY = e.clientY;
      }

      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const org = hits[0].object.userData.organ as string;
        setHoveredOrgan(org);
        container.style.cursor = "pointer";
      } else {
        setHoveredOrgan(null);
        container.style.cursor = isDragging ? "grabbing" : "grab";
      }
    };
    const onClick = (e: MouseEvent) => {
      if (dragMoved) return;
      const rect = container.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      mouse.y = -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const org = hits[0].object.userData.organ as string;
        onSelectRef.current(org);
      }
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      camera.position.z = Math.max(3.6, Math.min(12.0, camera.position.z + e.deltaY * 0.006));
    };

    container.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("mousemove", onMove, { passive: true });
    container.addEventListener("click", onClick);
    container.addEventListener("wheel", onWheel, { passive: false });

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

    let animId = 0;
    let camTargetY = 0.2;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isDragging) rotY += 0.0028;

      rootGroup.rotation.y += (rotY - rootGroup.rotation.y) * 0.1;
      rootGroup.rotation.x += (rotX - rootGroup.rotation.x) * 0.1;

      // Exploded Anatomy Smooth Separation
      const exp = explodedRef.current;
      undergroundGroup.position.y += ((exp ? -0.65 : 0) - undergroundGroup.position.y) * 0.08;
      crownGroup.position.y += ((exp ? 2.38 : 1.78) - crownGroup.position.y) * 0.08;
      foliageGroup.scale.x += ((exp ? 1.24 : 1.0) - foliageGroup.scale.x) * 0.08;
      foliageGroup.scale.z += ((exp ? 1.24 : 1.0) - foliageGroup.scale.z) * 0.08;

      // Highlight selected organ emissive feedback
      const sel = selectedRef.current.toLowerCase();
      clickableMeshes.forEach((m) => {
        const org = String(m.userData.organ || "").toLowerCase();
        const mat = m.material as THREE.MeshStandardMaterial;
        if (mat && "emissiveIntensity" in mat) {
          const isMatched = sel.includes(org) || org.includes(sel);
          mat.emissive.setHex(isMatched ? 0xc8833e : 0x0b2217);
          mat.emissiveIntensity = isMatched ? 0.42 : 0.12;
        }
      });

      // Camera target presets
      const preset = presetRef.current;
      const desiredY = preset === "root" ? -1.45 : preset === "crown" ? 1.55 : preset === "leaf" ? 0.35 : 0.05;
      camTargetY += (desiredY - camTargetY) * 0.08;
      camera.position.y += (camTargetY + 0.35 - camera.position.y) * 0.06;
      camera.lookAt(0, camTargetY, 0);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      container.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("mousemove", onMove);
      container.removeEventListener("click", onClick);
      container.removeEventListener("wheel", onWheel);
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      leafTex.dispose();
      leafGeo.dispose();
      sepalGeo.dispose();
      coreGeo.dispose();
      ringGeo.dispose();
    };
  }, [plantId]);

  if (fallbackMode) {
    return (
      <div className={`relative flex items-center justify-center rounded-2xl ${darkLab ? "bg-[#091A13]" : "bg-[#FBF9F4]"} ${className}`}>
        <svg viewBox="0 0 320 380" className="w-full h-full max-h-[380px]" aria-label={`${scientificName} anatomical fallback diagram`}>
          <path d="M160 280 L160 80" stroke="#5D7A68" strokeWidth="4" />
          <path d="M160 280 C140 315 120 340 105 355 M160 280 C180 315 200 340 215 355" stroke="#8D6E4C" strokeWidth="2.5" fill="none" />
          <path d="M160 190 C105 170 80 140 78 115 C118 122 146 150 160 190Z" fill="#1E593D" stroke="#C8833E" strokeWidth="1.2" />
          <path d="M160 155 C215 135 240 105 242 80 C202 88 174 116 160 155Z" fill="#1E593D" stroke="#8BA794" strokeWidth="1.2" />
          <circle cx="160" cy="70" r="12" fill="#C8833E" />
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`relative rounded-2xl overflow-hidden border transition-colors ${
        darkLab
          ? "bg-[#091A13] border-[#8BA794]/25 text-[#F7F5EE]"
          : "bg-[#FBF9F4] border-[#DFD5C0] text-[#151D19]"
      } ${className}`}
    >
      <div ref={containerRef} className="w-full h-[420px] sm:h-[480px]" />

      {/* HUD Overlays */}
      <div className="absolute top-3 left-3 pointer-events-none space-y-1">
        <div
          className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-md border font-mono text-[10px] ${
            darkLab
              ? "bg-[#0E281D]/90 border-[#8BA794]/25 text-[#F7F5EE]"
              : "bg-[#F5F0E6]/95 border-[#DFD5C0] text-[#0E281D]"
          }`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#C8833E]" />
          <span>DIGITAL TWIN • {scientificName}</span>
        </div>
        <div className={`font-mono text-[10px] pl-1 ${darkLab ? "text-[#A7B5AA]" : "text-[#5A6560]"}`}>
          Drag 360° • Scroll Zoom • Click Organ
        </div>
      </div>

      {hoveredOrgan && (
        <div className="absolute top-3 right-3 pointer-events-none px-3 py-1 rounded-md bg-[#C8833E] text-[#091A13] font-mono text-[11px] font-semibold shadow-md">
          Inspect: {hoveredOrgan}
        </div>
      )}

      <div
        className={`absolute bottom-3 left-3 right-3 pointer-events-none flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg border font-mono text-[10px] ${
          darkLab
            ? "bg-[#0E281D]/85 border-[#8BA794]/20 text-[#A7B5AA]"
            : "bg-[#F5F0E6]/90 border-[#DFD5C0] text-[#5A6560]"
        }`}
      >
        <span>
          Active Organ: <strong className={darkLab ? "text-[#C8833E]" : "text-[#0E281D]"}>{selectedPart}</strong>
        </span>
        <span>{exploded ? "Exploded Anatomy View" : "Intact Specimen View"}</span>
      </div>
    </div>
  );
}
