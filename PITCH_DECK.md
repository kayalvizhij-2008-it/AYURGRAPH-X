# AYURGRAPH-X — Pitch Deck (VYUH 11.0 | Hack For Good)

> **Maximum 10 Slides + Cover** • Scientific Editorial Presentation  
> **GitHub:** https://github.com/kayalvizhij-2008-it/AYURGRAPH-X  
> **Live App:** https://ayurgraph-x.vercel.app  

---

## Cover — AYURGRAPH-X
**Where Ancient Wisdom Meets Molecular Intelligence.**  
An AI-powered BioCultural Intelligence, Digital Twin, and Scientific Discovery Platform.  
*Developed for Hack For Good — VYUH 11.0 (Open Innovation Hackathon)*  
Team: Chennai Institute of Technology, Department of Information Technology

---

## Slide 1 — The Problem
### Valuable Knowledge. Disconnected Evidence.
- Traditional medicinal knowledge is scattered across classical texts (*Charaka Samhita*, *Sushruta Samhita*, *Bhavaprakasha Nighantu*) and multilingual regional records.
- Botanical synonyms, accepted taxonomy, and plant-part specificity remain difficult to reconcile across sources.
- Chemical structures, experimental bioassays (`IC50`, `Ki`, `EC50`), protein targets, and pathways reside in separate scientific databases (PubChem, ChEMBL, Reactome, PubMed).
- Biodiversity occurrence and conservation records (GBIF, IUCN) are rarely connected to drug discovery workflows, leaving vulnerable wild species unprotected.

---

## Slide 2 — Why Existing Approaches Fall Short
### Siloed Databases Without Provenance or Protection
- **Manual Literature Synthesis:** Researchers spend weeks manually cross-referencing botanical names, PubChem CIDs, ChEMBL assay rows, and PubMed PMIDs.
- **No Evidence Separation:** Computational docking or NLP extractions are frequently conflated with wet-lab experimental validation.
- **Missing Biodiversity Safeguards:** Discovery platforms rarely expose conservation assessments or mask sensitive wild-species coordinates.
- **Weak Attribution:** Traditional knowledge sources and open data licences are often stripped during downstream computational analysis.

---

## Slide 3 — Our Solution
### One Unified, Provenance-Audited BioCultural Intelligence Platform
**AYURGRAPH-X** connects every link along an auditable **Evidence-to-Discovery Chain**:

$$\text{Traditional Use} \to \text{Medicinal Plant} \to \text{Plant Part} \to \text{Phytochemical} \to \text{Molecular Target} \to \text{Biological Pathway} \to \text{Disease Evidence} \to \text{Research Hypothesis}$$

- Every edge carries source attribution, database identifiers, assay conditions, contradiction alerts (such as PAINS flags), and explicit limitations.
- Built strictly for **preclinical hypothesis generation**—never claiming clinical cures or therapeutic proof.

---

## Slide 4 — The Core Innovation
### Living 3D Botanical Digital Twin (`/digital-twin`)
- Interactive 3D medicinal plant specimens (`Withania somnifera`, `Curcuma longa`, `Azadirachta indica`, `Ocimum tenuiflorum`, `Zingiber officinale`) built with Three.js.
- **Anatomical Exploration:** 360° orbit, camera presets (Root/Rhizome, Foliage, Apex Crown), and Exploded Anatomy view.
- **Organ-to-Molecule Workflow:** Selecting a medicinal plant part (e.g., *Root* vs *Leaf*) dynamically filters detected phytochemicals, opens a rotatable 3D molecular conformer, and surfaces linked ChEMBL targets, Reactome pathways, and PubMed citations.

---

## Slide 5 — AI & Scientific Technology
### Grounded Research Intelligence, Not Unchecked Generation
- **AI Research Copilot (`/copilot`):** Deterministic retrieval-grounded Q&A separating empirical ChEMBL/PubMed findings from computational inference—reporting insufficient evidence honestly when data is absent.
- **Automated Research Gap Detector:** Identifies indexed phytochemicals lacking target bioassays, `DD` conservation gaps, PAINS alerts, and unreviewed NLP candidates.
- **Knowledge Miner (`/miner`):** Transparent rule-based entity extraction with Human-in-the-Loop **Accept / Reject / Correct** verification.
- **ElevenLabs Voice Assistant:** Full server-side ElevenLabs TTS API route (`/api/v1/voice/speak`) paired with browser speech-to-text microphone capture and honest disabled-key status handling.

---

## Slide 6 — Live Product Demonstration
### 3-Minute Guided End-to-End Discovery Journey
1. **Landing Overview (`/`):** Interactive Fragmented-to-Connected diagram & 8-stage pathway.
2. **Digital Twin (`/digital-twin`):** Select *Withania somnifera* → click **Root** → inspect **Withaferin A**.
3. **PhytoDiscover (`/phytodiscover`):** Inspect 3D conformer, CID `265237`, SMILES, and `NFKB1` (`IC50 = 1.2 uM`) / `HSP90AA1` (`Ki = 0.24 uM`).
4. **EthnoGraph (`/ethnograph`):** Explore 2D Cytoscape / 3D Constellation graph & export JSON.
5. **EvidenceTrust & Copilot (`/evidencetrust`, `/copilot`):** Inspect 6-tier provenance, PAINS alerts, and gaps.
6. **Hypothesis Studio & BioGuard (`/hypotheses`, `/bioguard`):** Export Markdown/JSON research dossiers & verify GBIF coordinate safeguards.

---

## Slide 7 — Social Impact & Responsible Innovation
### Protecting Biocultural Heritage & Biodiversity
- **Nagoya Protocol Alignment:** Credits *Charaka Samhita*, *Sushruta Samhita*, Ayurveda, Siddha, and regional traditions without claiming exclusive IP or patents over community knowledge.
- **Anti-Biopiracy & Conservation Safeguards:** `BioGuard` (`/bioguard`) highlights IUCN status, prioritizes cultivation-first sourcing, and generalizes sensitive wild-species coordinates to ~10km regional boundaries.
- **Accessible Open Research:** Enables pharmacognosy scholars, universities, and conservation groups to compare formulations (`FormulaLab` remove-one sensitivity analysis) and audit scientific claims transparently.

---

## Slide 8 — Validation, Architecture & Feasibility
### Full-Stack Architecture Tested End-to-End
- **Frontend:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Framer Motion, Three.js, Cytoscape.js.
- **Backend:** FastAPI, Python, Pydantic, NetworkX Graph Engine, async `httpx` adapters (PubChem, ChEMBL, GBIF, PubMed, Kew POWO).
- **Verified Quality:** Automated Pytest suite covering plant comparison, pathway synthesis, literature review loop, dossier export, Copilot, and Voice endpoints; TypeScript strict check (`tsc --noEmit`) and full Next.js production build verified.
- **Honest Limitations:** Curated local baseline covers 5 flagship Ayurvedic taxa and 15 phytochemicals; live IUCN Red List, Open Targets, and ElevenLabs voice playback require external API credentials or open network access.

---

## Slide 9 — Scalability & Future Roadmap
### From Prototype to Institutional Research Infrastructure
- **Near-Term:** Expand curated taxa from 5 to 500+ IMPPAT / LOTUS medicinal species with automated SQLite/PostgreSQL persistence and live Open Targets GraphQL adapter.
- **Medium-Term:** RDKit.js client-side SMILES-to-2D/3D conformer rendering and institutional laboratory notebook exports (PDF/BibTeX).
- **Long-Term:** Federated multi-institution ethnopharmacology knowledge graphs governed by community benefit-sharing protocols and biodiversity agencies.

---

## Closing Statement
> **AYURGRAPH-X does not replace scientific research. It connects the knowledge, evidence, and biodiversity intelligence that help researchers ask better questions.**
