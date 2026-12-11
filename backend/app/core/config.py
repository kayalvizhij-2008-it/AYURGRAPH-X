import os
from pathlib import Path
from typing import List
from pydantic import BaseModel
from dotenv import load_dotenv

# Load backend/.env or root .env if present (never committed)
_backend_dir = Path(__file__).resolve().parents[2]
load_dotenv(_backend_dir / ".env")
load_dotenv(_backend_dir.parent / ".env")


class Settings(BaseModel):
    PROJECT_NAME: str = "AYURGRAPH-X"
    PROJECT_DESCRIPTION: str = "BioCultural Intelligence & Discovery Platform — Connecting Traditional Knowledge with Molecular Science"
    VERSION: str = "2.0.0"
    API_V1_PREFIX: str = os.getenv("API_V1_PREFIX", "/api/v1")
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ]

    # External Scientific APIs
    PUBCHEM_API_BASE: str = os.getenv("PUBCHEM_API_BASE", "https://pubchem.ncbi.nlm.nih.gov/rest/pug")
    CHEMBL_API_BASE: str = os.getenv("CHEMBL_API_BASE", "https://www.ebi.ac.uk/chembl/api/data")
    GBIF_API_BASE: str = os.getenv("GBIF_API_BASE", "https://api.gbif.org/v1")
    PUBMED_API_BASE: str = os.getenv("PUBMED_API_BASE", "https://eutils.ncbi.nlm.nih.gov/entrez/eutils")
    POWO_API_BASE: str = os.getenv("POWO_API_BASE", "https://powo.science.kew.org/api/1")
    NCBI_API_KEY: str = os.getenv("NCBI_API_KEY", "")
    REQUEST_TIMEOUT_SECONDS: int = int(os.getenv("REQUEST_TIMEOUT_SECONDS", "8"))

    # ElevenLabs AYURVOICE (Backend-only)
    ELEVENLABS_API_BASE: str = os.getenv("ELEVENLABS_API_BASE", "https://api.elevenlabs.io/v1")
    ELEVENLABS_API_KEY: str = os.getenv("ELEVENLABS_API_KEY", "")
    ELEVENLABS_VOICE_ID: str = os.getenv("ELEVENLABS_VOICE_ID", "EXAVITQu4vr4xnSDxMaL")
    ELEVENLABS_TTS_MODEL: str = os.getenv("ELEVENLABS_TTS_MODEL", "eleven_multilingual_v2")
    ELEVENLABS_STT_MODEL: str = os.getenv("ELEVENLABS_STT_MODEL", "scribe_v1")

    # Local SQLite Persistence
    SQLITE_DB_PATH: str = os.getenv("SQLITE_DB_PATH", str(_backend_dir / "data" / "ayurgraph.db"))


settings = Settings()
