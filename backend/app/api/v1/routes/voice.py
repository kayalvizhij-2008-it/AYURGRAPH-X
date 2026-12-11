from fastapi import APIRouter, File, Form, HTTPException, Response, UploadFile
from pydantic import BaseModel
from typing import Any, Dict, Optional
from app.services.ayurvoice_service import ayurvoice_service
from app.db.database import db_store

router = APIRouter(prefix="/voice", tags=["AYURVOICE — ElevenLabs Speech & Research Copilot"])


class VoiceQueryRequest(BaseModel):
    query: str
    language: str = "en"
    mode: str = "research"


class TTSRequest(BaseModel):
    text: str
    voice_id: Optional[str] = None
    speed: float = 1.0


@router.get("/status")
def voice_status() -> Dict[str, Any]:
    """Check ElevenLabs Scribe STT and TTS configuration status without exposing secrets."""
    return ayurvoice_service.get_status()


@router.post("/transcribe")
async def transcribe_speech(
    file: UploadFile = File(...),
    language_code: Optional[str] = Form(None),
) -> Dict[str, Any]:
    """Transcribe spoken audio (English, Tamil, or multilingual) using ElevenLabs Scribe."""
    audio_bytes = await file.read()
    if not audio_bytes:
        raise HTTPException(status_code=400, detail="Empty audio upload")
    result = await ayurvoice_service.transcribe_audio(
        audio_bytes=audio_bytes,
        filename=file.filename or "recording.webm",
        language_code=language_code,
    )
    return result


@router.post("/tts")
async def text_to_speech(req: TTSRequest):
    """Synthesize scientific summaries using ElevenLabs Text-to-Speech."""
    if not req.text.strip():
        raise HTTPException(status_code=400, detail="Text is required for speech synthesis")
    audio_bytes, error = await ayurvoice_service.synthesize_speech(
        text=req.text,
        voice_id=req.voice_id,
        speed=req.speed,
    )
    if error or audio_bytes is None:
        raise HTTPException(status_code=503, detail=error or "ElevenLabs TTS unavailable")
    return Response(content=audio_bytes, media_type="audio/mpeg")


@router.post("/query")
def voice_scientific_query(req: VoiceQueryRequest) -> Dict[str, Any]:
    """Process a voice or text scientific query against grounded AYURGRAPH-X records."""
    if not req.query.strip():
        raise HTTPException(status_code=400, detail="Query text cannot be empty")
    return ayurvoice_service.process_query(query_text=req.query, language=req.language, mode=req.mode)


@router.get("/history")
def voice_history(limit: int = 30) -> Dict[str, Any]:
    """Retrieve persisted AYURVOICE transcript and query history."""
    return {"items": db_store.list_voice_history(limit=limit)}
