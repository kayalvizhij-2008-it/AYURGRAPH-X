# AYURGRAPH-X — BioCultural Intelligence & Scientific Discovery Platform

> **Where Ancient Wisdom Meets Molecular Intelligence.**  
> *Developed for Hack For Good — VYUH 11.0 (Open Innovation Hackathon)*

<p align="center">
  <img src="https://img.shields.io/badge/Platform-BioCultural%20Intelligence-0E281D?style=for-the-badge" alt="Platform" />
  <img src="https://img.shields.io/badge/Frontend-Next.js%2014-091A13?style=for-the-badge&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/Backend-FastAPI-153A2A?style=for-the-badge&logo=fastapi" alt="FastAPI" />
  <img src="https://img.shields.io/badge/3D%20Engine-Three.js-091A13?style=for-the-badge&logo=threedotjs" alt="Three.js" />
  <img src="https://img.shields.io/badge/Network-Cytoscape.js%20%2B%20NetworkX-C8833E?style=for-the-badge" alt="Graph Engine" />
</p>

---

## 1. Project Title & Tagline

**AYURGRAPH-X** — *Connecting Traditional Knowledge with Molecular Science.*

An explainable scientific discovery, Living 3D Botanical Digital Twin, knowledge-graph, and biodiversity intelligence ecosystem bridging documented medicinal plant knowledge with chemical structures, molecular bioactivity, biological pathways, and traceable evidence.

---

## 2. Problem Statement

Traditional medicinal systems hold centuries of empirical ethnobotanical observations, yet biomedical and natural-product researchers face severe fragmentation:

1. **Scattered Documentation:** Traditional plant uses and classical citations (*Charaka Samhita*, *Sushruta Samhita*, *Bhavaprakasha Nighantu*) live across non-interoperable texts and regional languages.
2. **Taxonomic & Plant-Part Ambiguity:** Botanical synonyms (*e.g., `Ocimum sanctum` vs. `Ocimum tenuiflorum`*) and organ specificity (*Root* vs. *Leaf* vs. *Rhizome*) are hard to reconcile across studies.
3. **Siloed Databases:** Phytochemical descriptors (`PubChem`), quantitative bioassays (`ChEMBL`), biomedical literature (`PubMed`), and species conservation (`GBIF`, `IUCN`) remain disconnected.
4. **Conflated Evidence Levels:** Computational docking scores and automated text extractions are frequently confused with experimental wet-lab assays (`IC50`, `Ki`, `EC50`).
5. **Missing Biocultural & Biodiversity Protections:** Standard discovery dashboards lack coordinate-masking safeguards for wild medicinal flora and fail to preserve traditional source attribution.

**Core Research Question:**  
*How might we unify traditional medicinal knowledge, botanical biodiversity, phytochemistry, molecular targets, and biomedical literature into an explainable, provenance-audited research platform without compromising indigenous attribution or threatened species conservation?*

---

## 3. Proposed Solution

**AYURGRAPH-X** connects every entity along a transparent **8-Stage Evidence-to-Discovery Pathway**:

$$\text{Traditional Use} \to \text{Medicinal Plant} \to \text{Plant Part} \to \text{Phytochemical} \to \text{Molecular Target} \to \text{Biological Pathway} \to \text{Disease Evidence} \to \text{Research Hypothesis}$$

Every relationship carries explicit **provenance** (source database or classical treatise citation), **methodology**, **6-tier evidence grading**, **contradiction / PAINS flags**, and **research limitations**. AYURGRAPH-X generates preclinical investigative hypotheses and never claims clinical efficacy or medical treatment recommendations.

---

## 4. Architecture Diagram

```mermaid
flowchart LR
  subgraph Client["Frontend (Next.js 14 • App Router • TypeScript • Tailwind CSS)"]
    Landing["16-Section Editorial Landing (/)"]
    DT["3D Botanical Digital Twin (/digital-twin)"]
    EG["EthnoGraph Cytoscape & 3D Constellation (/ethnograph)"]
    Mod["PhytoDiscover • FormulaLab • BioGuard • TimeLens • EvidenceTrust • Hypotheses"]
    AI["AI Copilot & Voice (/copilot) + Workspace (/workspace)"]
  end

  subgraph Engine["Backend (FastAPI • Pydantic • NetworkX • Python 3.13)"]
    API["REST API (/api/v1/*)"]
    Graph["NetworkX Graph & 8-Stage Pathway Engine"]
    Rank["6-Factor Explainable Hypothesis Ranking"]
    CopilotSvc["Retrieval-Grounded Copilot & Gap Detector"]
    NLP["Literature Extractor + Human Review Queue"]
    Voice["ElevenLabs TTS Bridge (/api/v1/voice/*)"]
  end

  subgraph Data["Curated Store & External Adapters"]
    Curated["Verified Preclinical Sample Dataset (5 Taxa, 15 Compounds, 6 Targets)"]
    Live["PubChem PUG REST • ChEMBL REST • GBIF API • PubMed E-utilities • Kew POWO"]
    TTS["ElevenLabs API (Optional via ELEVENLABS_API_KEY)"]
  end

  Client <-->|"HTTP / JSON"| Engine
  Engine <--> Curated
  Engine <-->|"Async HTTPX + In-Memory Cache"| Live
  Voice -.->|"Optional TTS Synthesis"| TTS
```

---

## 5. Core Features

### Editorial Scientific Discovery Landing Page (`/`)
- **Botanical Intelligence — Scientific Luxury** palette (`#091A13`, `#0E281D`, `#153A2A`, `#FBF9F4`, `#F5F0E6`, `#C8833E`) and editorial typography (`Cormorant Garamond`, `Manrope`, `IBM Plex Mono`).
- **16 Storytelling Sections:** Interactive 3D *Withania somnifera* specimen hero, Research Gap visual transition, AYURGRAPH-X Architecture, interactive 8-Stage Discovery Pathway, 8 Module editorial cards, live Cytoscape.js network preview, PubChem/ChEMBL compound showcase, interactive Triphala remove-one simulation, 3D BioGuard globe, interactive 6-Tier Evidence pyramid, Workflow pipeline, honest Data Foundation status matrix (`LIVE` / `CACHED` / `VERIFIED SAMPLE` / `NOT CONNECTED`), Research Personas, Nagoya Ethics, Final CTA, and Footer.
- **Global Command Search (`Ctrl+K` / `Cmd+K`):** Instant search across plants, compounds, targets, formulations, and module navigation with recent-history tracking (`localStorage`).
- **3-Minute Judge Guided Demonstration (`DemoModeOverlay`):** Interactive 9-step walkthrough triggered via `3-Min Demo` or `?demo=1`.

### Operational Platform Modules
1. **Botanical Digital Twin (`/digital-twin`):** Interactive 3D medicinal plant specimens (`Withania somnifera`, `Curcuma longa`, `Azadirachta indica`, `Ocimum tenuiflorum`, `Zingiber officinale`) with Exploded Anatomy mode, organ selection, 3D conformers, and ChEMBL target linking.
2. **8-Stage Pathway Explorer (`/pathway`):** End-to-end traceable Evidence-to-Discovery traversal with downloadable dossiers.
3. **EthnoGraph (`/ethnograph`):** Dual **3D Spherical Constellation** and **2D Cytoscape.js** network with entity filtering, neighbor isolation, `Export JSON`, and `Compare Plants`.
4. **Knowledge Miner (`/miner`):** Biomedical literature extraction pipeline with Human-in-the-Loop **Accept / Reject / Correct** provenance queue.
5. **PhytoDiscover (`/phytodiscover`):** Rotatable Three.js CPK 3D molecule viewer, PubChem structural descriptors, SMILES, Lipinski/TPSA data, and ChEMBL bioassay tables.
6. **FormulaLab (`/formulalab`):** Polyherbal formulation analysis (*Triphala*, *Trikatu*, *Ashwagandhadi Lehyam*) with remove-one-ingredient constituent sensitivity matrix (strictly distinguishing constituent overlap from biological synergy).
7. **BioGuard (`/bioguard`):** Dark 3D biodiversity occurrence globe with GBIF sighting distribution, IUCN status badges, cultivation guidance, and sensitive-coordinate masking.
8. **TimeLens (`/timelens`):** ~3,000-year ethnopharmacology documentation timeline spanning classical Sanskrit texts to 21st-century target pharmacology.
9. **EvidenceTrust (`/evidencetrust`):** Six-tier provenance taxonomy, PAINS/contradiction inspector, and open data licence registry.
10. **Hypothesis Studio (`/hypotheses`):** 6-factor explainable hypothesis scorer displaying evidence contributions, missing evidence gaps, and 1-click JSON/Markdown/Printable dossiers.
11. **AI Research Copilot (`/copilot`):** Retrieval-grounded Q&A assistant, automated Research Gap Detector, and ElevenLabs Voice / browser Web Speech controls.
12. **Comparative Discovery Workspace (`/workspace`):** Side-by-side comparison of 2 plants, 2 phytochemicals, or 2 hypotheses, saved specimen bookmarks, recently explored trail, Markdown dossier download, and print-to-PDF.

---

## 6. Living 3D Botanical Digital Twin (`/digital-twin`)

Built with procedural Three.js geometry in `frontend/src/components/3d/BotanicalDigitalTwin3D.tsx` and the interactive lab workspace at `/digital-twin`:
- **Anatomical Sub-structures:** Interactive root/rhizome cluster, striated stem, veined foliar canopy, and apical calyx/fruit crown (`raycast` clickable in 3D or selectable via organ tabs).
- **Exploded Anatomy Mode & Camera Presets:** Smooth spring interpolation separating botanical structures vertically (`Full Plant`, `Root`, `Leaf`, `Crown`) with Dark Lab / Light Lab canvas switching.
- **Organ-to-Molecule Linking:** Clicking an anatomical organ (e.g., *Root* of *Withania somnifera*) filters indexed phytochemicals to those detected in that plant part (`Withaferin A`, `Withanolide A`, `Withanolide D`), renders the 3D CPK molecular structure (`FloatingMolecule`), and displays linked ChEMBL bioassays (`NFKB1`, `HSP90AA1`, `ACHE`) with external PubChem/PubMed provenance links.

---

## 7. AI & Machine Learning Methodology

AYURGRAPH-X uses transparent, deterministic scientific intelligence pipelines rather than ungrounded generative hallucinations:
- **Retrieval-Grounded Copilot (`backend/app/services/copilot_engine.py`):** Matches questions against indexed plants, traditional uses, plant parts, phytochemicals, ChEMBL bioassays, biological pathways, diseases, and evidence records via `POST /api/v1/copilot/ask`. Separates empirical findings (`experimental_facts`) from computational caveats/gaps (`computational_or_gaps`), attaches explicit PMID/ChEMBL/PubChem citations, and states when evidence is insufficient.
- **Automated Research Gap Detector (`GET /api/v1/copilot/gaps`):** Audits the knowledge graph for phytochemicals lacking ChEMBL bioactivities (e.g., *Withanolide D*, *Nimbin*), `DD` biodiversity conservation gaps, PAINS/pan-assay interference warnings (e.g., *Curcumin*), and unverified NLP literature extractions.
- **Literature Extractor & Human Review (`backend/app/services/literature_extractor.py`):** Rule-based named-entity normalization (`RuleBasedExtractor`) paired with stateful **Accept / Reject / Correct** human verification in `/miner`.
- **Explainable 6-Factor Hypothesis Ranking (`backend/app/services/ranking_engine.py`):** Produces decomposed feature weights (traditional source quality, ChEMBL directness, taxonomic/chemical identity confidence, multi-target coverage, pathway linkage, and PAINS/bioavailability contradiction penalties) instead of opaque single black-box probabilities.

---

## 8. ElevenLabs Voice Research Assistant

AYURGRAPH-X implements both server-side ElevenLabs speech synthesis and browser voice capture in `backend/app/api/v1/routes/voice.py` and `frontend/src/components/VoiceResearchAssistant.tsx`:
- **Status Check (`GET /api/v1/voice/status`):** Inspects `ELEVENLABS_API_KEY` and `ELEVENLABS_VOICE_ID` safely on the backend without exposing credentials to client JavaScript.
- **TTS Synthesis (`POST /api/v1/voice/speak`):** Sends response summaries to `https://api.elevenlabs.io/v1/text-to-speech/{voice_id}` (`eleven_multilingual_v2`) when configured, returning streaming MP3 audio.
- **Honest Disabled State & Fallback:** When `ELEVENLABS_API_KEY` is unset (including the current unconfigured local test environment), `POST /api/v1/voice/speak` returns HTTP `503 Service Unavailable`, the Copilot UI displays `ElevenLabs Disabled (ELEVENLABS_API_KEY not configured)`, and users retain working **Browser SpeechRecognition (STT)** + optional **Browser SpeechSynthesis fallback** alongside text queries. No prerecorded audio is used to simulate ElevenLabs.

### Enabling ElevenLabs Locally
1. Copy `.env.example` or `backend/.env.example` into `backend/.env`.
2. Add your API key and preferred voice ID:
   ```env
   ELEVENLABS_API_KEY=your_elevenlabs_api_key_here
   ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM
   ```
3. Restart FastAPI and visit `/copilot`; the badge updates automatically to active ElevenLabs playback.

---

## 9. Technology Stack

- **Frontend:** Next.js `14.2.24` (App Router), React `18`, TypeScript, Tailwind CSS `3.4`, Framer Motion `14.10`, Three.js `0.187`, Cytoscape.js `3.34`, Lucide React `1.70`.
- **Backend:** FastAPI, Python `3.13`, Pydantic, NetworkX, Uvicorn, HTTPX, Pytest.
- **Scientific UI / Particles:** Custom 5-mode GPU-aware `ParticleEngine` (`botanical`, `molecular`, `network`, `discovery`, `environment`) with `IntersectionObserver` pause, mobile particle reduction, and `prefers-reduced-motion` support.

---

## 10. External Datasets & APIs

| Source | Domain | Adapter / Integration Status |
| :--- | :--- | :--- |
| **NCBI PubChem PUG REST** | Compound structure, CID, MW, SMILES | Live async adapter + curated local baseline (`backend/app/services/data_sources/pubchem.py`) |
| **EMBL-EBI ChEMBL REST** | Bioassays (`IC50`, `Ki`), human targets | Live async adapter + curated verified sample (`backend/app/services/data_sources/chembl.py`) |
| **NCBI PubMed E-utilities** | Peer-reviewed literature metadata & PMIDs | Live async adapter (`backend/app/services/data_sources/pubmed.py`) |
| **GBIF Occurrence API** | Species occurrence coordinates & counts | Live async adapter with coordinate masking (`backend/app/services/data_sources/gbif.py`) |
| **Kew POWO** | Accepted botanical taxonomy & IPNI LSID | Live async adapter with curated POWO IDs (`backend/app/services/data_sources/powo.py`) |
| **IMPPAT / LOTUS** | Indian medicinal phytochemistry cross-refs | Verified sample attribution; bulk live API `NOT CONNECTED` |
| **IUCN Red List / Open Targets** | Direct API threat & target-disease feeds | Curated baseline assessments included; authenticated live APIs `NOT CONNECTED` |

See [DATA_SOURCES_AND_LICENCES.md](DATA_SOURCES_AND_LICENCES.md) for data attribution and licence details.

---

## 11. Setup Instructions

### Prerequisites
- **Python** `3.10+` (verified on Python `3.13.14`)
- **Node.js** `18+` (verified on Node `v24.16.0`) and `npm`

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/kayalvizhij-2008-it/AYURGRAPH-X.git
cd AYURGRAPH-X

# Backend dependencies
pip install -r backend/requirements.txt

# Frontend dependencies
cd frontend
npm install
cd ..
```

### 2. Run Backend API (`http://127.0.0.1:8000`)
```powershell
# PowerShell from repository root
$env:PYTHONPATH="backend"
python -m uvicorn app.main:app --reload --port 8000
```
OpenAPI docs are served at `http://127.0.0.1:8000/docs`.

### 3. Run Frontend Web Application (`http://127.0.0.1:3000`)
```powershell
# Separate terminal from frontend/
cd frontend
npm run dev
```
For production mode:
```powershell
cd frontend
npm run build
npx next start -p 3000 -H 127.0.0.1
```

---

## 12. Environment Variables

Defined in [.env.example](.env.example) and [backend/.env.example](backend/.env.example):

| Variable | Side | Default / Purpose |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | Frontend | Backend API origin (defaults to `http://127.0.0.1:8000` in dev) |
| `APP_ENV` | Backend | `development` or `production` |
| `API_V1_PREFIX` | Backend | `/api/v1` |
| `PORT` / `HOST` | Backend | `8000` / `0.0.0.0` |
| `CORS_ORIGINS` | Backend | Allowed frontend origins list |
| `PUBCHEM_API_BASE` | Backend | `https://pubchem.ncbi.nlm.nih.gov/rest/pug` |
| `CHEMBL_API_BASE` | Backend | `https://www.ebi.ac.uk/chembl/api/data` |
| `GBIF_API_BASE` | Backend | `https://api.gbif.org/v1` |
| `PUBMED_API_BASE` | Backend | `https://eutils.ncbi.nlm.nih.gov/entrez/eutils` |
| `NCBI_API_KEY` | Backend | Optional higher-rate PubMed E-utilities key |
| `ELEVENLABS_API_KEY` | Backend | Optional ElevenLabs TTS API key (disabled gracefully if blank) |
| `ELEVENLABS_VOICE_ID` | Backend | Optional ElevenLabs voice ID (`21m00Tcm4TlvDq8ikWAM` default) |
| `REQUEST_TIMEOUT_SECONDS` | Backend | `10` |

---

## 13. Testing Instructions & Actual Verified Results

### Run Automated Suites
```powershell
# 1. Backend API & Intelligence Test Suite
Set-Location backend
python -m pytest tests -v

# 2. Frontend TypeScript & Targeted ESLint Checks
Set-Location ../frontend
npx tsc --noEmit
npx eslint src/app/page.tsx src/app/digital-twin/page.tsx src/app/copilot/page.tsx src/app/workspace/page.tsx src/components/landing/*.tsx

# 3. Frontend Production Build
npm run build
```

### Observed Verification Results (Executed on Local Workspace)
- **Backend Pytest (`python -m pytest tests -v`):** `18 passed, 1 warning in 4.55s` (passing across root/health, plants, compounds, targets, pathways/diseases, graph/subgraph, 8-stage pathway synthesis, hypothesis ranking, global search, JSON/CSV dossier export, literature NLP review loop, Triphala remove-one sensitivity, biodiversity/evidence, AI Copilot + Research Gap Detector, ElevenLabs disabled `503` guard, plant comparison + Kew POWO taxonomy + Markdown dossier export, and production CORS origin headers).
- **Frontend TypeScript (`npx tsc --noEmit`):** Exit code `0`, `0` type errors.
- **Frontend ESLint (`npx eslint` on created/updated landing, `/digital-twin`, `/copilot`, `/workspace`, and shared UI components):** `0` errors (`1` Next.js `@next/next/no-page-custom-font` warning in `layout.tsx`). Note: Legacy `any` annotations remain in untouched pre-existing module routes (Next build config uses `eslint.ignoreDuringBuilds: true`).
- **Frontend Production Build (`npm run build`):** Exit code `0`, generating all `17/17` static & dynamic app routes cleanly (`/` plus all 14 module/detail routes). *(Offline sandbox note: `next/font` CSS fetch warning bypassed safely via Google Fonts `<link>` fallback).*
- **Live Headless Microsoft Edge CDP Visual, WebGL & Responsive QA:** Zero JavaScript console errors, zero `THREE.BufferGeometry NaN` errors, zero uncaught exceptions, scrolled navbar `rgba(9, 26, 19, 0.95)` verified, Cytoscape graph + Triphala toggle + Evidence Tier selection + Curcumin compound inspect + Digital Twin exploded anatomy + Copilot + Workspace + Demo Mode Overlay verified, and zero horizontal overflow at `1440px`, `1280px`, `1024px`, `768px`, `430px`, `390px`, and `360px`.
- **End-to-End HTTP & SSR Script (`verify_e2e.py`):** `15/15` app routes returned HTTP `200`, `16/16` landing section markers verified in rendered HTML, and `16/16` backend GET/POST probes returned HTTP `200`.

---

## 14. Live Prototype & Source Links

- **GitHub Repository:** https://github.com/kayalvizhij-2008-it/AYURGRAPH-X
- **Existing Live Deployment:** https://ayurgraph-x.vercel.app *(Note: the latest landing-page, Digital Twin, AI Copilot, and Workspace upgrades verified locally above require git push / Vercel & Render redeploy to reflect on the hosted URL.)*
- **Pitch Deck:** [PITCH_DECK.md](PITCH_DECK.md)

---

## 15. Application Screenshots

| Cinematic Scientific Landing (`/` - 1440px) | Living 3D Botanical Digital Twin (`/digital-twin`) |
| :---: | :---: |
| ![AYURGRAPH-X Hero](docs/screenshots/hero-landing.png) | ![Botanical Digital Twin](docs/screenshots/digital-twin.png) |

| EthnoGraph Constellation & Network (`/ethnograph`) | AI Copilot & Gap Detector (`/copilot`) |
| :---: | :---: |
| ![EthnoGraph Explorer](docs/screenshots/ethnograph.png) | ![AI Research Copilot](docs/screenshots/ai-copilot.png) |

| Comparative Discovery Workspace (`/workspace`) |
| :---: |
| ![Comparative Workspace](docs/screenshots/workspace-compare.png) |

---

## 16. Known Limitations

1. **Curated Dataset Scope:** Out-of-the-box local curated storage indexes 5 flagship medicinal plant species, 15 phytochemicals, 6 human protein targets, 5 pathways, 3 polyherbal formulations, and 8 audited evidence records as a verified demonstration baseline.
2. **External Credentials & Offline Conditions:** Live ElevenLabs speech playback awaits an active `ELEVENLABS_API_KEY`; live external calls (`PubChem`, `ChEMBL`, `GBIF`, `PubMed`, `Kew POWO`) depend on runtime internet availability and fall back cleanly to cached/curated records in offline environments. Direct authenticated APIs for `IMPPAT`, `IUCN Red List`, and `Open Targets` remain unconfigured (`NOT CONNECTED`).
3. **Ephemeral Review Queue:** Knowledge Miner review states (*Accept / Reject / Correct*) persist in FastAPI memory per server session rather than a relational database.
4. **Pre-existing Legacy ESLint Debt:** Older module pages untouched during this upgrade contain pre-existing TypeScript `any` lint warnings bypassed during Next.js production builds via `next.config.mjs`.

---

## 17. Ethical Considerations & Responsible Discovery

1. **Traditional Knowledge Attribution (Nagoya Protocol Alignment):** Classical medical systems (*Ayurveda*, *Siddha*, indigenous traditions) are explicitly credited with canonical textual provenance; AYURGRAPH-X claims zero proprietary rights over community knowledge.
2. **Anti-Biopiracy & Sensitive Coordinate Protection:** Exact geographic coordinates for sensitive or threatened species are masked to ~10 km regional grids in BioGuard, promoting agro-cultivation over wild harvesting.
3. **Strict Preclinical Research Boundary:** AYURGRAPH-X is an exploratory hypothesis and literature-synthesis workspace. Computational overlaps (`FormulaLab`) and hypothesis scores never establish clinical efficacy, safety, or medical advice.

---

## 18. Future Roadmap

- Persistent PostgreSQL / Neo4j storage backend for multi-institution knowledge graph curation and audit logs.
- Expansion from 5 curated taxa to 500+ IMPPAT / LOTUS medicinal plants with automated taxonomy reconciliation.
- Client-side WebAssembly RDKit.js substructure sketching and SMILES-to-2D/3D conformer generation.
- Authenticated Open Targets GraphQL and IUCN Red List v4 synchronization adapters.
- Multi-researcher collaborative workspaces and BibTeX / RIS reference exports.

---

## 19. Libraries, APIs, Templates & AI Coding Assistants Used

- **UI & Visualization Libraries:** Next.js, React, Tailwind CSS, Framer Motion, Three.js, Cytoscape.js, Lucide Icons (`lucide-react`).
- **Backend & Testing:** FastAPI, Pydantic, NetworkX, Uvicorn, HTTPX, Pytest, Pytest-AsyncIO.
- **Public Scientific APIs & References:** NCBI PubChem PUG REST, EMBL-EBI ChEMBL REST, NCBI PubMed E-utilities, GBIF Occurrence API, Kew Plants of the World Online (POWO), ElevenLabs Text-to-Speech API.
- **AI Engineering Assistance:** Built collaboratively with AI-assisted software engineering tools for architecture refinement, procedural Three.js specimen construction, test authoring, and documentation structure; all scientific citations, identifiers, and UI states are code-verified against local datasets and official API schemas.

---

## 20. Team Information

- **Project:** AYURGRAPH-X — BioCultural Intelligence & Scientific Discovery Platform
- **Hackathon:** Hack For Good — VYUH 11.0 (Open Innovation Hackathon)
- **Institution:** Chennai Institute of Technology
- **Department:** Department of Information Technology
- **GitHub:** https://github.com/kayalvizhij-2008-it/AYURGRAPH-X

---

<p align="center">
  <strong>AYURGRAPH-X — Where Traditional Knowledge Meets Molecular Discovery.</strong>
</p>
