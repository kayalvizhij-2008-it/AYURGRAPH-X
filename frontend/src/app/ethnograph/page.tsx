"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Network,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Info,
  X,
  Download,
  Search,
  ShieldAlert,
  Leaf,
  FlaskConical,
  Link2,
} from "lucide-react";
import cytoscape from "cytoscape";
import dynamic from "next/dynamic";
import { Scene3DErrorBoundary } from "@/components/3d/Scene3DErrorBoundary";
import {
  ETHNOGRAPH_SAMPLE_DATA,
  EthnoEdge,
  EthnoNode,
  SampleEvidenceClassification,
} from "@/data/ethnographSampleData";

const ScientificGraph3D = dynamic(() => import("@/components/3d/ScientificGraph3D"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[600px] flex flex-col items-center justify-center bg-botanical-forest-deep text-botanical-parchment rounded-xl">
      <div className="w-8 h-8 border-2 border-botanical-amber/30 border-t-botanical-amber rounded-full animate-spin" />
      <span className="text-xs font-mono text-botanical-sage-light mt-2">
        Initializing 3D Constellation...
      </span>
    </div>
  ),
});

const ENTITY_COLORS: Record<string, string> = {
  Plant: "#153A2A",
  PlantPart: "#5D7A68",
  TraditionalUse: "#4A5568",
  Compound: "#C8833E",
  Target: "#2B6CB0",
  Pathway: "#6B46C1",
  Disease: "#9B2C2C",
  EvidenceRecord: "#0F766E",
};

const CATEGORY_FILTERS = [
  { key: "ALL", label: "ALL" },
  { key: "Plant", label: "PLANT" },
  { key: "Compound", label: "COMPOUND" },
  { key: "Target", label: "TARGET" },
  { key: "Pathway", label: "PATHWAY" },
  { key: "Disease", label: "DISEASE" },
  { key: "TraditionalUse", label: "TRADITIONAL USE" },
];

const EVIDENCE_LEGEND: { label: SampleEvidenceClassification; badgeClass: string; desc: string }[] = [
  {
    label: "Traditional Knowledge",
    badgeClass: "bg-amber-100 text-amber-900 border-amber-300",
    desc: "Documented traditional-use information from Ayurveda, Siddha, Unani, or ethnobotanical texts (not clinical validation).",
  },
  {
    label: "Curated Database",
    badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-300",
    desc: "Illustrative curated relationship modeled after botanical and chemical database structures.",
  },
  {
    label: "Peer-Reviewed Literature",
    badgeClass: "bg-blue-100 text-blue-900 border-blue-300",
    desc: "Illustrative association derived from published preclinical biochemical or cellular literature.",
  },
  {
    label: "Computational Prediction",
    badgeClass: "bg-purple-100 text-purple-900 border-purple-300",
    desc: "In silico target docking or network pharmacology prediction awaiting experimental validation.",
  },
  {
    label: "Research Hypothesis",
    badgeClass: "bg-teal-100 text-teal-900 border-teal-300",
    desc: "Proposed preclinical research direction requiring controlled laboratory evaluation.",
  },
  {
    label: "Unverified Connection",
    badgeClass: "bg-slate-200 text-slate-800 border-slate-300",
    desc: "Preliminary or exploratory link not yet verified by controlled studies.",
  },
];

export default function EthnoGraphPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<cytoscape.Core | null>(null);

  const graphData = ETHNOGRAPH_SAMPLE_DATA;

  const [selectedEntity, setSelectedEntity] = useState<EthnoNode | null>(graphData.nodes[0]);
  const [selectedEdge, setSelectedEdge] = useState<EthnoEdge | null>(null);
  const [hoveredEdgeTooltip, setHoveredEdgeTooltip] = useState<EthnoEdge | null>(null);
  const [filterType, setFilterType] = useState<string>("ALL");
  const [nodeSearchQuery, setNodeSearchQuery] = useState("");
  const [searchStatus, setSearchStatus] = useState<string | null>(null);
  const [currentLayout, setCurrentLayout] = useState<string>("cose");
  const [viewDimension, setViewDimension] = useState<"2D" | "3D">("2D");

  const nodeMap = useMemo(() => {
    const map = new Map<string, EthnoNode>();
    graphData.nodes.forEach((n) => map.set(n.id, n));
    return map;
  }, [graphData.nodes]);

  const filteredStats = useMemo(() => {
    const visibleNodes = graphData.nodes.filter(
      (n) => filterType === "ALL" || n.entity_type === filterType
    );
    const validIds = new Set(visibleNodes.map((n) => n.id));
    const visibleEdges = graphData.edges.filter(
      (e) => validIds.has(e.source) && validIds.has(e.target)
    );
    return { visibleNodes, visibleEdges };
  }, [graphData, filterType]);

  // Connected neighbors & edges for the right inspector
  const selectedConnections = useMemo(() => {
    if (!selectedEntity) return [];
    return graphData.edges
      .filter((e) => e.source === selectedEntity.id || e.target === selectedEntity.id)
      .map((edge) => {
        const isOutgoing = edge.source === selectedEntity.id;
        const otherId = isOutgoing ? edge.target : edge.source;
        const otherNode = nodeMap.get(otherId);
        return {
          edge,
          direction: isOutgoing ? "outgoing" : "incoming",
          otherNode,
        };
      });
  }, [selectedEntity, graphData.edges, nodeMap]);

  // Relationship & Evidence summary counts for bottom section
  const relationshipSummary = useMemo(() => {
    const byClassification: Record<string, number> = {};
    const byType: Record<string, number> = {};
    graphData.edges.forEach((e) => {
      byClassification[e.evidence_classification] =
        (byClassification[e.evidence_classification] || 0) + 1;
      byType[e.relationship] = (byType[e.relationship] || 0) + 1;
    });
    return { byClassification, byType };
  }, [graphData.edges]);

  // Initialize & update Cytoscape 2D Graph synchronously from local static data
  useEffect(() => {
    if (viewDimension !== "2D" || !containerRef.current) return;

    const elements: cytoscape.ElementDefinition[] = [];
    const validNodeIds = new Set<string>();

    graphData.nodes.forEach((node) => {
      if (filterType !== "ALL" && node.entity_type !== filterType) return;
      validNodeIds.add(node.id);
      elements.push({
        data: {
          id: node.id,
          label: node.label,
          entity_type: node.entity_type,
          color: ENTITY_COLORS[node.entity_type] || "#4A5568",
          raw: node,
        },
      });
    });

    graphData.edges.forEach((edge) => {
      if (validNodeIds.has(edge.source) && validNodeIds.has(edge.target)) {
        elements.push({
          data: {
            id: edge.id,
            source: edge.source,
            target: edge.target,
            label: edge.relationship,
            raw: edge,
          },
        });
      }
    });

    const cy = cytoscape({
      container: containerRef.current,
      elements,
      style: [
        {
          selector: "node",
          style: {
            "background-color": "data(color)",
            label: "data(label)",
            "font-size": "10px",
            "font-weight": 600,
            color: "#151D19",
            "text-valign": "bottom",
            "text-margin-y": 5,
            "text-background-color": "#FBF9F4",
            "text-background-opacity": 0.9,
            "text-background-padding": "2px",
            "text-max-width": "110px",
            "text-wrap": "wrap",
            width: "34px",
            height: "34px",
            "border-width": 2,
            "border-color": "#FFFFFF",
          },
        },
        {
          selector: "node[entity_type='Plant']",
          style: {
            width: "44px",
            height: "44px",
            "border-width": 3,
            "border-color": "#C8833E",
          },
        },
        {
          selector: "node:selected, node.highlighted",
          style: {
            "border-width": 4,
            "border-color": "#C8833E",
            width: "48px",
            height: "48px",
            "z-index": 20,
          },
        },
        {
          selector: "node.neighbor",
          style: {
            "border-width": 3,
            "border-color": "#E59E53",
            opacity: 1,
            "z-index": 15,
          },
        },
        {
          selector: "node.dimmed",
          style: {
            opacity: 0.25,
          },
        },
        {
          selector: "edge",
          style: {
            width: 1.8,
            "line-color": "#94A39B",
            "target-arrow-color": "#94A39B",
            "target-arrow-shape": "triangle",
            "curve-style": "bezier",
            "font-size": "7px",
            label: "data(label)",
            color: "#3B5244",
            "text-background-color": "#FBF9F4",
            "text-background-opacity": 0.85,
            "text-background-padding": "1px",
          },
        },
        {
          selector: "edge.highlighted-edge, edge:selected",
          style: {
            width: 3,
            "line-color": "#C8833E",
            "target-arrow-color": "#C8833E",
            color: "#9E6024",
            opacity: 1,
            "z-index": 15,
          },
        },
        {
          selector: "edge.dimmed",
          style: {
            opacity: 0.15,
          },
        },
      ],
      layout: {
        name: currentLayout as any,
        idealEdgeLength: 110,
        nodeOverlap: 24,
        fit: true,
        padding: 36,
        randomize: false,
        animate: false,
      },
    });

    const applyHighlight = (targetNode: cytoscape.NodeSingular) => {
      cy.elements().removeClass("highlighted neighbor highlighted-edge dimmed");
      const neighborhood = targetNode.closedNeighborhood();
      cy.elements().not(neighborhood).addClass("dimmed");
      targetNode.addClass("highlighted");
      neighborhood.nodes().not(targetNode).addClass("neighbor");
      neighborhood.edges().addClass("highlighted-edge");
    };

    cy.on("tap", "node", (evt) => {
      const node = evt.target as cytoscape.NodeSingular;
      applyHighlight(node);
      setSelectedEntity(node.data("raw"));
      setSelectedEdge(null);
    });

    cy.on("tap", "edge", (evt) => {
      const edge = evt.target;
      cy.elements().removeClass("highlighted neighbor highlighted-edge dimmed");
      edge.addClass("highlighted-edge");
      setSelectedEdge(edge.data("raw"));
      setSelectedEntity(null);
    });

    cy.on("mouseover", "edge", (evt) => {
      setHoveredEdgeTooltip(evt.target.data("raw"));
    });
    cy.on("mouseout", "edge", () => {
      setHoveredEdgeTooltip(null);
    });

    cy.on("tap", (evt) => {
      if (evt.target === cy) {
        cy.elements().removeClass("highlighted neighbor highlighted-edge dimmed");
        setSelectedEntity(null);
        setSelectedEdge(null);
      }
    });

    cyRef.current = cy;
    cy.resize();
    cy.fit(undefined, 36);

    const handleResize = () => {
      cy.resize();
      cy.fit(undefined, 36);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      cy.destroy();
      cyRef.current = null;
    };
  }, [graphData, filterType, currentLayout, viewDimension]);

  const focusNodeInGraph = (node: EthnoNode) => {
    setSelectedEntity(node);
    setSelectedEdge(null);
    setSearchStatus(`Focused: ${node.label}${node.scientificName ? ` (${node.scientificName})` : ""}`);

    if (filterType !== "ALL" && filterType !== node.entity_type) {
      setFilterType("ALL");
    }

    if (viewDimension === "2D" && cyRef.current) {
      const cyNode = cyRef.current.getElementById(node.id);
      if (cyNode && cyNode.length > 0) {
        cyRef.current.elements().removeClass("highlighted neighbor highlighted-edge dimmed");
        const neighborhood = cyNode.closedNeighborhood();
        cyRef.current.elements().not(neighborhood).addClass("dimmed");
        cyNode.addClass("highlighted");
        neighborhood.nodes().not(cyNode).addClass("neighbor");
        neighborhood.edges().addClass("highlighted-edge");
        cyRef.current.animate({
          center: { eles: cyNode },
          zoom: 1.35,
          duration: 300,
        });
      }
    }
  };

  const handleNodeSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = nodeSearchQuery.toLowerCase().trim();
    if (!query) return;

    const hit = graphData.nodes.find((n) => {
      const hay = [
        n.label,
        n.scientificName || "",
        n.id,
        ...(Array.isArray(n.attributes?.common_names) ? n.attributes.common_names : []),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(query);
    });

    if (hit) {
      focusNodeInGraph(hit);
    } else {
      setSearchStatus(`No match found for "${nodeSearchQuery}". Try Turmeric, Withaferin A, NF-kB, or Brahmi.`);
    }
  };

  const handleZoomIn = () => cyRef.current?.zoom(cyRef.current.zoom() * 1.25);
  const handleZoomOut = () => cyRef.current?.zoom(cyRef.current.zoom() * 0.8);

  const handleResetGraph = () => {
    setFilterType("ALL");
    setNodeSearchQuery("");
    setSearchStatus(null);
    setSelectedEntity(graphData.nodes[0]);
    setSelectedEdge(null);
    if (cyRef.current) {
      cyRef.current.elements().removeClass("highlighted neighbor highlighted-edge dimmed");
      cyRef.current.layout({ name: currentLayout as any, fit: true, padding: 36, animate: false } as any).run();
      cyRef.current.fit(undefined, 36);
    }
  };

  const handleExportGraph = () => {
    const payload = {
      dataset_status: graphData.badge,
      exported_at: new Date().toISOString(),
      active_filter: filterType,
      node_count: filteredStats.visibleNodes.length,
      relationship_count: filteredStats.visibleEdges.length,
      nodes: filteredStats.visibleNodes,
      edges: filteredStats.visibleEdges,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ayurgraph_ethnograph_${filterType.toLowerCase()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const plantDirectory = useMemo(
    () => graphData.nodes.filter((n) => n.entity_type === "Plant"),
    [graphData.nodes]
  );
  const compoundDirectory = useMemo(
    () => graphData.nodes.filter((n) => n.entity_type === "Compound"),
    [graphData.nodes]
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* TOP HEADER */}
      <div className="p-6 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-botanical-forest/10 border border-botanical-forest/20 text-botanical-forest text-[11px] font-mono uppercase tracking-wider">
                <Network className="w-3.5 h-3.5" />
                <span>Module 1 — Knowledge Graph</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-amber-100 border border-amber-300 text-amber-900 text-[10px] font-mono font-bold uppercase tracking-wider">
                <ShieldAlert className="w-3 h-3" />
                <span>{graphData.badge}</span>
              </span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-botanical-forest">
              EthnoGraph Explorer
            </h1>
            <p className="text-xs text-botanical-charcoal-muted mt-1 max-w-2xl leading-relaxed">
              Explore connections between traditional medicine and molecular science.
            </p>
          </div>

          {/* Dataset Counts */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="px-3.5 py-2 rounded-lg bg-botanical-parchment border border-botanical-parchment-border text-center">
              <div className="text-lg font-serif font-bold text-botanical-forest">
                {graphData.nodes.length}
              </div>
              <div className="text-[10px] font-mono uppercase text-botanical-charcoal-muted">
                Total Nodes
              </div>
            </div>
            <div className="px-3.5 py-2 rounded-lg bg-botanical-parchment border border-botanical-parchment-border text-center">
              <div className="text-lg font-serif font-bold text-botanical-amber-deep">
                {graphData.edges.length}
              </div>
              <div className="text-[10px] font-mono uppercase text-botanical-charcoal-muted">
                Relationships
              </div>
            </div>
            <div className="px-3.5 py-2 rounded-lg bg-botanical-forest text-botanical-parchment text-left">
              <div className="text-[10px] font-mono uppercase text-botanical-amber font-semibold">
                Frontend Sample
              </div>
              <div className="text-xs font-medium">Instant Static Graph</div>
            </div>
          </div>
        </div>

        {/* Search, Locate, View Toggle, Reset & Export */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-botanical-parchment-border">
          <form onSubmit={handleNodeSearch} className="flex items-center gap-2 flex-1 min-w-[260px] max-w-md">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-botanical-charcoal-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={nodeSearchQuery}
                onChange={(e) => setNodeSearchQuery(e.target.value)}
                placeholder="Search Turmeric, Withaferin A, NF-kB, Brahmi..."
                className="w-full text-xs bg-botanical-parchment border border-botanical-parchment-border rounded-md pl-8 pr-3 py-2 outline-none focus:border-botanical-amber text-botanical-forest"
              />
            </div>
            <button
              type="submit"
              className="px-3.5 py-2 rounded-md bg-botanical-forest text-botanical-parchment text-xs font-medium hover:bg-botanical-forest-mid"
            >
              Locate
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            {/* 2D / 3D Toggle */}
            <div className="flex items-center gap-1 bg-botanical-forest/10 p-0.5 rounded-lg border border-botanical-forest/20">
              <button
                type="button"
                onClick={() => setViewDimension("2D")}
                className={`px-2.5 py-1.5 rounded text-xs font-medium transition-all ${
                  viewDimension === "2D"
                    ? "bg-botanical-forest text-botanical-parchment shadow-sm"
                    : "text-botanical-charcoal hover:text-botanical-forest"
                }`}
              >
                2D Graph
              </button>
              <button
                type="button"
                onClick={() => setViewDimension("3D")}
                className={`px-2.5 py-1.5 rounded text-xs font-medium transition-all ${
                  viewDimension === "3D"
                    ? "bg-botanical-forest text-botanical-parchment shadow-sm"
                    : "text-botanical-charcoal hover:text-botanical-forest"
                }`}
              >
                3D Constellation
              </button>
            </div>

            <button
              type="button"
              onClick={handleResetGraph}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-botanical-parchment border border-botanical-parchment-border text-xs font-medium text-botanical-forest hover:border-botanical-amber"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Graph</span>
            </button>

            <button
              type="button"
              onClick={handleExportGraph}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-botanical-amber text-botanical-forest-deep text-xs font-semibold hover:bg-botanical-amber-glow"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>
          </div>
        </div>

        {searchStatus && (
          <div className="text-[11px] font-mono text-botanical-amber-deep">{searchStatus}</div>
        )}
      </div>

      {/* Category Filters & Layout Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg bg-botanical-parchment-card border border-botanical-parchment-border text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-mono uppercase text-botanical-charcoal-muted mr-1">
            Filter:
          </span>
          {CATEGORY_FILTERS.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => setFilterType(cat.key)}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-all ${
                filterType === cat.key
                  ? "bg-botanical-forest text-botanical-parchment shadow-sm"
                  : "bg-botanical-parchment text-botanical-charcoal-muted hover:text-botanical-forest border border-botanical-parchment-border"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {viewDimension === "2D" && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-mono uppercase text-botanical-charcoal-muted mr-1">
              Layout:
            </span>
            {[
              { id: "cose", label: "CoSE Force" },
              { id: "concentric", label: "Concentric" },
              { id: "circle", label: "Circular" },
              { id: "breadthfirst", label: "Hierarchical" },
            ].map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setCurrentLayout(l.id)}
                className={`px-2 py-1 rounded text-[11px] font-mono transition-all ${
                  currentLayout === l.id
                    ? "bg-botanical-amber text-botanical-forest-deep font-semibold"
                    : "bg-botanical-parchment text-botanical-charcoal-muted border border-botanical-parchment-border"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* MAIN GRAPH + RIGHT INSPECTOR */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive Graph Canvas (8 cols) */}
        <div
          className="lg:col-span-8 bg-botanical-parchment-card rounded-xl border border-botanical-parchment-border overflow-hidden relative shadow-botanical flex flex-col"
          style={{ minHeight: "600px" }}
        >
          {viewDimension === "2D" ? (
            <>
              <div className="absolute top-3 left-3 z-10 text-[10px] font-mono bg-botanical-parchment/90 backdrop-blur-sm px-2.5 py-1 rounded border border-botanical-parchment-border text-botanical-forest">
                Showing {filteredStats.visibleNodes.length} nodes • {filteredStats.visibleEdges.length} relationships (Drag to Pan • Scroll to Zoom • Click Node)
              </div>

              <div className="absolute top-3 right-3 z-10 flex items-center gap-1 bg-botanical-parchment/90 backdrop-blur-sm p-1 rounded-md border border-botanical-parchment-border shadow-sm">
                <button
                  type="button"
                  onClick={handleZoomIn}
                  className="p-1.5 text-botanical-charcoal hover:bg-botanical-parchment-surface rounded"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleZoomOut}
                  className="p-1.5 text-botanical-charcoal hover:bg-botanical-parchment-surface rounded"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleResetGraph}
                  className="p-1.5 text-botanical-charcoal hover:bg-botanical-parchment-surface rounded"
                  title="Reset Graph View"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              {hoveredEdgeTooltip && (
                <div className="absolute top-12 left-3 z-10 max-w-sm bg-botanical-forest text-botanical-parchment px-3 py-2 rounded-md text-[11px] shadow-lg pointer-events-none">
                  <div className="font-mono text-[10px] text-botanical-amber">
                    {hoveredEdgeTooltip.relationship} • {hoveredEdgeTooltip.evidence_classification}
                  </div>
                  <div>{hoveredEdgeTooltip.description}</div>
                </div>
              )}

              <div className="absolute bottom-3 left-3 right-3 z-10 flex flex-wrap gap-2 bg-botanical-parchment/90 backdrop-blur-sm px-2.5 py-1.5 rounded-md border border-botanical-parchment-border text-[10px] font-mono shadow-sm">
                {Object.entries(ENTITY_COLORS).map(([type, color]) => (
                  <div key={type} className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
                    <span className="text-botanical-charcoal">{type}</span>
                  </div>
                ))}
              </div>

              <div
                ref={containerRef}
                className="w-full h-[600px] bg-parchment-grid"
                style={{ minHeight: "600px" }}
              />
            </>
          ) : (
            <div className="w-full h-[600px]">
              <Scene3DErrorBoundary fallbackTitle="3D Knowledge Constellation">
                <ScientificGraph3D
                  nodes={graphData.nodes}
                  edges={graphData.edges}
                  selectedEntityId={selectedEntity?.id}
                  filterType={filterType}
                  onSelectNode={(node) => {
                    setSelectedEntity(node);
                    setSelectedEdge(null);
                  }}
                  onSelectEdge={(edge) => {
                    setSelectedEdge(edge);
                    setSelectedEntity(null);
                  }}
                  onFallbackTo2D={() => setViewDimension("2D")}
                  className="w-full h-full"
                />
              </Scene3DErrorBoundary>
            </div>
          )}
        </div>

        {/* RIGHT INSPECTOR (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-5 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen min-h-[600px] flex flex-col justify-between">
            {selectedEntity ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between pb-3 border-b border-botanical-parchment-border gap-2">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-botanical-amber-deep font-semibold">
                      {selectedEntity.entity_type}
                    </span>
                    <h2 className="font-serif text-xl font-bold text-botanical-forest">
                      {selectedEntity.label}
                    </h2>
                    {selectedEntity.scientificName && (
                      <div className="font-serif italic text-xs text-botanical-charcoal-muted">
                        {selectedEntity.scientificName}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedEntity(null)}
                    className="text-botanical-charcoal-muted hover:text-botanical-charcoal"
                    aria-label="Clear selection"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="text-xs space-y-3">
                  <div className="p-3 rounded-lg bg-botanical-parchment border border-botanical-parchment-border">
                    <span className="text-[10px] font-mono uppercase text-botanical-charcoal-muted block mb-1">
                      Description
                    </span>
                    <p className="text-botanical-charcoal leading-relaxed">{selectedEntity.description}</p>
                  </div>

                  {/* Entity Attributes */}
                  {Object.keys(selectedEntity.attributes || {}).length > 0 && (
                    <div className="grid grid-cols-1 gap-1.5">
                      {Object.entries(selectedEntity.attributes).map(([k, v]) => (
                        <div
                          key={k}
                          className="p-2 rounded bg-botanical-parchment border border-botanical-parchment-border text-[11px] flex justify-between gap-2"
                        >
                          <span className="font-mono uppercase text-[10px] text-botanical-charcoal-muted">
                            {k.replace(/_/g, " ")}
                          </span>
                          <span className="font-medium text-botanical-forest text-right">
                            {Array.isArray(v) ? v.join(", ") : String(v)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Connected Entities & Relationships */}
                  <div className="space-y-2">
                    <div className="text-[10px] font-mono uppercase text-botanical-charcoal-muted font-semibold flex items-center justify-between">
                      <span>Connected Entities ({selectedConnections.length})</span>
                      <span>Click to Focus</span>
                    </div>
                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                      {selectedConnections.map(({ edge, direction, otherNode }) => (
                        <button
                          key={edge.id}
                          type="button"
                          onClick={() => otherNode && focusNodeInGraph(otherNode)}
                          className="w-full text-left p-2.5 rounded-lg bg-botanical-parchment border border-botanical-parchment-border hover:border-botanical-amber transition-colors space-y-1"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-semibold text-botanical-forest text-[11px]">
                              {direction === "outgoing" ? "→" : "←"} {otherNode?.label || edge.target}
                            </span>
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-botanical-parchment-surface text-botanical-amber-deep">
                              {edge.evidence_classification}
                            </span>
                          </div>
                          <div className="text-[10px] font-mono text-botanical-sage-dark">
                            {edge.relationship}
                          </div>
                          <p className="text-[11px] text-botanical-charcoal-muted leading-snug">
                            {edge.description}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Provenance & Research Notes */}
                  <div className="p-3 rounded-lg bg-botanical-parchment-surface border border-botanical-parchment-border space-y-1.5 text-[11px]">
                    <div>
                      <span className="font-mono text-[10px] uppercase text-botanical-charcoal-muted block">
                        Source / Provenance
                      </span>
                      <span className="font-medium text-botanical-forest">{selectedEntity.provenance}</span>
                    </div>
                    <div>
                      <span className="font-mono text-[10px] uppercase text-botanical-charcoal-muted block">
                        Research Notes
                      </span>
                      <span className="text-botanical-charcoal">{selectedEntity.researchNotes}</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : selectedEdge ? (
              <div className="space-y-4 text-xs">
                <div className="flex items-center justify-between pb-3 border-b border-botanical-parchment-border">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-botanical-amber-deep font-semibold">
                      Selected Relationship
                    </span>
                    <h3 className="font-serif text-lg font-bold text-botanical-forest">
                      {selectedEdge.relationship}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedEdge(null)}
                    className="text-botanical-charcoal-muted hover:text-botanical-charcoal"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-3 rounded bg-botanical-parchment border border-botanical-parchment-border">
                  <span className="text-[10px] font-mono text-botanical-charcoal-muted block">Path</span>
                  <span className="font-semibold text-botanical-forest">
                    {nodeMap.get(selectedEdge.source)?.label || selectedEdge.source} →{" "}
                    {nodeMap.get(selectedEdge.target)?.label || selectedEdge.target}
                  </span>
                </div>
                <div className="p-3 rounded bg-botanical-parchment border border-botanical-parchment-border">
                  <span className="text-[10px] font-mono text-botanical-charcoal-muted block">
                    Evidence Classification
                  </span>
                  <span className="font-semibold text-botanical-amber-deep">
                    {selectedEdge.evidence_classification}
                  </span>
                </div>
                <div className="p-3 rounded bg-botanical-parchment border border-botanical-parchment-border">
                  <span className="text-[10px] font-mono text-botanical-charcoal-muted block">
                    Relationship Description
                  </span>
                  <p className="text-botanical-charcoal mt-1 leading-relaxed">{selectedEdge.description}</p>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
                <Info className="w-8 h-8 text-botanical-sage mb-2 opacity-60" />
                <h4 className="font-serif text-sm font-semibold text-botanical-forest">
                  Graph Inspector Ready
                </h4>
                <p className="text-xs text-botanical-charcoal-muted mt-1 leading-relaxed">
                  Click any node or edge in the graph, or select a plant or phytochemical from the directory below.
                </p>
              </div>
            )}

            <div className="pt-3 mt-4 border-t border-botanical-parchment-border text-[10px] font-mono text-amber-800">
              {graphData.badge}
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM: PLANT DIRECTORY, PHYTOCHEMICAL DIRECTORY, RELATIONSHIP SUMMARY & LEGEND */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 10 Plants Directory */}
        <div className="p-6 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-botanical-parchment-border">
            <div className="flex items-center gap-2 font-serif text-base font-bold text-botanical-forest">
              <Leaf className="w-4 h-4 text-botanical-amber" />
              <span>Medicinal Plant Directory ({plantDirectory.length})</span>
            </div>
            <span className="text-[10px] font-mono text-botanical-charcoal-muted">Click to Locate</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {plantDirectory.map((plant) => (
              <button
                key={plant.id}
                type="button"
                onClick={() => focusNodeInGraph(plant)}
                className={`text-left p-2.5 rounded-lg border text-xs transition-all ${
                  selectedEntity?.id === plant.id
                    ? "bg-botanical-forest text-botanical-parchment border-botanical-amber"
                    : "bg-botanical-parchment border-botanical-parchment-border hover:border-botanical-amber"
                }`}
              >
                <div className="font-serif font-bold">{plant.label}</div>
                <div
                  className={`italic text-[11px] ${
                    selectedEntity?.id === plant.id
                      ? "text-botanical-sage-light"
                      : "text-botanical-charcoal-muted"
                  }`}
                >
                  {plant.scientificName}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* 14 Phytochemical Directory */}
        <div className="p-6 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-botanical-parchment-border">
            <div className="flex items-center gap-2 font-serif text-base font-bold text-botanical-forest">
              <FlaskConical className="w-4 h-4 text-botanical-amber" />
              <span>Phytochemical Directory ({compoundDirectory.length})</span>
            </div>
            <span className="text-[10px] font-mono text-botanical-charcoal-muted">Click to Locate</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {compoundDirectory.map((cmp) => (
              <button
                key={cmp.id}
                type="button"
                onClick={() => focusNodeInGraph(cmp)}
                className={`px-3 py-1.5 rounded-md border text-xs font-medium transition-all ${
                  selectedEntity?.id === cmp.id
                    ? "bg-botanical-amber text-botanical-forest-deep border-botanical-amber font-bold"
                    : "bg-botanical-parchment border-botanical-parchment-border text-botanical-forest hover:border-botanical-amber"
                }`}
              >
                {cmp.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Relationship Summary & Evidence Classification Legend */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 p-6 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen space-y-3">
          <div className="flex items-center gap-2 font-serif text-base font-bold text-botanical-forest pb-2 border-b border-botanical-parchment-border">
            <Link2 className="w-4 h-4 text-botanical-amber" />
            <span>Relationship Summary ({graphData.edges.length} Total)</span>
          </div>
          <div className="space-y-1.5 text-xs">
            {Object.entries(relationshipSummary.byType).map(([rel, count]) => (
              <div
                key={rel}
                className="flex items-center justify-between px-2.5 py-1.5 rounded bg-botanical-parchment border border-botanical-parchment-border font-mono text-[11px]"
              >
                <span className="text-botanical-forest">{rel}</span>
                <span className="font-bold text-botanical-amber-deep">{count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 p-6 rounded-xl bg-botanical-parchment-card border border-botanical-parchment-border shadow-specimen space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-botanical-parchment-border">
            <h3 className="font-serif text-base font-bold text-botanical-forest">
              Evidence Classification Legend (Illustrative Sample)
            </h3>
            <span className="text-[10px] font-mono text-amber-800">Not Clinically Validated</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            {EVIDENCE_LEGEND.map((item) => (
              <div
                key={item.label}
                className="p-3 rounded-lg bg-botanical-parchment border border-botanical-parchment-border space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded border font-semibold ${item.badgeClass}`}>
                    {item.label}
                  </span>
                  <span className="font-mono text-[11px] text-botanical-charcoal-muted">
                    {relationshipSummary.byClassification[item.label] || 0} edges
                  </span>
                </div>
                <p className="text-[11px] text-botanical-charcoal-muted leading-snug">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
