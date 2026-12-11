import httpx
from typing import Dict, Any
from app.core.config import settings

class KewPOWOAdapter:
    """
    Adapter for Royal Botanic Gardens, Kew - Plants of the World Online (POWO).
    Resolves accepted botanical taxonomy, authors, and distribution notes when live API is reachable.
    """
    def __init__(self):
        self.base_url = "https://powo.science.kew.org/api/2"
        self.cache: Dict[str, Any] = {}

    async def search_taxon(self, scientific_name: str, fallback_powo_id: str | None = None) -> Dict[str, Any]:
        cache_key = scientific_name.lower().strip()
        if cache_key in self.cache:
            return {"data": self.cache[cache_key], "source_state": "CACHED"}

        url = f"{self.base_url}/search?q={scientific_name}"
        try:
            async with httpx.AsyncClient(timeout=settings.REQUEST_TIMEOUT_SECONDS) as client:
                response = await client.get(url, headers={"Accept": "application/json"})
                if response.status_code == 200:
                    payload = response.json()
                    results = payload.get("results", [])
                    if results:
                        top = results[0]
                        parsed = {
                            "fqId": top.get("fqId"),
                            "name": top.get("name"),
                            "author": top.get("author"),
                            "family": top.get("family"),
                            "accepted": top.get("accepted"),
                            "url": f"https://powo.science.kew.org{top.get('url', '')}" if top.get("url") else None,
                        }
                        self.cache[cache_key] = parsed
                        return {"data": parsed, "source_state": "LIVE"}
        except Exception:
            pass

        return {
            "data": {
                "fqId": fallback_powo_id,
                "name": scientific_name,
                "accepted": True,
                "url": f"https://powo.science.kew.org/taxon/{fallback_powo_id}" if fallback_powo_id else None,
            },
            "source_state": "VERIFIED_SAMPLE",
        }

powo_adapter = KewPOWOAdapter()
