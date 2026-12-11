import os
import httpx
from fastapi import APIRouter, HTTPException, Response
from pydantic import BaseModel, Field
from typing import Optional

router = APIRouter(prefix="/voice", tags=["ElevenLabs Voice Research Assistant"])

DEFAULT_ELEVENLABS_VOICE_ID = "21m00Tcm4TlvDq8ikWAM"


class VoiceSpeakRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=1500)
    voice_id: Optional[str] = None


@router.get("/status")
def get_voice_status():
    """
    Report honest configuration status of ElevenLabs TTS integration.
    Never exposes secrets or claims testing without valid credentials.
    """
    api_key = os.getenv("ELEVENLABS_API_KEY", "").strip()
    voice_id = os.getenv("ELEVENLABS_VOICE_ID", "").strip() or DEFAULT_ELEVENLABS_VOICE_ID
    configured = bool(api_key)
    return {
        "provider": "ElevenLabs",
        "configured": configured,
        "status": "READY" if configured else "DISABLED_NO_API_KEY",
        "voice_id": voice_id,
        "model_id": "eleven_multilingual_v2",
        "message": (
            "ElevenLabs neural speech synthesis is configured and ready."
            if configured
            else "ELEVENLABS_API_KEY is not configured. Neural audio synthesis is disabled; text responses remain fully operational."
        ),
    }


@router.post("/speak")
async def synthesize_speech(req: VoiceSpeakRequest):
    """
    Synthesize scientific research summaries via ElevenLabs REST API.
    Returns 503 cleanly when credentials are missing rather than simulating audio.
    """
    api_key = os.getenv("ELEVENLABS_API_KEY", "").strip()
    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="ElevenLabs integration is disabled: ELEVENLABS_API_KEY is not configured on the backend server.",
        )

    voice_id = (req.voice_id or os.getenv("ELEVENLABS_VOICE_ID", "").strip() or DEFAULT_ELEVENLABS_VOICE_ID)
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}"

    payload = {
        "text": req.text,
        "model_id": "eleven_multilingual_v2",
        "voice_settings": {
            "stability": 0.55,
            "similarity_boost": 0.75,
        },
    }

    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.post(
                url,
                json=payload,
                headers={
                    "xi-api-key": api_key,
                    "Accept": "audio/mpeg",
                    "Content-Type": "application/json",
                },
            )
            if resp.status_code == 200:
                return Response(content=resp.content, media_type="audio/mpeg")
            raise HTTPException(
                status_code=502,
                detail=f"ElevenLabs API returned status {resp.status_code}. Check API quota or voice configuration.",
            )
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"ElevenLabs request failed: {str(exc)}")
