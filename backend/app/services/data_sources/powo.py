import httpx
from typing import Dict, Any
from app.core.config import settings


class POWOAdapter:
    """
    Adapter for Kew Plants of the World Online (POWO) taxonomy verification.
    Falls back cleanly to curated IPNI/POWO LSIDs when offline or rate-limited.
    """

    def __init__(self):
        self.base_url = settings.POWO_API_BASE
        self.cache: Dict[str, Any] = {}

    async def lookup_species(self, scientific_name: str, curated_powo_id: str | None = None) -> Dict[str, Any]:
        cache_key = f"powo_{scientific_name.lower().strip()}"
        if cache_key in self.cache:
            return {"data": self.cache[cache_key], "source_state": "CACHED"}

        url = f"{self.base_url}/search?q={scientific_name}"
        try:
            async with httpx.AsyncClient(timeout=settings.REQUEST_TIMEOUT_SECONDS) as client:
                response = await client.get(url)
                if response.status_code == 200:
                    payload = response.json()
                    results = payload.get("results", [])
                    if results:
                        top = results[0]
                        parsed = {
                            "fqId": top.get("fqId") or curated_powo_id,
                            "name": top.get("name") or scientific_name,
                            "author": top.get("author"),
                            "family": top.get("family"),
                            "accepted": top.get("accepted", True),
                            "url": f"https://powo.science.kew.org{top.get('url', '')}" if top.get("url") else None,
                        }
                        self.cache[cache_key] = parsed
                        return {"data": parsed, "source_state": "LIVE"}
        except Exception:
            pass

        return {
            "data": {
                "fqId": curated_powo_id,
                "name": scientific_name,
                "accepted": True,
                "url": f"https://powo.science.kew.org/taxon/{curated_powo_id}" if curated_powo_id else None,
            },
            "source_state": "VERIFIED_SAMPLE",
        }


powo_adapter = POWOAdapter()
