import re
import uuid
import httpx
from typing import Any, Dict, List, Optional, Tuple
from app.core.config import settings
from app.data.verified_dataset import (
    VERIFIED_PLANTS,
    VERIFIED_COMPOUNDS,
    VERIFIED_TARGETS,
    VERIFIED_FORMULATIONS,
    VERIFIED_EVIDENCE,
    VERIFIED_LITERATURE_SNIPPETS,
)
from app.services.ranking_engine import ranking_engine
from app.db.database import db_store


# Tamil + English botanical synonym mapping for voice queries
VOICE_PLANT_SYNONYMS: Dict[str, str] = {
    "turmeric": "PLANT_002",
    "curcuma": "PLANT_002",
    "haldi": "PLANT_002",
    "haridra": "PLANT_002",
    "manjal": "PLANT_002",
    "மஞ்சள்": "PLANT_002",
    "ashwagandha": "PLANT_001",
    "withania": "PLANT_001",
    "amukkuram": "PLANT_001",
    "அமுக்கிரா": "PLANT_001",
    "அஸ்வகந்தா": "PLANT_001",
    "neem": "PLANT_003",
    "azadirachta": "PLANT_003",
    "nimba": "PLANT_003",
    "வேம்பு": "PLANT_003",
    "tulsi": "PLANT_004",
    "ocimum": "PLANT_004",
    "துளசி": "PLANT_004",
    "ginger": "PLANT_005",
    "zingiber": "PLANT_005",
    "shunthi": "PLANT_005",
    "இஞ்சி": "PLANT_005",
    "சுக்கு": "PLANT_005",
    "amla": "PLANT_006",
    "amalaki": "PLANT_006",
    "phyllanthus": "PLANT_006",
    "நெல்லிக்காய்": "PLANT_006",
    "bibhitaki": "PLANT_007",
    "haritaki": "PLANT_008",
    "kadukkai": "PLANT_008",
    "கடுக்காய்": "PLANT_008",
    "pippali": "PLANT_009",
    "thippili": "PLANT_009",
    "திப்பிலி": "PLANT_009",
    "black pepper": "PLANT_010",
    "maricha": "PLANT_010",
    "milagu": "PLANT_010",
    "மிளகு": "PLANT_010",
}

VOICE_NAVIGATION_COMMANDS: List[Tuple[List[str], str, str, str]] = [
    (["open ethnograph", "show ethnograph", "knowledge graph", "launch ethnograph"], "NAVIGATE", "/ethnograph", "Opening EthnoGraph Knowledge Explorer."),
    (["open phytodiscover", "show phytodiscover", "compound explorer"], "NAVIGATE", "/phytodiscover", "Opening PhytoDiscover Phytochemical Explorer."),
    (["open formulalab", "show formulalab", "formulation lab"], "NAVIGATE", "/formulalab", "Opening FormulaLab Polyherbal Analysis."),
    (["open bioguard", "show bioguard", "conservation information", "conservation status"], "NAVIGATE", "/bioguard", "Opening BioGuard Biodiversity & Conservation Intelligence."),
    (["open timelens", "show timelens", "chronology"], "NAVIGATE", "/timelens", "Opening TimeLens Ethnobotanical Chronology."),
    (["open evidencetrust", "show the evidence", "show evidencetrust", "evidence audit"], "NAVIGATE", "/evidencetrust", "Opening EvidenceTrust Provenance Audit."),
    (["open hypothesis", "hypothesis studio", "hypotheses"], "NAVIGATE", "/hypotheses", "Opening Hypothesis Studio."),
    (["open miner", "knowledge miner", "literature miner"], "NAVIGATE", "/miner", "Opening Knowledge Miner."),
    (["open library", "research library", "workspace"], "NAVIGATE", "/library", "Opening Research Library & Workspace."),
    (["evidence gap", "gap radar", "contradiction"], "NAVIGATE", "/intelligence", "Opening Evidence Gap Radar & Contradiction Explorer."),
    (["generate a research dossier", "generate dossier", "export dossier"], "GENERATE_DOSSIER", "/hypotheses", "Ready to generate an explainable research dossier in Hypothesis Studio. Please confirm export in the interface."),
]


def _has_tamil_script(text: str) -> bool:
    return any("\u0B80" <= ch <= "\u0BFF" for ch in text)


def _clean_for_speech(text: str) -> str:
    """Remove technical database IDs/parenthetical codes so TTS narration sounds natural."""
    cleaned = re.sub(r"\b(?:PLANT|CMP|TGT|PW|DIS|EVD|FORM|HYP|SNIP)_\d+\b", "", text)
    cleaned = re.sub(r"https?://\S+", "", cleaned)
    cleaned = re.sub(r"\s{2,}", " ", cleaned).strip()
    return cleaned


TAMIL_PLANT_NAMES: Dict[str, str] = {
    "PLANT_001": "அமுக்கிரா / அஸ்வகந்தா (Withania somnifera)",
    "PLANT_002": "மஞ்சள் (Curcuma longa)",
    "PLANT_003": "வேம்பு (Azadirachta indica)",
    "PLANT_004": "துளசி (Ocimum tenuiflorum)",
    "PLANT_005": "இஞ்சி / சுக்கு (Zingiber officinale)",
    "PLANT_006": "நெல்லிக்காய் (Phyllanthus emblica)",
    "PLANT_007": "தான்றிக்காய் (Terminalia bellirica)",
    "PLANT_008": "கடுக்காய் (Terminalia chebula)",
    "PLANT_009": "திப்பிலி (Piper longum)",
    "PLANT_010": "மிளகு (Piper nigrum)",
}


class AyurVoiceService:
    """Backend service handling ElevenLabs Scribe STT, ElevenLabs TTS, and grounded scientific voice queries."""

    def get_status(self) -> Dict[str, Any]:
        configured = bool(settings.ELEVENLABS_API_KEY)
        return {
            "elevenlabs_configured": configured,
            "scribe_stt_ready": configured,
            "tts_ready": configured,
            "stt_model": settings.ELEVENLABS_STT_MODEL,
            "tts_model": settings.ELEVENLABS_TTS_MODEL,
            "default_voice_id": settings.ELEVENLABS_VOICE_ID,
            "supported_languages": [
                {"code": "en", "label": "English"},
                {"code": "ta", "label": "Tamil (தமிழ்)"},
                {"code": "multilingual", "label": "Multilingual Auto-Detect"},
            ],
            "status_message": (
                "ElevenLabs Scribe STT and Multilingual TTS are configured and active on the backend."
                if configured
                else "ELEVENLABS_API_KEY is not configured on the backend. Voice query intelligence & text-based scientific retrieval remain active; configure ELEVENLABS_API_KEY in backend/.env to enable Scribe STT and ElevenLabs TTS audio."
            ),
        }

    async def transcribe_audio(
        self,
        audio_bytes: bytes,
        filename: str = "recording.webm",
        language_code: Optional[str] = None,
    ) -> Dict[str, Any]:
        if not settings.ELEVENLABS_API_KEY:
            return {
                "configured": False,
                "error": "ELEVENLABS_API_KEY is not configured on the backend.",
                "transcript": "",
            }

        url = f"{settings.ELEVENLABS_API_BASE}/speech-to-text"
        headers = {"xi-api-key": settings.ELEVENLABS_API_KEY}
        data: Dict[str, Any] = {"model_id": settings.ELEVENLABS_STT_MODEL}
        if language_code and language_code != "auto":
            data["language_code"] = language_code

        files = {"file": (filename, audio_bytes, "audio/webm")}
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(url, headers=headers, data=data, files=files)
            if resp.status_code != 200:
                return {
                    "configured": True,
                    "error": f"ElevenLabs Scribe error ({resp.status_code}): {resp.text[:250]}",
                    "transcript": "",
                }
            payload = resp.json()
            return {
                "configured": True,
                "transcript": payload.get("text", ""),
                "language_code": payload.get("language_code", language_code or "en"),
                "language_probability": payload.get("language_probability"),
            }

    async def synthesize_speech(
        self,
        text: str,
        voice_id: Optional[str] = None,
        speed: float = 1.0,
    ) -> Tuple[Optional[bytes], Optional[str]]:
        if not settings.ELEVENLABS_API_KEY:
            return None, "ELEVENLABS_API_KEY is not configured on the backend."

        vid = voice_id or settings.ELEVENLABS_VOICE_ID
        url = f"{settings.ELEVENLABS_API_BASE}/text-to-speech/{vid}"
        headers = {
            "xi-api-key": settings.ELEVENLABS_API_KEY,
            "Content-Type": "application/json",
            "Accept": "audio/mpeg",
        }
        body = {
            "text": text[:2500],
            "model_id": settings.ELEVENLABS_TTS_MODEL,
            "voice_settings": {
                "stability": 0.5,
                "similarity_boost": 0.75,
                "speed": max(0.7, min(1.2, speed)),
            },
        }
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(url, headers=headers, json=body)
            if resp.status_code != 200:
                return None, f"ElevenLabs TTS error ({resp.status_code}): {resp.text[:250]}"
            return resp.content, None

    def process_query(self, query_text: str, language: str = "en", mode: str = "research") -> Dict[str, Any]:
        """
        Grounded AYURVOICE + BioCultural Research Copilot.
        Retrieves strictly from verified AYURGRAPH-X datasets; never fabricates scientific claims.
        """
        q = query_text.strip()
        ql = q.lower()
        is_tamil = language == "ta" or _has_tamil_script(q)
        links: List[Dict[str, str]] = []
        intent = "SCIENTIFIC_QUERY"
        navigation_target: Optional[str] = None
        requires_confirmation = False

        # 1. Check explicit voice navigation commands
        for phrases, cmd_intent, target_url, msg in VOICE_NAVIGATION_COMMANDS:
            if any(p in ql for p in phrases):
                intent = cmd_intent
                navigation_target = target_url
                requires_confirmation = cmd_intent == "GENERATE_DOSSIER"
                if "search" not in ql and not any(syn in ql for syn in VOICE_PLANT_SYNONYMS):
                    entry = db_store.add_voice_history(
                        entry_id=f"VOICE_{uuid.uuid4().hex[:8]}",
                        mode=mode,
                        language=language,
                        transcript=q,
                        response_text=msg,
                        intent=intent,
                        entities=[{"title": target_url, "url": target_url}],
                    )
                    return {
                        "query": q,
                        "intent": intent,
                        "navigation_url": navigation_target,
                        "requires_confirmation": requires_confirmation,
                        "spoken_summary": msg,
                        "answer": msg,
                        "records": [{"title": "Navigate to Module", "url": target_url, "type": "Navigation"}],
                        "safety_disclaimer": "AYURGRAPH-X is a preclinical scientific discovery tool, not a diagnostic or prescription system.",
                        "history_id": entry["id"],
                    }

        # 2. Detect plant mentions (English, Sanskrit, Latin, Tamil)
        matched_plant = None
        for syn, pid in VOICE_PLANT_SYNONYMS.items():
            if syn in ql:
                matched_plant = next((p for p in VERIFIED_PLANTS if p.id == pid), None)
                if matched_plant:
                    break

        # 3. Detect compound mentions
        matched_compound = next((c for c in VERIFIED_COMPOUNDS if c.name.lower() in ql), None)

        # 4. Detect formulation comparison ("compare triphala and trikatu")
        if "compare" in ql and ("triphala" in ql or "trikatu" in ql or "ashwagandhadi" in ql):
            f1 = VERIFIED_FORMULATIONS[0]
            f2 = VERIFIED_FORMULATIONS[1]
            answer = (
                f"Comparison of {f1.name} ({f1.reference_text}) and {f2.name} ({f2.reference_text}): "
                f"{f1.name} combines {', '.join(i.scientific_name for i in f1.ingredients)} with shared classes {', '.join(f1.shared_compounds)}. "
                f"{f2.name} combines {', '.join(i.scientific_name for i in f2.ingredients)} featuring {', '.join(f2.shared_compounds)} (notably Piperine, EC50 = 35.0 uM at TRPV1). "
                "Note: Constituent overlap is computational and does not establish clinical synergy without wet-lab isobolographic assays."
            )
            links = [
                {"title": f"Open {f1.name} in FormulaLab", "url": f"/formulalab?id={f1.id}", "type": "Formulation"},
                {"title": f"Open {f2.name} in FormulaLab", "url": f"/formulalab?id={f2.id}", "type": "Formulation"},
            ]
            intent = "COMPARE_FORMULATIONS"
            navigation_target = "/formulalab"

        # 5. Conservation query
        elif matched_plant and ("conservation" in ql or "iucn" in ql or "gbif" in ql or "threat" in ql or "bioguard" in ql or "பாதுகாப்பு" in q):
            cons = matched_plant.conservation
            if is_tamil:
                tname = TAMIL_PLANT_NAMES.get(matched_plant.id, matched_plant.scientific_name)
                answer = (
                    f"{tname} தாவரத்தின் பாதுகாப்பு நிலை: {cons.status_code} ({cons.status_label}, {cons.assessment_year}). "
                    f"{cons.threat_summary} வழிகாட்டுதல்: {cons.cultivation_recommendation}"
                )
            else:
                answer = (
                    f"Conservation profile for {matched_plant.scientific_name}: "
                    f"IUCN/Regional status is {cons.status_code} ({cons.status_label}) assessed in {cons.assessment_year}. "
                    f"{cons.threat_summary} Guidance: {cons.cultivation_recommendation}"
                )
            links = [{"title": f"View {matched_plant.scientific_name} in BioGuard", "url": f"/bioguard?plant={matched_plant.id}", "type": "Biodiversity"}]
            intent = "CONSERVATION_QUERY"
            navigation_target = f"/bioguard?plant={matched_plant.id}"

        # 6. Compound / target query
        elif matched_compound:
            acts = matched_compound.bioactivities
            if acts:
                act_str = "; ".join(f"{a.target_name} ({a.activity_type} = {a.activity_value} {a.activity_unit}, PMID: {a.pubmed_id})" for a in acts)
                if is_tamil:
                    answer = (
                        f"{matched_compound.name} (PubChem CID: {matched_compound.pubchem_cid}) என்ற தாவர வேதிப்பொருள் "
                        f"ஆய்வக சோதனைகளில் பின்வரும் மூலக்கூறு இலக்குகளுடன் செயல்படுகிறது: {act_str}."
                    )
                else:
                    answer = (
                        f"{matched_compound.name} (PubChem CID: {matched_compound.pubchem_cid}, Class: {matched_compound.chemical_class}) "
                        f"has curated experimental bioactivity against: {act_str}."
                    )
            else:
                if is_tamil:
                    answer = (
                        f"{matched_compound.name} (PubChem CID: {matched_compound.pubchem_cid}) வேதிப்பொருளுக்கு தற்போது "
                        "உள்ளூர் தரவுத்தளத்தில் நேரடி IC50/Ki இலக்கு சோதனைகள் இணைக்கப்படவில்லை (Evidence Gap)."
                    )
                else:
                    answer = (
                        f"{matched_compound.name} (PubChem CID: {matched_compound.pubchem_cid}, MW: {matched_compound.properties.molecular_weight if matched_compound.properties else 'N/A'}) "
                        "currently has no curated experimental target IC50/Ki records in the local AYURGRAPH-X store (flagged as an Evidence Gap for ChEMBL screening)."
                    )
            links = [{"title": f"Inspect {matched_compound.name} in PhytoDiscover", "url": f"/phytodiscover?compound={matched_compound.id}", "type": "Compound"}]
            if acts:
                links.append({"title": f"Target Card: {acts[0].target_name}", "url": f"/targets/{acts[0].target_id}", "type": "Target"})
            navigation_target = f"/phytodiscover?compound={matched_compound.id}"

        # 7. Plant research / phytochemical / papers / gaps query
        elif matched_plant:
            cmps = [c for c in VERIFIED_COMPOUNDS if c.id in matched_plant.compound_ids or matched_plant.id in c.plant_sources]
            uses_str = "; ".join(f"{u.use_name} ({u.source_citation})" for u in matched_plant.traditional_uses[:2])
            cmp_names = ", ".join(c.name for c in cmps) or "none indexed locally"
            hyps = ranking_engine.generate_hypotheses(plant_id=matched_plant.id)
            papers = [s for s in VERIFIED_LITERATURE_SNIPPETS if matched_plant.scientific_name in s.extracted_entities.get("plants", [])]

            if "paper" in ql or "literature" in ql or "pubmed" in ql or "ஆய்வு" in q:
                if papers:
                    if is_tamil:
                        answer = f"{TAMIL_PLANT_NAMES.get(matched_plant.id, matched_plant.scientific_name)} தொடர்பான ஆய்வுக் கட்டுரைகள்: " + "; ".join(
                            f"{p.title} ({p.journal}, {p.publication_year}, PMID: {p.pmid})" for p in papers
                        )
                    else:
                        answer = f"Indexed peer-reviewed papers for {matched_plant.scientific_name}: " + "; ".join(
                            f"{p.title} ({p.journal}, {p.publication_year}, PMID: {p.pmid})" for p in papers
                        )
                else:
                    answer = (
                        f"{TAMIL_PLANT_NAMES.get(matched_plant.id, matched_plant.scientific_name)} தாவரத்திற்கு Knowledge Miner வழியாக நேரடி PubMed தேடல் செய்யலாம்."
                        if is_tamil
                        else f"No local literature snippets are cached for {matched_plant.scientific_name}, but you can query live PubMed directly inside Knowledge Miner."
                    )
                navigation_target = "/miner"
                links.append({"title": "Open Knowledge Miner", "url": "/miner", "type": "Module"})
            elif "gap" in ql or "குறை" in q:
                missing_acts = [c.name for c in cmps if not c.bioactivities]
                if is_tamil:
                    answer = (
                        f"{TAMIL_PLANT_NAMES.get(matched_plant.id, matched_plant.scientific_name)} ஆய்வு இடைவெளி: "
                        + (f"நேரடி இலக்கு சோதனை இல்லாத வேதிப்பொருட்கள்: {', '.join(missing_acts)}." if missing_acts else "மனித மருத்துவ பரிசோதனைகள் (Phase II) மேலும் தேவைப்படுகின்றன.")
                    )
                else:
                    answer = (
                        f"Research gap check for {matched_plant.scientific_name}: "
                        + (f"Phytochemicals lacking curated target assays locally: {', '.join(missing_acts)}. " if missing_acts else "All indexed compounds have at least one curated target assay, though human clinical Phase II trials remain a gap. ")
                        + (f"Hypothesis gap: {hyps[0].missing_connections[0]}" if hyps and hyps[0].missing_connections else "")
                    )
                navigation_target = "/intelligence"
                links.append({"title": "Open Evidence Gap Radar", "url": "/intelligence", "type": "Intelligence"})
            else:
                if is_tamil:
                    tname = TAMIL_PLANT_NAMES.get(matched_plant.id, matched_plant.scientific_name)
                    answer = (
                        f"{tname} (குடும்பம்: {matched_plant.family}) பாரம்பரிய மருத்துவத்தில் '{uses_str}' ஆகியவற்றிற்குப் பயன்படுத்தப்படுகிறது. "
                        f"இதில் உள்ள முக்கிய தாவர வேதிப்பொருட்கள்: {cmp_names}. "
                        + (f"முதன்மை ஆராய்ச்சி கருதுகோள் மதிப்பெண்: {hyps[0].score}/100." if hyps else "இதற்கு நேரடி இலக்கு சோதனை இணைப்புகள் இன்னும் தேவைப்படுகின்றன.")
                    )
                else:
                    answer = (
                        f"{matched_plant.scientific_name} (Family: {matched_plant.family}, Common: {', '.join(matched_plant.common_names[:2])}) "
                        f"is documented in traditional systems for: {uses_str}. "
                        f"Indexed phytochemicals include {cmp_names}. "
                        + (f"Top ranked preclinical hypothesis score: {hyps[0].score}/100 ({hyps[0].score_grade})." if hyps else "No automated hypothesis generated yet due to missing target assays.")
                    )
                navigation_target = f"/plants/{matched_plant.id}"

            links.extend([
                {"title": f"Plant Profile: {matched_plant.scientific_name}", "url": f"/plants/{matched_plant.id}", "type": "Plant"},
                {"title": f"8-Stage Pathway: {matched_plant.scientific_name}", "url": f"/pathway?plant={matched_plant.id}", "type": "Pathway"},
                {"title": f"Conservation: {matched_plant.scientific_name}", "url": f"/bioguard?plant={matched_plant.id}", "type": "BioGuard"},
            ])

        # 8. Clinical / symptom / prescription safety boundary check
        elif any(w in ql for w in ["prescribe", "dosage", "cure", "treat my", "symptom", "medicine for"]):
            answer = (
                "Safety Notice: AYURGRAPH-X is strictly a preclinical scientific discovery and traditional knowledge documentation platform — "
                "it does NOT provide medical diagnoses, clinical prescriptions, or dosage modifications. "
                "If you are collecting structured practitioner consultation notes, please consult a qualified healthcare or Ayurveda practitioner before any clinical decision."
            )
            intent = "SAFETY_BOUNDARY"
            links = [{"title": "View Responsible Research Governance", "url": "/evidencetrust", "type": "Ethics"}]

        # 9. General search fallback across dataset
        else:
            hits = []
            for p in VERIFIED_PLANTS:
                if any(tok in p.scientific_name.lower() or tok in " ".join(p.common_names).lower() for tok in ql.split() if len(tok) > 3):
                    hits.append({"title": p.scientific_name, "url": f"/plants/{p.id}", "type": "Plant"})
            for c in VERIFIED_COMPOUNDS:
                if any(tok in c.name.lower() for tok in ql.split() if len(tok) > 3):
                    hits.append({"title": c.name, "url": f"/phytodiscover?compound={c.id}", "type": "Compound"})
            if hits:
                links = hits[:4]
                answer = (
                    f"AYURGRAPH-X தரவுத்தளத்தில் பொருந்திய பதிவுகள்: {', '.join(h['title'] for h in links)}."
                    if is_tamil
                    else f"Found {len(links)} matching verified record(s) in AYURGRAPH-X: {', '.join(h['title'] for h in links)}."
                )
            else:
                answer = (
                    "உங்கள் கேள்விக்கு நேரடியாகப் பொருந்தும் தாவரம் அல்லது வேதிப்பொருள் பதிவு கிடைக்கவில்லை. மஞ்சள், அமுக்கிரா, வேம்பு, துளசி, இஞ்சி, திரிபலா, குர்குமின் ஆகியவற்றைப் பற்றி கேளுங்கள்."
                    if is_tamil
                    else "I searched the verified AYURGRAPH-X knowledge base for your query, and no direct matching plant, compound, or formulation record was found. Try asking about Turmeric (Manjal), Ashwagandha (Amukkuram), Neem (Veppamaram), Tulsi, Ginger (Shunthi), Triphala, Trikatu, Withaferin A, or Curcumin."
                )
                links = [
                    {"title": "Explore EthnoGraph", "url": "/ethnograph", "type": "Module"},
                    {"title": "Search PubMed in Knowledge Miner", "url": "/miner", "type": "Module"},
                ]

        entry = db_store.add_voice_history(
            entry_id=f"VOICE_{uuid.uuid4().hex[:8]}",
            mode=mode,
            language="ta" if is_tamil else language,
            transcript=q,
            response_text=answer,
            intent=intent,
            entities=links,
        )

        return {
            "query": q,
            "language": "ta" if is_tamil else "en",
            "intent": intent,
            "navigation_url": navigation_target,
            "requires_confirmation": requires_confirmation,
            "spoken_summary": _clean_for_speech(answer),
            "answer": answer,
            "records": links,
            "safety_disclaimer": (
                "AYURGRAPH-X ஒரு முன்-மருத்துவ (Preclinical) அறிவியல் ஆராய்ச்சி தளம் மட்டுமே; இது மருத்துவ ஆலோசனை அல்லது சிகிச்சை பரிந்துரை அல்ல."
                if is_tamil
                else "AYURGRAPH-X provides preclinical scientific evidence synthesis only — not medical diagnosis or treatment advice."
            ),
            "history_id": entry["id"],
        }


ayurvoice_service = AyurVoiceService()
