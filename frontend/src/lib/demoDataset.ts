import rawSnapshot from "./demoSnapshot.json";

interface SnapshotPlant {
  id: string;
  scientific_name: string;
  family: string;
  common_names: string[];
  traditional_names: { language: string; name: string }[];
  synonyms: { name: string; status: string }[];
  plant_parts: string[];
  compound_ids?: string[];
  conservation?: { status_code: string; status_label: string };
  [key: string]: unknown;
}

interface SnapshotCompound {
  id: string;
  name: string;
  pubchem_cid?: number;
  chembl_id?: string | null;
  chemical_class?: string;
  canonical_smiles?: string;
  plant_sources?: string[];
  bioactivities?: {
    target_id: string;
    target_name: string;
    assay_type?: string;
    activity_type?: string;
    activity_value?: number | null;
    activity_unit?: string | null;
    is_experimental?: boolean;
  }[];
  [key: string]: unknown;
}

interface SnapshotTarget {
  id: string;
  gene_symbol: string;
  full_name: string;
  uniprot_id?: string;
  chembl_target_id?: string;
  associated_diseases?: { disease_id: string; name: string }[];
  [key: string]: unknown;
}

interface SnapshotPathway {
  id: string;
  name: string;
  database?: string;
  external_id?: string;
  target_ids?: string[];
  [key: string]: unknown;
}

interface SnapshotDisease {
  id: string;
  name: string;
  therapeutic_area?: string;
  [key: string]: unknown;
}

interface SnapshotFormulation {
  id: string;
  name: string;
  traditional_system: string;
  reference_text: string;
  traditional_indications: string[];
  ingredients: {
    plant_id: string;
    scientific_name: string;
    plant_part: string;
    proportion: string;
  }[];
  compound_count: number;
  shared_compounds: string[];
}

interface SnapshotSnippet {
  id: string;
  title: string;
  authors: string;
  journal: string;
  publication_year: number;
  pmid: string;
  doi?: string;
  abstract: string;
  extracted_entities: {
    plants: string[];
    compounds: string[];
    targets: string[];
    diseases: string[];
  };
  verification_status: string;
  annotated_by: string;
}

interface SnapshotGraph {
  nodes: { data: { id: string; label?: string; type?: string; [key: string]: unknown } }[];
  edges: { data: { id?: string; source: string; target: string; [key: string]: unknown } }[];
  stats?: Record<string, unknown>;
}

const snap = rawSnapshot as unknown as {
  root: Record<string, unknown>;
  plants: SnapshotPlant[];
  plantCompounds: Record<string, SnapshotCompound[]>;
  plantTaxonomy: Record<string, Record<string, unknown>>;
  compounds: SnapshotCompound[];
  compoundBioactivity: Record<string, Record<string, unknown>>;
  targets: SnapshotTarget[];
  pathways: SnapshotPathway[];
  diseases: SnapshotDisease[];
  graph: SnapshotGraph;
  pathwaysExplorer: Record<string, Record<string, unknown>>;
  formulations: SnapshotFormulation[];
  formulationAnalysis: Record<string, Record<string, unknown>>;
  biodiversity: Record<string, Record<string, unknown>>;
  evidence: Record<string, unknown>[];
  evidenceStats: Record<string, unknown>;
  hypotheses: {
    id: string;
    plant_id: string;
    plant_name: string;
    compound_id: string;
    compound_name: string;
    target_id: string;
    target_name: string;
    disease_id: string;
    disease_name: string;
    [key: string]: unknown;
  }[];
  dossiers: Record<string, Record<string, unknown>>;
  snippets: SnapshotSnippet[];
  copilotGaps: { gaps: Record<string, unknown>[] };
  copilotSamples: Record<string, Record<string, unknown>>;
};

// Session-local stateful copies so Accept/Reject/Correct and custom formulations persist seamlessly
let runtimeSnippets: SnapshotSnippet[] | null = null;
let runtimeFormulations: SnapshotFormulation[] | null = null;

function getSnippets(): SnapshotSnippet[] {
  if (!runtimeSnippets) {
    try {
      const cached = typeof window !== "undefined" ? window.sessionStorage.getItem("ayur_demo_snippets") : null;
      runtimeSnippets = cached ? (JSON.parse(cached) as SnapshotSnippet[]) : [...snap.snippets];
    } catch {
      runtimeSnippets = [...snap.snippets];
    }
  }
  return runtimeSnippets;
}

function saveSnippets(next: SnapshotSnippet[]) {
  runtimeSnippets = next;
  try {
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem("ayur_demo_snippets", JSON.stringify(next));
    }
  } catch {
    // Ignore sessionStorage failures
  }
}

function getFormulations(): SnapshotFormulation[] {
  if (!runtimeFormulations) {
    runtimeFormulations = [...snap.formulations];
  }
  return runtimeFormulations;
}

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json",
      "X-AyurGraph-Source": "DEMO_DATA",
    },
  });
}

function textResponse(body: string, contentType = "text/markdown; charset=utf-8", status = 200): Response {
  return new Response(body, {
    status,
    headers: {
      "Content-Type": contentType,
      "X-AyurGraph-Source": "DEMO_DATA",
    },
  });
}

function extractJsonBody(options?: RequestInit): Record<string, unknown> {
  if (!options?.body || typeof options.body !== "string") return {};
  try {
    return JSON.parse(options.body) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export function resolveDemoFallbackResponse(urlString: string, options?: RequestInit): Response {
  let pathname = urlString;
  let searchParams = new URLSearchParams();
  try {
    const u = new URL(urlString, "http://127.0.0.1");
    pathname = u.pathname;
    searchParams = u.searchParams;
  } catch {
    const qIdx = urlString.indexOf("?");
    if (qIdx >= 0) {
      pathname = urlString.slice(0, qIdx);
      searchParams = new URLSearchParams(urlString.slice(qIdx + 1));
    }
  }

  const method = (options?.method || "GET").toUpperCase();
  const apiPath = pathname.startsWith("/api/v1") ? pathname.slice(7) || "/" : pathname;

  // Root / Health
  if (pathname === "/" || pathname === "/health") {
    return jsonResponse({
      ...(snap.root || {}),
      mode: "DEMO_DATA",
      status: "operational_demo",
    });
  }

  // Plants
  if (apiPath === "/plants") {
    const family = searchParams.get("family");
    const items = family
      ? snap.plants.filter((p) => p.family.toLowerCase() === family.toLowerCase())
      : snap.plants;
    return jsonResponse(items);
  }

  if (apiPath === "/plants/compare") {
    const idA = searchParams.get("plant_a") || "PLANT_001";
    const idB = searchParams.get("plant_b") || "PLANT_002";
    const a = snap.plants.find((p) => p.id.toLowerCase() === idA.toLowerCase()) || snap.plants[0];
    const b = snap.plants.find((p) => p.id.toLowerCase() === idB.toLowerCase()) || snap.plants[1];
    const cmpsA = snap.plantCompounds[a.id] || [];
    const cmpsB = snap.plantCompounds[b.id] || [];
    const targetsA = Array.from(new Set(cmpsA.flatMap((c) => (c.bioactivities || []).map((act) => act.target_name))));
    const targetsB = Array.from(new Set(cmpsB.flatMap((c) => (c.bioactivities || []).map((act) => act.target_name))));
    const sharedTargets = targetsA.filter((t) => targetsB.includes(t));
    const classesA = Array.from(new Set(cmpsA.map((c) => c.chemical_class).filter(Boolean) as string[]));
    const classesB = Array.from(new Set(cmpsB.map((c) => c.chemical_class).filter(Boolean) as string[]));
    return jsonResponse({
      plant_a: { profile: a, compounds: cmpsA, targets: targetsA },
      plant_b: { profile: b, compounds: cmpsB, targets: targetsB },
      shared_targets: sharedTargets,
      shared_chemical_classes: classesA.filter((cls) => classesB.includes(cls)),
      comparison_note:
        "DEMO DATA • Side-by-side comparison reflects demonstration records only; shared targets do not imply clinical equivalence.",
    });
  }

  const plantCompoundsMatch = apiPath.match(/^\/plants\/([^/]+)\/compounds$/);
  if (plantCompoundsMatch) {
    const pid = decodeURIComponent(plantCompoundsMatch[1]);
    return jsonResponse(snap.plantCompounds[pid] || snap.compounds.filter((c) => c.plant_sources?.includes(pid)));
  }

  const plantTaxMatch = apiPath.match(/^\/plants\/([^/]+)\/taxonomy$/);
  if (plantTaxMatch) {
    const pid = decodeURIComponent(plantTaxMatch[1]);
    return jsonResponse(snap.plantTaxonomy[pid] || { plant_id: pid, source_state: "DEMO_DATA" });
  }

  const plantIdMatch = apiPath.match(/^\/plants\/([^/]+)$/);
  if (plantIdMatch) {
    const pid = decodeURIComponent(plantIdMatch[1]).toLowerCase();
    const found =
      snap.plants.find(
        (p) =>
          p.id.toLowerCase() === pid ||
          p.scientific_name.toLowerCase() === pid ||
          p.common_names.some((c) => c.toLowerCase() === pid)
      ) || snap.plants[0];
    return jsonResponse(found);
  }

  // Compounds
  if (apiPath === "/compounds") {
    const cls = searchParams.get("chemical_class");
    const items = cls
      ? snap.compounds.filter((c) => c.chemical_class?.toLowerCase().includes(cls.toLowerCase()))
      : snap.compounds;
    return jsonResponse(items);
  }

  const cmpBioMatch = apiPath.match(/^\/compounds\/([^/]+)\/bioactivity$/);
  if (cmpBioMatch) {
    const cid = decodeURIComponent(cmpBioMatch[1]);
    return jsonResponse(snap.compoundBioactivity[cid] || { compound_id: cid, curated_bioactivities: [], pubchem_live: { source_state: "DEMO_DATA" } });
  }

  const cmpIdMatch = apiPath.match(/^\/compounds\/([^/]+)$/);
  if (cmpIdMatch) {
    const cid = decodeURIComponent(cmpIdMatch[1]).toLowerCase();
    const found =
      snap.compounds.find((c) => c.id.toLowerCase() === cid || c.name.toLowerCase() === cid) || snap.compounds[0];
    return jsonResponse(found);
  }

  // Targets, Pathways, Diseases
  if (apiPath === "/targets") return jsonResponse(snap.targets);
  const tgtMatch = apiPath.match(/^\/targets\/([^/]+)$/);
  if (tgtMatch) {
    const tid = decodeURIComponent(tgtMatch[1]).toLowerCase();
    const found =
      snap.targets.find((t) => t.id.toLowerCase() === tid || t.gene_symbol.toLowerCase() === tid) || snap.targets[0];
    return jsonResponse(found);
  }
  if (apiPath === "/pathways") return jsonResponse(snap.pathways);
  if (apiPath === "/pathways/diseases" || apiPath === "/diseases") return jsonResponse(snap.diseases);

  // Knowledge Graph & Subgraphs & 8-Stage Pathway
  if (apiPath === "/graph") return jsonResponse(snap.graph);

  const subMatch = apiPath.match(/^\/graph\/subgraph\/([^/]+)$/);
  if (subMatch) {
    const center = decodeURIComponent(subMatch[1]);
    const depth = Math.min(3, Math.max(1, Number(searchParams.get("depth") || 1)));
    const includedIds = new Set<string>([center]);
    for (let d = 0; d < depth; d++) {
      const frontier = Array.from(includedIds);
      for (const e of snap.graph.edges) {
        if (frontier.includes(e.data.source)) includedIds.add(e.data.target);
        if (frontier.includes(e.data.target)) includedIds.add(e.data.source);
      }
    }
    const nodes = snap.graph.nodes.filter((n) => includedIds.has(n.data.id));
    const edges = snap.graph.edges.filter((e) => includedIds.has(e.data.source) && includedIds.has(e.data.target));
    return jsonResponse({ nodes, edges, stats: { node_count: nodes.length, edge_count: edges.length, mode: "DEMO_DATA" } });
  }

  if (apiPath === "/graph/pathway") {
    const pid = searchParams.get("plant_id") || "PLANT_001";
    const did = searchParams.get("disease_id") || "DIS_001";
    const exact = snap.pathwaysExplorer[`${pid}__${did}`];
    if (exact) return jsonResponse(exact);
    const samePlantKey = Object.keys(snap.pathwaysExplorer).find((k) => k.startsWith(`${pid}__`));
    const fallback = (samePlantKey && snap.pathwaysExplorer[samePlantKey]) || Object.values(snap.pathwaysExplorer)[0];
    return jsonResponse(fallback);
  }

  // Formulations
  if (apiPath === "/formulations" && method === "POST") {
    const body = extractJsonBody(options);
    const plantIds = Array.isArray(body.plant_ids) ? (body.plant_ids as string[]) : ["PLANT_001", "PLANT_002"];
    const pickedPlants = plantIds
      .map((pid) => snap.plants.find((p) => p.id === pid))
      .filter((p): p is SnapshotPlant => Boolean(p));
    const newId = `FORM_CUSTOM_${getFormulations().length + 1}`;
    const newForm: SnapshotFormulation = {
      id: newId,
      name: String(body.name || "Custom Research Formulation"),
      traditional_system: String(body.traditional_system || "Ayurveda / Research Formulation"),
      reference_text: String(body.reference_text || "Preclinical Demo Protocol"),
      traditional_indications: Array.isArray(body.traditional_indications)
        ? (body.traditional_indications as string[])
        : ["Preclinical Hypothesis Exploration"],
      ingredients: pickedPlants.map((p) => ({
        plant_id: p.id,
        scientific_name: p.scientific_name,
        plant_part: p.plant_parts?.[0] || "Whole Plant",
        proportion: "1 part",
      })),
      compound_count: pickedPlants.reduce((acc, p) => acc + (snap.plantCompounds[p.id]?.length || 1), 0),
      shared_compounds: pickedPlants.flatMap((p) => (snap.plantCompounds[p.id] || []).slice(0, 2).map((c) => c.name)),
    };
    runtimeFormulations = [...getFormulations(), newForm];
    return jsonResponse(newForm);
  }

  if (apiPath === "/formulations") return jsonResponse(getFormulations());

  const formAnalysisMatch = apiPath.match(/^\/formulations\/([^/]+)\/analysis$/);
  if (formAnalysisMatch) {
    const fid = decodeURIComponent(formAnalysisMatch[1]);
    if (snap.formulationAnalysis[fid]) return jsonResponse(snap.formulationAnalysis[fid]);
    const form = getFormulations().find((f) => f.id === fid) || getFormulations()[0];
    const matrix = form.ingredients.map((ing) => {
      const cmps = snap.plantCompounds[ing.plant_id] || [];
      return {
        removed_ingredient: ing.scientific_name,
        plant_id: ing.plant_id,
        retained_compound_count: Math.max(1, form.compound_count - cmps.length),
        lost_compounds: cmps.map((c) => c.name),
        sensitivity_note: `DEMO DATA • Removing ${ing.scientific_name} shifts constituent diversity by ${cmps.length} indexed compound(s). Overlap is computational, not biological synergy.`,
      };
    });
    return jsonResponse({
      formulation_id: form.id,
      name: form.name,
      ingredient_count: form.ingredients.length,
      total_compounds: form.compound_count,
      shared_constituents: form.shared_compounds,
      remove_one_matrix: matrix,
      clinical_boundary: "DEMO DATA • Constituent overlap analysis does not establish clinical efficacy or pharmacological synergy.",
    });
  }

  // Biodiversity
  const bioMatch = apiPath.match(/^\/biodiversity\/([^/]+)$/);
  if (bioMatch) {
    const pid = decodeURIComponent(bioMatch[1]);
    return jsonResponse(snap.biodiversity[pid] || snap.biodiversity["PLANT_001"] || {});
  }

  // Evidence
  if (apiPath === "/evidence") return jsonResponse(snap.evidence);
  if (apiPath === "/evidence/summary/stats") return jsonResponse(snap.evidenceStats);

  // Literature Miner
  if (apiPath === "/literature/snippets") return jsonResponse(getSnippets());
  if (apiPath === "/literature/search") {
    const q = (searchParams.get("q") || "").toLowerCase();
    const matches = getSnippets().filter(
      (s) => s.title.toLowerCase().includes(q) || s.abstract.toLowerCase().includes(q) || s.pmid.toLowerCase().includes(q)
    );
    return jsonResponse({
      query: q,
      source_state: "DEMO_DATA",
      articles: (matches.length ? matches : getSnippets()).map((s) => ({
        pmid: s.pmid,
        title: s.title,
        authors: s.authors,
        journal: s.journal,
        pubdate: String(s.publication_year),
        url: `https://pubmed.ncbi.nlm.nih.gov/${s.pmid}/`,
      })),
    });
  }
  if (apiPath === "/literature/extract" && method === "POST") {
    const body = extractJsonBody(options);
    const text = String(body.text || "");
    const lower = text.toLowerCase();
    const plants = snap.plants
      .filter((p) => lower.includes(p.scientific_name.toLowerCase()) || p.common_names.some((c) => lower.includes(c.toLowerCase())))
      .map((p) => p.scientific_name);
    const compounds = snap.compounds.filter((c) => lower.includes(c.name.toLowerCase())).map((c) => c.name);
    const targets = snap.targets.filter((t) => lower.includes(t.gene_symbol.toLowerCase())).map((t) => t.gene_symbol);
    const diseases = snap.diseases.filter((d) => lower.includes(d.name.split(" ")[0].toLowerCase())).map((d) => d.name);
    return jsonResponse({
      status: "Awaiting Human Verification (DEMO DATA)",
      extracted_entities: { plants, compounds, targets, diseases },
      confidence: "Rule-Based Demo Extraction",
    });
  }
  if (apiPath === "/literature/review" && method === "POST") {
    const body = extractJsonBody(options);
    const snippetId = String(body.snippet_id || "");
    const action = String(body.action || "accept").toLowerCase();
    const next = getSnippets().map((s) => {
      if (s.id !== snippetId) return s;
      const statusMap: Record<string, string> = {
        accept: "Accepted",
        reject: "Rejected",
        correct: "Corrected & Verified",
      };
      return {
        ...s,
        verification_status: statusMap[action] || "Reviewed",
        extracted_entities:
          (body.corrected_entities as SnapshotSnippet["extracted_entities"]) || s.extracted_entities,
      };
    });
    saveSnippets(next);
    return jsonResponse({ status: "updated", snippet_id: snippetId, mode: "DEMO_DATA" });
  }

  // Hypotheses & Dossiers
  if (apiPath === "/hypotheses") {
    const pid = searchParams.get("plant_id");
    const items = pid ? snap.hypotheses.filter((h) => h.plant_id === pid) : snap.hypotheses;
    return jsonResponse(items);
  }
  if (apiPath === "/dossier/generate" || apiPath === "/dossier/download/json") {
    const pid = searchParams.get("plant_id") || "PLANT_001";
    const did = searchParams.get("disease_id") || "DIS_001";
    const dossier =
      snap.dossiers[`${pid}__${did}`] ||
      Object.values(snap.dossiers)[0];
    return jsonResponse(dossier);
  }
  if (apiPath === "/dossier/download/markdown") {
    const pid = searchParams.get("plant_id") || "PLANT_001";
    const plant = snap.plants.find((p) => p.id === pid) || snap.plants[0];
    const cmps = snap.plantCompounds[plant.id] || [];
    const md = [
      `# AYURGRAPH-X Research Intelligence Dossier (DEMO DATA)`,
      ``,
      `## Specimen: ${plant.scientific_name} (${plant.family})`,
      `- **Common Names:** ${plant.common_names.join(", ")}`,
      `- **Plant Parts:** ${plant.plant_parts.join(", ")}`,
      `- **Conservation Status:** ${plant.conservation?.status_label || "Evaluated"} (${plant.conservation?.status_code || "N/A"})`,
      ``,
      `## Phytochemicals (${cmps.length})`,
      ...cmps.map((c) => `- **${c.name}** (PubChem CID: ${c.pubchem_cid ?? "N/A"}, Class: ${c.chemical_class || "N/A"})`),
      ``,
      `> Note: Generated from structured AYURGRAPH-X DEMO DATA while live FastAPI backend is offline. Preclinical hypothesis support only.`,
    ].join("\n");
    return textResponse(md, "text/markdown; charset=utf-8");
  }

  // AI Copilot & Gaps
  if (apiPath === "/copilot/gaps") return jsonResponse(snap.copilotGaps);
  if (apiPath === "/copilot/ask" && method === "POST") {
    const body = extractJsonBody(options);
    const q = String(body.question || "").trim();
    const exact = snap.copilotSamples[q];
    if (exact) return jsonResponse(exact);

    const qLower = q.toLowerCase();
    const matchedPlant =
      snap.plants.find(
        (p) =>
          qLower.includes(p.scientific_name.toLowerCase()) ||
          p.common_names.some((cn) => qLower.includes(cn.toLowerCase())) ||
          p.id.toLowerCase() === String(body.plant_id || "").toLowerCase()
      ) || null;
    const matchedCompound = snap.compounds.find((c) => qLower.includes(c.name.toLowerCase())) || null;

    if (!matchedPlant && !matchedCompound && !qLower.includes("gap") && !qLower.includes("experiment")) {
      return jsonResponse({
        question: q,
        answer:
          "DEMO DATA • No matching indexed medicinal plant or compound found in the demonstration dataset for this query. Try Withania somnifera, Curcuma longa, Phyllanthus emblica (Amla), or Curcumin.",
        experimental_findings: [],
        computational_or_inferred: ["Query did not match indexed curated records cleanly."],
        citations: [],
        research_gaps: ["Verify spelling or switch to live FastAPI backend for expanded search."],
        evidence_status: "Insufficient Curated Evidence (DEMO DATA)",
        recommended_routes: [{ label: "Open Digital Twin", href: "/digital-twin" }],
      });
    }

    const cmps = matchedPlant ? snap.plantCompounds[matchedPlant.id] || [] : matchedCompound ? [matchedCompound] : [];
    return jsonResponse({
      question: q,
      matched_plant: matchedPlant?.scientific_name,
      matched_compound: matchedCompound?.name,
      answer: matchedPlant
        ? `[DEMO DATA] Indexed records for ${matchedPlant.scientific_name} (${matchedPlant.common_names[0]}) cover ${cmps.length} phytochemical(s): ${cmps.map((c) => c.name).join(", ")}. Experimental bioassays and classical citations are separated below.`
        : `[DEMO DATA] ${matchedCompound ? `${matchedCompound.name} (PubChem CID ${matchedCompound.pubchem_cid ?? "N/A"})` : "Indexed portfolio"} contains experimental target measurements alongside explicit computational gaps.`,
      experimental_findings: cmps
        .flatMap((c) =>
          (c.bioactivities || [])
            .filter((b) => b.is_experimental)
            .map((b) => `${c.name} → ${b.target_name} (${b.activity_type || "Assay"}: ${b.activity_value ?? "N/A"} ${b.activity_unit || ""})`)
        )
        .slice(0, 5),
      computational_or_inferred: [
        "Served from structured AYURGRAPH-X DEMO DATA fallback snapshot while backend API is disconnected.",
        "Association does not prove therapeutic benefit or clinical efficacy.",
      ],
      citations: cmps
        .filter((c) => c.pubchem_cid)
        .slice(0, 3)
        .map((c) => ({ label: `PubChem CID ${c.pubchem_cid} (${c.name})`, url: `https://pubchem.ncbi.nlm.nih.gov/compound/${c.pubchem_cid}` })),
      research_gaps: snap.copilotGaps.gaps.slice(0, 2).map((g) => String(g.title || "Assay validation gap")),
      evidence_status: "Grounded in Curated DEMO DATA",
      recommended_routes: [
        { label: "Open Digital Twin", href: matchedPlant ? `/digital-twin?plant=${matchedPlant.id}` : "/digital-twin" },
        { label: "Explore EthnoGraph", href: "/ethnograph" },
      ],
    });
  }

  // ElevenLabs Voice Status
  if (apiPath === "/voice/status") {
    return jsonResponse({
      provider: "ElevenLabs",
      configured: false,
      voice_id: "21m00Tcm4TlvDq8ikWAM",
      mode: "DEMO_DATA",
      message: "ElevenLabs Disabled (Backend disconnected / ELEVENLABS_API_KEY not configured) — Browser speech fallback active.",
    });
  }

  // Global Search
  if (apiPath === "/search") {
    const term = (searchParams.get("q") || "").toLowerCase().trim();
    const plants = snap.plants
      .filter(
        (p) =>
          p.scientific_name.toLowerCase().includes(term) ||
          p.common_names.some((c) => c.toLowerCase().includes(term)) ||
          p.synonyms.some((s) => s.name.toLowerCase().includes(term))
      )
      .map((p) => ({
        id: p.id,
        title: p.scientific_name,
        subtitle: `${p.family} • ${p.common_names.slice(0, 2).join(", ")} [DEMO DATA]`,
        match_type: "Medicinal Plant",
        url: `/plants/${p.id}`,
      }));
    const compounds = snap.compounds
      .filter(
        (c) =>
          c.name.toLowerCase().includes(term) ||
          (c.chemical_class && c.chemical_class.toLowerCase().includes(term))
      )
      .map((c) => ({
        id: c.id,
        title: c.name,
        subtitle: `${c.chemical_class || "Phytochemical"} • CID ${c.pubchem_cid ?? "N/A"} [DEMO DATA]`,
        match_type: "Compound",
        url: `/phytodiscover?compound=${c.id}`,
      }));
    const targets = snap.targets
      .filter((t) => t.gene_symbol.toLowerCase().includes(term) || t.full_name.toLowerCase().includes(term))
      .map((t) => ({
        id: t.id,
        title: `${t.gene_symbol} (${t.full_name})`,
        subtitle: `UniProt: ${t.uniprot_id || "N/A"} [DEMO DATA]`,
        match_type: "Target",
        url: `/targets/${t.id}`,
      }));
    const pathways = snap.pathways
      .filter((pw) => pw.name.toLowerCase().includes(term))
      .map((pw) => ({
        id: pw.id,
        title: pw.name,
        subtitle: `${pw.database || "Reactome"} • ${pw.external_id || ""}`,
        match_type: "Pathway",
        url: "/pathway",
      }));
    const diseases = snap.diseases
      .filter((d) => d.name.toLowerCase().includes(term))
      .map((d) => ({
        id: d.id,
        title: d.name,
        subtitle: d.therapeutic_area || "Research Phenotype",
        match_type: "Disease",
        url: `/pathway?disease=${d.id}`,
      }));
    const formulations = getFormulations()
      .filter((f) => f.name.toLowerCase().includes(term) || f.shared_compounds.some((sc) => sc.toLowerCase().includes(term)))
      .map((f) => ({
        id: f.id,
        title: f.name,
        subtitle: `${f.traditional_system} • ${f.ingredients.length} botanicals [DEMO DATA]`,
        match_type: "Formulation",
        url: `/formulalab?id=${f.id}`,
      }));

    const totalHits = plants.length + compounds.length + targets.length + pathways.length + diseases.length + formulations.length;
    return jsonResponse({
      query: term,
      total_hits: totalHits,
      results: { plants, compounds, targets, pathways, diseases, formulations },
    });
  }

  return jsonResponse({ detail: "Demo fallback route not matched", path: apiPath }, 404);
}
