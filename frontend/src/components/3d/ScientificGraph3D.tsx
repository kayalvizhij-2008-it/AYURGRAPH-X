"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { ZoomIn, ZoomOut, RotateCcw, Focus, Pause, Play, AlertTriangle } from "lucide-react";
import { isWebGLAvailable } from "./Scene3DErrorBoundary";

interface ScientificGraph3DProps {
  nodes: any[];
  edges: any[];
  selectedEntityId?: string;
  filterType?: string;
  onSelectNode: (node: any) => void;
  onSelectEdge?: (edge: any) => void;
  onFallbackTo2D?: () => void;
  className?: string;
}

const ENTITY_HEX: Record<string, number> = {
  Plant: 0x1e5631,             // Deep Botanical Forest Green
  PlantPart: 0x5d7a68,         // Sage Green
  TraditionalUse: 0x64748b,    // Slate
  Compound: 0xc8833e,          // Antique Gold / Amber
  Target: 0x2b6cb0,            // Cobalt Blue
  Pathway: 0x6b46c1,           // Violet
  Disease: 0x9b2c2c,           // Crimson
  ResearchHypothesis: 0x0d9488, // Teal
  EvidenceRecord: 0x0f766e     // Deep Teal
};

function createGeometryForType(entityType: string, isSelected: boolean): THREE.BufferGeometry {
  const s = isSelected ? 1.45 : 1.0;
  switch (entityType) {
    case "Plant":
      return new THREE.OctahedronGeometry(0.48 * s, 0);
    case "PlantPart":
      return new THREE.BoxGeometry(0.55 * s, 0.55 * s, 0.55 * s);
    case "TraditionalUse":
      return new THREE.TetrahedronGeometry(0.46 * s, 0);
    case "Compound":
      return new THREE.DodecahedronGeometry(0.42 * s, 0);
    case "Target":
      return new THREE.CylinderGeometry(0.28 * s, 0.28 * s, 0.62 * s, 14);
    case "Pathway":
      return new THREE.TorusGeometry(0.36 * s, 0.12 * s, 10, 22);
    case "Disease":
      return new THREE.IcosahedronGeometry(0.44 * s, 0);
    case "ResearchHypothesis":
      return new THREE.OctahedronGeometry(0.5 * s, 1);
    default:
      return new THREE.SphereGeometry(0.4 * s, 16, 16);
  }
}

export default function ScientificGraph3D({
  nodes,
  edges,
  selectedEntityId,
  filterType = "ALL",
  onSelectNode,
  onSelectEdge,
  onFallbackTo2D,
  className = "",
}: ScientificGraph3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const groupOffsetRef = useRef<{ x: number; y: number; rotX: number; rotY: number }>({ x: 0, y: 0, rotX: 0, rotY: 0 });
  const autoRotateRef = useRef<boolean>(true);

  const [hoveredNode, setHoveredNode] = useState<any>(null);
  const [webglOk, setWebglOk] = useState<boolean>(true);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [focusMode, setFocusMode] = useState<boolean>(false);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setAutoRotate(false);
      autoRotateRef.current = false;
    }

    if (!isWebGLAvailable()) {
      setWebglOk(false);
      return;
    }

    const container = containerRef.current;
    if (!container || !nodes || nodes.length === 0) return;

    const width = Math.max(container.clientWidth || 700, 320);
    const height = Math.max(container.clientHeight || 560, 360);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 120);
    camera.position.set(0, 0, 19);
    cameraRef.current = camera;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "default" });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      container.innerHTML = "";
      container.appendChild(renderer.domElement);
    } catch {
      setWebglOk(false);
      return;
    }

    const nodeObjectMap = new Map<string, THREE.Mesh>();
    const nodeHitboxes: THREE.Mesh[] = [];
    const nodeGroup = new THREE.Group();
    const edgeGroup = new THREE.Group();
    scene.add(edgeGroup);
    scene.add(nodeGroup);

    // Focus Mode: restrict to selected node + 1-hop neighbors
    let focusSet: Set<string> | null = null;
    if (focusMode && selectedEntityId) {
      focusSet = new Set([selectedEntityId]);
      edges.forEach((e) => {
        if (e.source === selectedEntityId) focusSet!.add(e.target);
        if (e.target === selectedEntityId) focusSet!.add(e.source);
      });
    }

    const filteredNodes = nodes.filter((n) => {
      const typeOk = filterType === "ALL" || n.entity_type === filterType;
      const focusOk = !focusSet || focusSet.has(n.id);
      return typeOk && focusOk;
    });
    const validIds = new Set(filteredNodes.map((n) => n.id));

    // Fibonacci spherical layout
    const goldenRatio = (1 + Math.sqrt(5)) / 2;
    const count = Math.max(filteredNodes.length, 1);
    const radius = count < 12 ? 6.5 : 9.5;

    filteredNodes.forEach((node, i) => {
      const theta = (2 * Math.PI * i) / goldenRatio;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);

      const x = count === 1 ? 0 : radius * Math.cos(theta) * Math.sin(phi);
      const y = count === 1 ? 0 : radius * Math.sin(theta) * Math.sin(phi);
      const z = count === 1 ? 0 : radius * Math.cos(phi);

      const isSelected = selectedEntityId === node.id;
      const colorHex = ENTITY_HEX[node.entity_type] || 0xc8833e;

      const geo = createGeometryForType(node.entity_type, isSelected);
      const mat = new THREE.MeshStandardMaterial({
        color: colorHex,
        roughness: 0.28,
        metalness: 0.45,
        emissive: isSelected ? 0xc8833e : colorHex,
        emissiveIntensity: isSelected ? 0.85 : 0.22,
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      mesh.userData = { node };
      nodeGroup.add(mesh);
      nodeObjectMap.set(node.id, mesh);

      if (isSelected) {
        const haloGeo = new THREE.RingGeometry(0.75, 0.88, 28);
        const haloMat = new THREE.MeshBasicMaterial({
          color: 0xc8833e,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.85,
        });
        const halo = new THREE.Mesh(haloGeo, haloMat);
        mesh.add(halo);
      }

      const hitGeo = new THREE.SphereGeometry(0.8, 8, 8);
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.position.set(x, y, z);
      hitMesh.userData = { node };
      nodeHitboxes.push(hitMesh);
      scene.add(hitMesh);
    });

    // Edge geometry split by evidence directness (Experimental vs Curated/Predicted)
    const expPoints: THREE.Vector3[] = [];
    const otherPoints: THREE.Vector3[] = [];
    const edgeHitLines: { p1: THREE.Vector3; p2: THREE.Vector3; edge: any }[] = [];

    edges.forEach((edge) => {
      if (validIds.has(edge.source) && validIds.has(edge.target)) {
        const srcMesh = nodeObjectMap.get(edge.source);
        const tgtMesh = nodeObjectMap.get(edge.target);
        if (srcMesh && tgtMesh) {
          const isExp = edge.evidence_grade === "A" || edge.relationship === "TARGETS";
          if (isExp) {
            expPoints.push(srcMesh.position, tgtMesh.position);
          } else {
            otherPoints.push(srcMesh.position, tgtMesh.position);
          }
          edgeHitLines.push({ p1: srcMesh.position.clone(), p2: tgtMesh.position.clone(), edge });
        }
      }
    });

    if (expPoints.length > 0) {
      const expGeo = new THREE.BufferGeometry().setFromPoints(expPoints);
      const expMat = new THREE.LineBasicMaterial({ color: 0xc8833e, transparent: true, opacity: 0.65 });
      edgeGroup.add(new THREE.LineSegments(expGeo, expMat));
    }
    if (otherPoints.length > 0) {
      const othGeo = new THREE.BufferGeometry().setFromPoints(otherPoints);
      const othMat = new THREE.LineBasicMaterial({ color: 0x5d7a68, transparent: true, opacity: 0.28 });
      edgeGroup.add(new THREE.LineSegments(othGeo, othMat));
    }

    // Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.95));
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.3);
    dirLight.position.set(12, 16, 12);
    scene.add(dirLight);
    const fillLight = new THREE.PointLight(0xc8833e, 1.0, 40);
    fillLight.position.set(-10, -8, 10);
    scene.add(fillLight);

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    let isDragging = false;
    let isPanning = false;
    let dragDistance = 0;
    let prevMouseX = 0;
    let prevMouseY = 0;

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      isPanning = e.shiftKey || e.button === 2;
      dragDistance = 0;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        const deltaX = e.clientX - prevMouseX;
        const deltaY = e.clientY - prevMouseY;
        dragDistance += Math.abs(deltaX) + Math.abs(deltaY);
        if (isPanning) {
          groupOffsetRef.current.x += deltaX * 0.02;
          groupOffsetRef.current.y -= deltaY * 0.02;
        } else {
          groupOffsetRef.current.rotY += deltaX * 0.005;
          groupOffsetRef.current.rotX += deltaY * 0.005;
        }
        prevMouseX = e.clientX;
        prevMouseY = e.clientY;
      }

      const rect = container.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(nodeHitboxes);
      if (intersects.length > 0) {
        setHoveredNode(intersects[0].object.userData.node);
        container.style.cursor = "pointer";
      } else {
        setHoveredNode(null);
        container.style.cursor = isDragging ? "grabbing" : "grab";
      }
    };

    const onMouseUp = () => {
      isDragging = false;
      isPanning = false;
    };

    const onClick = (e: MouseEvent) => {
      if (dragDistance > 6) return;
      const rect = container.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(nodeHitboxes);
      if (intersects.length > 0) {
        onSelectNode(intersects[0].object.userData.node);
        return;
      }

      // Check edge proximity if onSelectEdge is provided
      if (onSelectEdge && edgeHitLines.length > 0) {
        const edgeObj = edgeGroup.children[0];
        if (edgeObj) {
          raycaster.params.Line = { threshold: 0.35 };
          const edgeHits = raycaster.intersectObjects(edgeGroup.children);
          if (edgeHits.length > 0 && typeof edgeHits[0].index === "number") {
            const p = edgeHits[0].point;
            let bestEdge: any = null;
            let bestDist = Infinity;
            const localP = edgeGroup.worldToLocal(p.clone());
            const line = new THREE.Line3();
            const closest = new THREE.Vector3();
            for (const item of edgeHitLines) {
              line.set(item.p1, item.p2);
              line.closestPointToPoint(localP, true, closest);
              const d = closest.distanceTo(localP);
              if (d < bestDist) {
                bestDist = d;
                bestEdge = item.edge;
              }
            }
            if (bestEdge && bestDist < 1.2) {
              onSelectEdge(bestEdge);
            }
          }
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      camera.position.z = Math.max(7, Math.min(34, camera.position.z + e.deltaY * 0.015));
    };

    const onContextMenu = (e: MouseEvent) => e.preventDefault();

    container.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    container.addEventListener("click", onClick);
    container.addEventListener("wheel", onWheel, { passive: false });
    container.addEventListener("contextmenu", onContextMenu);

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 300);
      const h = Math.max(container.clientHeight, 360);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObs = typeof ResizeObserver !== "undefined" ? new ResizeObserver(handleResize) : null;
    resizeObs?.observe(container);
    window.addEventListener("resize", handleResize);

    let animId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = clock.getDelta();

      if (!isDragging && autoRotateRef.current) {
        groupOffsetRef.current.rotY += delta * 0.1;
      }

      const { x, y, rotX, rotY } = groupOffsetRef.current;
      nodeGroup.rotation.set(rotX, rotY, 0);
      edgeGroup.rotation.set(rotX, rotY, 0);
      nodeGroup.position.set(x, y, 0);
      edgeGroup.position.set(x, y, 0);

      nodeHitboxes.forEach((hit) => {
        const origMesh = nodeObjectMap.get(hit.userData.node.id);
        if (origMesh) {
          const worldPos = new THREE.Vector3();
          origMesh.getWorldPosition(worldPos);
          hit.position.copy(worldPos);
        }
      });

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObs?.disconnect();
      container.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      container.removeEventListener("click", onClick);
      container.removeEventListener("wheel", onWheel);
      container.removeEventListener("contextmenu", onContextMenu);
      window.removeEventListener("resize", handleResize);

      if (renderer && renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
        renderer.dispose();
      }
      nodeGroup.traverse((obj: any) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      });
      edgeGroup.traverse((obj: any) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      });
    };
  }, [nodes, edges, selectedEntityId, filterType, focusMode, onSelectNode, onSelectEdge]);

  const handleZoom = (factor: number) => {
    if (cameraRef.current) {
      cameraRef.current.position.z = Math.max(7, Math.min(34, cameraRef.current.position.z * factor));
    }
  };

  const handleResetCamera = () => {
    groupOffsetRef.current = { x: 0, y: 0, rotX: 0, rotY: 0 };
    if (cameraRef.current) cameraRef.current.position.set(0, 0, 19);
    setFocusMode(false);
  };

  if (!webglOk) {
    return (
      <div className={`w-full min-h-[540px] rounded-xl bg-botanical-forest-deep text-botanical-parchment p-8 flex flex-col items-center justify-center text-center gap-4 ${className}`}>
        <AlertTriangle className="w-8 h-8 text-botanical-amber" />
        <div>
          <h3 className="font-serif text-lg font-bold">WebGL 3D Context Unavailable</h3>
          <p className="text-xs text-botanical-sage-light/80 mt-1 max-w-md">
            Your browser or environment does not currently allow WebGL hardware acceleration. Switch to the interactive Cytoscape 2D Knowledge Graph to explore all {nodes.length} nodes and {edges.length} relationships.
          </p>
        </div>
        {onFallbackTo2D && (
          <button
            type="button"
            onClick={onFallbackTo2D}
            className="px-4 py-2 rounded-md bg-botanical-amber text-botanical-forest-deep text-xs font-semibold"
          >
            Switch to Interactive 2D Graph
          </button>
        )}
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full rounded-xl overflow-hidden bg-botanical-forest-deep ${className}`}>
      <div ref={containerRef} className="w-full h-full" style={{ minHeight: "540px" }} />

      {/* Top Left Hint */}
      <div className="absolute top-3 left-3 z-10 text-[10px] font-mono text-botanical-sage-light/85 uppercase tracking-wider flex items-center gap-2 bg-botanical-forest-deep/75 backdrop-blur-sm px-2.5 py-1 rounded border border-botanical-forest-mid">
        <span className="w-2 h-2 rounded-full bg-botanical-amber animate-pulse" />
        <span>3D Constellation • Drag Orbit • Shift+Drag Pan • Click Node/Edge</span>
      </div>

      {/* Top Right Interactive 3D Controls */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-1 bg-botanical-forest/90 backdrop-blur-sm p-1 rounded-md border border-botanical-forest-mid text-botanical-parchment">
        <button
          type="button"
          onClick={() => handleZoom(0.85)}
          className="p-1.5 rounded hover:bg-botanical-forest-light"
          title="Zoom In"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => handleZoom(1.18)}
          className="p-1.5 rounded hover:bg-botanical-forest-light"
          title="Zoom Out"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setAutoRotate((v) => !v)}
          className="p-1.5 rounded hover:bg-botanical-forest-light"
          title={autoRotate ? "Pause Auto-Orbit" : "Resume Auto-Orbit"}
        >
          {autoRotate ? <Pause className="w-3.5 h-3.5 text-botanical-amber" /> : <Play className="w-3.5 h-3.5" />}
        </button>
        <button
          type="button"
          onClick={() => setFocusMode((v) => !v)}
          disabled={!selectedEntityId}
          className={`p-1.5 rounded transition-colors ${
            focusMode
              ? "bg-botanical-amber text-botanical-forest-deep"
              : "hover:bg-botanical-forest-light disabled:opacity-40"
          }`}
          title={selectedEntityId ? "Toggle Focus Mode (Selected Neighborhood)" : "Select a node first to enable Focus Mode"}
        >
          <Focus className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleResetCamera}
          className="p-1.5 rounded hover:bg-botanical-forest-light"
          title="Reset Camera & View"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Bottom Right Visual Encoding Legend */}
      <div className="hidden sm:flex absolute bottom-3 right-3 z-10 items-center gap-3 bg-botanical-forest-deep/85 backdrop-blur-sm px-2.5 py-1.5 rounded border border-botanical-forest-mid text-[10px] font-mono text-botanical-sage-light">
        <span className="flex items-center gap-1">
          <span className="w-3 h-0.5 bg-botanical-amber inline-block" /> Experimental (Grade A)
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-0.5 bg-botanical-sage inline-block opacity-70" /> Curated / Literature
        </span>
      </div>

      {hoveredNode && (
        <div className="absolute bottom-3 left-3 z-10 bg-botanical-forest/95 backdrop-blur-md border border-botanical-amber/50 px-3 py-1.5 rounded-md text-xs text-botanical-parchment shadow-lg pointer-events-none">
          <span className="text-[10px] font-mono text-botanical-amber block uppercase font-semibold">
            {hoveredNode.entity_type}
          </span>
          <span className="font-semibold text-botanical-parchment">{hoveredNode.label}</span>
        </div>
      )}
    </div>
  );
}
