"""AQI provider abstraction prioritizing CPCB / NAMP, OpenAQ, Open-Meteo (CPCB converted), and Demo Mode."""

import asyncio
import logging
from abc import ABC, abstractmethod
from typing import Any

import httpx

from app.config import get_settings
from app.services.aqi_parsers import (
    build_aqi_payload,
    parse_cpcb_records,
    parse_open_meteo_current,
    parse_openaq_latest,
)
from app.utils.cache import TTLCache, get_http_client
from app.utils.indian_data import INDIAN_CITIES, haversine_km
from app.utils.time_ist import now_ist

logger = logging.getLogger("clearair.aqi")


class BaseAqiProvider(ABC):
    """Abstract interface for Indian AQI data providers."""

    provider_label: str = "AQI Provider"

    async def _fetch_json(
        self,
        url: str,
        *,
        city_name: str,
        params: dict[str, Any] | None = None,
        headers: dict[str, str] | None = None,
    ) -> dict[str, Any] | None:
        """Execute a shared HTTP GET request returning parsed JSON or None on failure."""
        try:
            resp = await get_http_client().get(url, params=params, headers=headers)
            if resp.status_code != 200:
                return None
            payload = resp.json()
            return payload if isinstance(payload, dict) else None
        except (httpx.HTTPError, ValueError, TypeError) as exc:
            logger.warning("%s unavailable for %s: %s", self.provider_label, city_name, exc)
            return None

    @abstractmethod
    async def fetch_city_aqi(self, city_data: dict[str, Any]) -> dict[str, Any] | None:
        """Fetch city air quality data or return None if unavailable."""


class CpcbGovInProvider(BaseAqiProvider):
    """Priority 1: Official CPCB / data.gov.in National AQI API (when API key is configured)."""

    provider_label = "CPCB feed"

    async def fetch_city_aqi(self, city_data: dict[str, Any]) -> dict[str, Any] | None:
        """Fetch live city readings from data.gov.in CPCB records."""
        settings = get_settings()
        if not settings.data_gov_in_api_key:
            return None
        url = f"https://api.data.gov.in/resource/{settings.data_gov_in_cpcb_resource_id}"
        params = {
            "api-key": settings.data_gov_in_api_key,
            "format": "json",
            "filters[city]": city_data["city"],
            "limit": 20,
        }
        data = await self._fetch_json(url, city_name=city_data["city"], params=params)
        if data is None:
            return None
        parsed = parse_cpcb_records(data.get("records", []), city_data["cpcb_station"])
        if parsed is None:
            return None
        station_name, pollutants = parsed
        return build_aqi_payload(
            city_data=city_data,
            pollutants=pollutants,
            station_name=f"{station_name} (CPCB)",
            source_name="CPCB / data.gov.in Official Feed",
            aqi_scale_label="CPCB National AQI (India NAQI)",
            is_demo=False,
            updated_at=now_ist(),
        )


class OpenAqV3Provider(BaseAqiProvider):
    """Priority 2: OpenAQ v3 station observations converted using official CPCB breakpoints."""

    provider_label = "OpenAQ v3"

    async def fetch_city_aqi(self, city_data: dict[str, Any]) -> dict[str, Any] | None:
        """Fetch nearest OpenAQ v3 location and convert latest sensor observations."""
        settings = get_settings()
        if not settings.openaq_api_key:
            return None
        headers = {"X-API-Key": settings.openaq_api_key}
        loc_data = await self._fetch_json(
            "https://api.openaq.org/v3/locations",
            city_name=city_data["city"],
            params={"coordinates": f"{city_data['lat']},{city_data['lon']}", "radius": 25000, "limit": 3},
            headers=headers,
        )
        results = loc_data.get("results", []) if loc_data else []
        if not results:
            return None
        loc = results[0]
        latest_data = await self._fetch_json(
            f"https://api.openaq.org/v3/locations/{loc.get('id')}/latest",
            city_name=city_data["city"],
            headers=headers,
        )
        if latest_data is None:
            return None
        pollutants = parse_openaq_latest(loc, latest_data.get("results", []))
        if pollutants is None:
            return None
        station_name = loc.get("name") or city_data["cpcb_station"]
        return build_aqi_payload(
            city_data=city_data,
            pollutants=pollutants,
            station_name=f"{station_name} (OpenAQ)",
            source_name="OpenAQ v3 + CPCB Breakpoint Conversion",
            aqi_scale_label="CPCB National AQI (Converted from OpenAQ µg/m³)",
            is_demo=False,
            updated_at=now_ist(),
        )


class OpenMeteoCpcbProvider(BaseAqiProvider):
    """Priority 3: Live raw pollutant concentrations from Open-Meteo CAMS, converted via CPCB NAQI breakpoints."""

    provider_label = "Open-Meteo AQI"

    async def fetch_city_aqi(self, city_data: dict[str, Any]) -> dict[str, Any] | None:
        """Fetch live Open-Meteo airshed concentrations and apply CPCB breakpoints."""
        settings = get_settings()
        if not settings.enable_open_meteo:
            return None
        data = await self._fetch_json(
            "https://air-quality-api.open-meteo.com/v1/air-quality",
            city_name=city_data["city"],
            params={
                "latitude": city_data["lat"],
                "longitude": city_data["lon"],
                "current": "pm2_5,pm10,nitrogen_dioxide,sulphur_dioxide,carbon_monoxide,ozone",
                "timezone": "Asia/Kolkata",
            },
        )
        if data is None:
            return None
        pollutants = parse_open_meteo_current(data.get("current", {}))
        if pollutants is None:
            return None
        return build_aqi_payload(
            city_data=city_data,
            pollutants=pollutants,
            station_name=f"{city_data['city']} Airshed Grid (Nearest Station: {city_data['cpcb_station']})",
            source_name="Open-Meteo CAMS Live Feed (CPCB Formula Applied)",
            aqi_scale_label="CPCB National AQI (Computed from Live µg/m³)",
            is_demo=False,
            updated_at=now_ist(),
        )


class DemoAqiProvider(BaseAqiProvider):
    """Transparent fallback provider when live external AQI APIs are unavailable."""

    async def fetch_city_aqi(self, city_data: dict[str, Any]) -> dict[str, Any]:
        """Return illustrative baseline CPCB readings tagged clearly as Demo Mode."""
        return build_aqi_payload(
            city_data=city_data,
            pollutants=dict(city_data["demo_pollutants"]),
            station_name=f"{city_data['cpcb_station']} [DEMO]",
            source_name="Demo Mode (Illustrative CPCB Baseline — Live feed unavailable)",
            aqi_scale_label="CPCB National AQI (Illustrative Demo Data)",
            is_demo=True,
            updated_at=now_ist(),
        )


class AqiService:
    """Coordinates AQI provider priority chain and bounded TTL caching."""

    def __init__(self) -> None:
        self._cache: TTLCache[dict[str, Any]] = TTLCache(max_size=64, default_ttl_seconds=900)
        self._providers: list[BaseAqiProvider] = [
            CpcbGovInProvider(),
            OpenAqV3Provider(),
            OpenMeteoCpcbProvider(),
        ]
        self._demo_provider = DemoAqiProvider()

    async def get_city_aqi(self, city_data: dict[str, Any], force_refresh: bool = False) -> dict[str, Any]:
        """Fetch city AQI from the highest-priority available provider, falling back to Demo Mode."""
        settings = get_settings()
        city_id = city_data["id"]
        if not force_refresh:
            cached = self._cache.get(city_id, ttl_seconds=settings.aqi_cache_ttl_seconds)
            if cached is not None:
                return cached

        for provider in self._providers:
            result = await provider.fetch_city_aqi(city_data)
            if result is not None:
                self._cache.set(city_id, result)
                return result

        return await self._demo_provider.fetch_city_aqi(city_data)

    async def get_nearby_aqi(self, city_data: dict[str, Any], limit: int = 4) -> list[dict[str, Any]]:
        """Return AQI summaries for nearest other supported Indian cities concurrently."""
        others = sorted(
            [c for c in INDIAN_CITIES if c["id"] != city_data["id"]],
            key=lambda c: haversine_km(city_data["lat"], city_data["lon"], c["lat"], c["lon"]),
        )[:limit]
        aqi_list = await asyncio.gather(*(self.get_city_aqi(other) for other in others))
        results = []
        for other, aqi_data in zip(others, aqi_list, strict=True):
            dist = round(haversine_km(city_data["lat"], city_data["lon"], other["lat"], other["lon"]), 0)
            results.append(
                {
                    "city_id": other["id"],
                    "city": other["city"],
                    "state": other["state"],
                    "distance_km": int(dist),
                    "aqi": aqi_data["aqi"],
                    "category": aqi_data["category"],
                    "color_token": aqi_data["color_token"],
                    "pm25": aqi_data["pollutants"]["pm25"]["value"],
                    "is_demo": aqi_data["is_demo"],
                }
            )
        return results


aqi_service = AqiService()
