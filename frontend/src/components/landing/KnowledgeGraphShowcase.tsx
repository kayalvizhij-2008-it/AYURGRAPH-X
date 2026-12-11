"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import cytoscape from "cytoscape";
import {
  Network,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ArrowRight,
  ExternalLink,
  Info,
} from "lucide-react";
import { API_BASE } from "@/lib/api";
import { FALLBACK_GRAPH, IntegrationStatus } from "@/lib/landingData";

const ENTITY_STYLES: Record<string, { color: string; label: string }> = {
  TraditionalUse: { color: "#A7B5AA", label: "Traditional Use" },
  Plant: { color: "#34A853", label: "Medicinal Plant" },
  PlantPart: { color: "#5D7A68", label: "Plant Part" },
  Compound: { color: "#C8833E", label: "Phytochemical" },
  Target: { color: "#E59E53", label: "Molecular Target" },
  Pathway: { color: "#8BA794", label: "Biological Pathway" },
  Disease: { color: "#D97757", label: "Disease Evidence" },
};

const FILTER_TYPES = ["ALL", "Plant", "Compound", "Target", "Pathway", "Disease"];

interface GraphNodeData {
  id: string;
  label: string;
  entity_type: string;
  attributes?: Record<string, string | number | string[] | undefined>;
}

interface GraphEdgeData {
  id: string;
  source: string;
  target: string;
  relationship: string;
  evidence_grade?: string;
  evidence_id?: string;
}

interface GraphPayload {
  nodes: GraphNodeData[];
  edges: GraphEdgeData[];
}

export default function KnowledgeGraphShowcase() {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<cytoscape.Core | null>(null);

  const [graphData, setGraphData] = useState<GraphPayload>(FALLBACK_GRAPH);
  const [dataStatus, setDataStatus] = useState<IntegrationStatus>("VERIFIED SAMPLE");
  const [filterType, setFilterType] = useState<string>("ALL");
  const [selectedNode, setSelectedNode] = useState<GraphNodeData | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<GraphEdgeData | null>(null);
  const [connectedSummary, setConnectedSummary] = useState<string[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_BASE}/graph`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.nodes) && data.nodes.length > 0) {
          setGraphData(data);
          setDataStatus("LIVE");
        }
      })
      .catch(() => {
        setDataStatus("VERIFIED SAMPLE");
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!containerRef.current || !graphData) return;

    const elements: cytoscape.ElementDefinition[] = [];
    const validIds = new Set<string>();

    // Show rich focused subset when unfiltered or full filtered slice
    graphData.nodes.forEach((n: GraphNodeData) => {
      if (filterType !== "ALL" && n.entity_type !== filterType) return;
      validIds.add(n.id);
      elements.push({
        data: {
          id: n.id,
          label: n.label,
          entity_type: n.entity_type,
          color: ENTITY_STYLES[n.entity_type]?.color || "#8BA794",
          raw: n,
        },
      });
    });

    graphData.edges.forEach((e: GraphEdgeData) => {
      if (validIds.has(e.source) && validIds.has(e.target)) {
        elements.push({
          data: {
            id: e.id,
            source: e.source,
            target: e.target,
            label: e.relationship,
            raw: e,
          },
        });
      }
    });

    const cy = cytoscape({
      container: containerRef.current,
      elements,
      minZoom: 0.45,
      maxZoom: 2.5,
      wheelSensitivity: 0.25,
      style: [
        {
          selector: "node",
          style: {
            "background-color": "data(color)",
            label: "data(label)",
            "font-size": "9px",
            "font-family": "IBM Plex Mono, monospace",
            color: "#F7F5EE",
            "text-valign": "bottom",
            "text-margin-y": 6,
            "text-background-color": "#091A13",
            "text-background-opacity": 0.85,
            "text-background-padding": "2px",
            "text-wrap": "ellipsis",
            "text-max-width": "110px",
            width: "26px",
            height: "26px",
            "border-width": 1.5,
            "border-color": "#F7F5EE",
            "border-opacity": 0.45,
          },
        },
        {
          selector: "edge",
          style: {
            width: 1.35,
            "line-color": "#5D7A68",
            "line-opacity": 0.65,
            "target-arrow-color": "#8BA794",
            "target-arrow-shape": "triangle",
            "arrow-scale": 0.8,
            "curve-style": "bezier",
            label: "data(label)",
            "font-size": "7.5px",
            "font-family": "IBM Plex Mono, monospace",
            color: "#A7B5AA",
            "text-rotation": "autorotate",
            "text-background-color": "#091A13",
            "text-background-opacity": 0.78,
            "text-background-padding": "1px",
          },
        },
        {
          selector: ".dimmed",
          style: {
            opacity: 0.18,
          },
        },
        {
          selector: ".highlighted",
          style: {
            "border-width": 3,
            "border-color": "#C8833E",
            "border-opacity": 1,
            "line-color": "#C8833E",
            "target-arrow-color": "#C8833E",
            "line-opacity": 1,
            width: 2.2,
          },
        },
        {
          selector: "node.highlighted",
          style: {
            width: "34px",
            height: "34px",
          },
        },
      ],
      layout: {
        name: filterType === "ALL" ? "cose" : "concentric",
        idealEdgeLength: 105,
        nodeOverlap: 24,
        fit: true,
        padding: 36,
        animate: false,
      } as cytoscape.LayoutOptions,
    });

    const applyHighlight = (targetNode: cytoscape.NodeSingular) => {
      const neighborhood = targetNode.closedNeighborhood();
      cy.batch(() => {
        cy.elements().removeClass("highlighted dimmed");
        cy.elements().not(neighborhood).addClass("dimmed");
        neighborhood.addClass("highlighted");
      });
      const neighbors = targetNode
        .neighborhood("node")
        .map((n) => `${n.data("entity_type")}: ${n.data("label")}`);
      setConnectedSummary(neighbors);
    };

    cy.on("tap", "node", (evt) => {
      const node = evt.target;
      applyHighlight(node);
      setSelectedNode(node.data("raw"));
      setSelectedEdge(null);
    });

    cy.on("tap", "edge", (evt) => {
      const edge = evt.target;
      cy.batch(() => {
        cy.elements().removeClass("highlighted dimmed");
        cy.elements().not(edge.connectedNodes().union(edge)).addClass("dimmed");
        edge.addClass("highlighted");
        edge.connectedNodes().addClass("highlighted");
      });
      setSelectedEdge(edge.data("raw"));
      setSelectedNode(null);
      setConnectedSummary([]);
    });

    cy.on("tap", (evt) => {
      if (evt.target === cy) {
        cy.elements().removeClass("highlighted dimmed");
        setSelectedNode(null);
        setSelectedEdge(null);
        setConnectedSummary([]);
      }
    });

    // Pre-highlight Withaferin A on initial ALL view for instant clarity
    const defaultNode = cy.getElementById("CMP_001");
    if (defaultNode && defaultNode.length > 0 && filterType === "ALL") {
      applyHighlight(defaultNode);
      setSelectedNode(defaultNode.data("raw"));
    } else {
      setSelectedNode(null);
      setConnectedSummary([]);
    }

    cyRef.current = cy;

    return () => {
      cy.destroy();
      cyRef.current = null;
    };
  }, [graphData, filterType]);

  const handleZoomIn = () => {
    if (!cyRef.current) return;
    cyRef.current.zoom({
      level: cyRef.current.zoom() * 1.25,
      renderedPosition: {
        x: cyRef.current.width() / 2,
        y: cyRef.current.height() / 2,
      },
    });
  };

  const handleZoomOut = () => {
    if (!cyRef.current) return;
    cyRef.current.zoom({
      level: cyRef.current.zoom() * 0.8,
      renderedPosition: {
        x: cyRef.current.width() / 2,
        y: cyRef.current.height() / 2,
      },
    });
  };

  const handleReset = () => {
    if (!cyRef.current) return;
    cyRef.current.elements().removeClass("highlighted dimmed");
    cyRef.current.layout({ name: filterType === "ALL" ? "cose" : "concentric", fit: true, padding: 36 } as cytoscape.LayoutOptions).run();
    setSelectedNode(null);
    setSelectedEdge(null);
    setConnectedSummary([]);
  };

  const sourceRecordHref = useMemo(() => {
    if (!selectedNode) return "/ethnograph";
    if (selectedNode.entity_type === "Plant") return `/plants/${selectedNode.id}`;
    if (selectedNode.entity_type === "Compound") return `/phytodiscover?compound=${selectedNode.id}`;
    if (selectedNode.entity_type === "Target") return `/targets/${selectedNode.id}`;
    return "/ethnograph";
  }, [selectedNode]);

  return (
    <section
      id="knowledge-graph"
      className="bg-[#0E281D] text-[#F7F5EE] py-20 sm:py-28 border-t border-[#8BA794]/15"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Heading Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-4">
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C8833E]">
              INTERACTIVE BIOLOGICAL NETWORK
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#F7F5EE] leading-[1.08]">
              See the science behind every connection.
            </h2>
            <p className="text-sm text-[#A7B5AA] leading-relaxed">
              Rendered live with Cytoscape.js. Click any node or edge to isolate its neighborhood, inspect provenance metadata, or jump directly to the underlying scientific record.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-[10px] px-2.5 py-1.5 rounded bg-[#091A13] border border-[#8BA794]/25 text-[#8BA794]">
              {dataStatus} • {graphData?.nodes?.length || 0} Nodes / {graphData?.edges?.length || 0} Edges
            </span>
            <Link
              href="/ethnograph"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C8833E] hover:bg-[#D9924C] text-[#091A13] font-semibold text-xs tracking-wide transition-colors"
            >
              <Network className="w-4 h-4" />
              <span>EXPLORE ETHNOGRAPH</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Entity Filter Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-[#091A13] border border-[#8BA794]/20">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#A7B5AA] px-2">
              Filter Entity:
            </span>
            {FILTER_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setFilterType(type)}
                className={`px-3 py-1.5 rounded-lg font-mono text-[11px] transition-colors ${
                  filterType === type
                    ? "bg-[#C8833E] text-[#091A13] font-semibold"
                    : "bg-[#0E281D] text-[#A7B5AA] hover:text-[#F7F5EE] border border-[#8BA794]/20"
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleZoomIn}
              className="p-2 rounded-lg bg-[#0E281D] border border-[#8BA794]/20 text-[#F7F5EE] hover:border-[#C8833E]"
              aria-label="Zoom in knowledge graph"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleZoomOut}
              className="p-2 rounded-lg bg-[#0E281D] border border-[#8BA794]/20 text-[#F7F5EE] hover:border-[#C8833E]"
              aria-label="Zoom out knowledge graph"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0E281D] border border-[#8BA794]/20 text-xs text-[#A7B5AA] hover:text-[#F7F5EE] hover:border-[#C8833E]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Graph</span>
            </button>
          </div>
        </div>

        {/* Cytoscape Canvas + Evidence Metadata Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 relative rounded-2xl bg-[#091A13] border border-[#8BA794]/25 overflow-hidden min-h-[460px] sm:min-h-[520px]">
            <div className="absolute inset-0 bg-dark-grid opacity-30 pointer-events-none" />
            <div ref={containerRef} className="w-full h-[460px] sm:h-[520px]" />

            {/* Legend */}
            <div className="absolute bottom-3 left-3 right-3 sm:right-auto flex flex-wrap gap-x-3 gap-y-1.5 px-3 py-2 rounded-lg bg-[#0E281D]/90 backdrop-blur-sm border border-[#8BA794]/20 text-[10px] font-mono pointer-events-none">
              {Object.entries(ENTITY_STYLES).map(([key, meta]) => (
                <div key={key} className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: meta.color }} />
                  <span className="text-[#A7B5AA]">{meta.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Evidence Metadata Inspector */}
          <div className="lg:col-span-4 rounded-2xl bg-[#FBF9F4] text-[#151D19] border border-[#DFD5C0] p-6 flex flex-col justify-between gap-5">
            {selectedNode ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#DFD5C0]">
                  <span className="font-mono text-[10px] uppercase tracking-wider px-2.5 py-1 rounded bg-[#0E281D] text-[#C8833E] font-semibold">
                    {selectedNode.entity_type}
                  </span>
                  <span className="font-mono text-[10px] text-[#5A6560]">{selectedNode.id}</span>
                </div>

                <div>
                  <h3 className="font-serif text-2xl font-semibold text-[#0E281D]">
                    {selectedNode.label}
                  </h3>
                  <p className="text-xs text-[#5A6560] mt-1">
                    Highlighted 1-hop evidence neighborhood ({connectedSummary.length} connected nodes).
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#5A6560]">
                    Node Attributes
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {Object.entries(selectedNode.attributes || {})
                      .filter(([k]) => !["label", "entity_type"].includes(k))
                      .slice(0, 5)
                      .map(([k, v]) => (
                        <div
                          key={k}
                          className="p-2.5 rounded-lg bg-[#F5F0E6] border border-[#DFD5C0] flex items-center justify-between gap-2 text-xs"
                        >
                          <span className="font-mono text-[10px] uppercase text-[#5A6560]">
                            {k.replace(/_/g, " ")}
                          </span>
                          <span className="font-medium text-[#0E281D] text-right truncate">
                            {Array.isArray(v) ? v.join(", ") : String(v)}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>

                {connectedSummary.length > 0 && (
                  <div className="space-y-2">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#5A6560]">
                      Connected Entities
                    </div>
                    <div className="max-h-32 overflow-y-auto space-y-1.5 pr-1">
                      {connectedSummary.map((item, i) => (
                        <div
                          key={i}
                          className="text-[11px] font-mono px-2.5 py-1.5 rounded bg-[#F5F0E6] border border-[#DFD5C0] text-[#232D28]"
                        >
                          {item}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : selectedEdge ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#DFD5C0]">
                  <span className="font-mono text-[10px] uppercase tracking-wider px-2.5 py-1 rounded bg-[#0E281D] text-[#C8833E] font-semibold">
                    Relationship Edge
                  </span>
                  <span className="font-mono text-[10px] text-[#5D7A68]">
                    Grade {selectedEdge.evidence_grade || "B"}
                  </span>
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#0E281D]">
                  {selectedEdge.relationship}
                </h3>
                <div className="p-3 rounded-lg bg-[#F5F0E6] border border-[#DFD5C0] text-xs space-y-1 font-mono">
                  <div>Source ID: {selectedEdge.source}</div>
                  <div>Target ID: {selectedEdge.target}</div>
                  {selectedEdge.evidence_id && (
                    <div className="text-[#9E6024]">Evidence Ref: {selectedEdge.evidence_id}</div>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-3 py-6">
                <div className="w-10 h-10 rounded-xl bg-[#F5F0E6] border border-[#DFD5C0] flex items-center justify-center text-[#C8833E]">
                  <Info className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-2xl font-semibold text-[#0E281D]">
                  Select a node or edge
                </h3>
                <p className="text-xs text-[#5A6560] leading-relaxed">
                  Click any botanical taxon, phytochemical, molecular target, pathway, or disease node in the Cytoscape graph to highlight its verified connections and evidence provenance.
                </p>
              </div>
            )}

            <div className="pt-4 border-t border-[#DFD5C0] flex flex-col gap-2">
              <Link
                href={sourceRecordHref}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0E281D] hover:bg-[#153A2A] text-[#FBF9F4] text-xs font-semibold transition-colors"
              >
                <span>Open Source Record</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#C8833E]" />
              </Link>
              <div className="text-[10px] font-mono text-[#5A6560] text-center">
                Every edge tracks origin &amp; confidence grade
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
