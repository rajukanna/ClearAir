"""AQI provider abstraction prioritizing CPCB / NAMP, OpenAQ, Open-Meteo (CPCB converted), and Demo Mode."""

import asyncio
import logging
from abc import ABC, abstractmethod
from datetime import datetime
from typing import Any, Optional

import httpx

from app.config import get_settings
from app.utils.cache import TTLCache, get_http_client
from app.utils.cpcb import classify_cpcb_aqi, compute_cpcb_aqi
from app.utils.indian_data import INDIAN_CITIES, haversine_km
from app.utils.time_ist import compute_freshness_label, format_ist_display, format_ist_iso, now_ist

logger = logging.getLogger("clearair.aqi")

_POLLUTANT_UNITS: dict[str, str] = {
    "pm25": "µg/m³",
    "pm10": "µg/m³",
    "no2": "µg/m³",
    "so2": "µg/m³",
    "co": "mg/m³",
    "o3": "µg/m³",
    "nh3": "µg/m³",
}

_CPCB_KEY_ALIAS: dict[str, str] = {
    "PM2.5": "pm25",
    "PM10": "pm10",
    "NO2": "no2",
    "SO2": "so2",
    "CO": "co",
    "OZONE": "o3",
    "O3": "o3",
    "NH3": "nh3",
}


def _empty_pollutants() -> dict[str, Optional[float]]:
    """Return an empty pollutant map initialized to None for all tracked CPCB species."""
    return {key: None for key in _POLLUTANT_UNITS}


def _build_aqi_payload(
    *,
    city_data: dict[str, Any],
    pollutants: dict[str, Optional[float]],
    station_name: str,
    source_name: str,
    aqi_scale_label: str,
    is_demo: bool,
    updated_at: datetime,
    official_aqi_override: Optional[int] = None,
) -> dict[str, Any]:
    """Assemble a normalized CPCB AQI response payload with freshness and unavailable-sensor metadata."""
    computed_aqi, prominent, sub_indices = compute_cpcb_aqi(pollutants)
    aqi_value = official_aqi_override if official_aqi_override is not None else computed_aqi
    cat = classify_cpcb_aqi(aqi_value)
    freshness, age_minutes = compute_freshness_label(updated_at)

    unavailable = [k.upper() for k in _POLLUTANT_UNITS if pollutants.get(k) is None]
    pollutant_details = {
        key: {"value": pollutants.get(key), "unit": unit, "sub_index": sub_indices.get(key)}
        for key, unit in _POLLUTANT_UNITS.items()
    }

    return {
        "city_id": city_data["id"],
        "city": city_data["city"],
        "district": city_data["district"],
        "state": city_data["state"],
        "lat": city_data["lat"],
        "lon": city_data["lon"],
        "aqi": aqi_value,
        "aqi_scale": aqi_scale_label,
        "category": cat.category,
        "status": cat.status,
        "color_token": cat.color_token,
        "advisory": cat.advisory,
        "prominent_pollutant": prominent.upper() if prominent else None,
        "pollutants": pollutant_details,
        "unavailable_pollutants": unavailable,
        "station_name": station_name,
        "source": source_name,
        "is_demo": is_demo,
        "data_mode": "DEMO" if is_demo else "LIVE",
        "freshness": freshness,
        "age_minutes": age_minutes,
        "updated_at_ist": format_ist_iso(updated_at),
        "updated_display_ist": format_ist_display(updated_at),
    }


def _parse_cpcb_records(records: list[dict[str, Any]], fallback_station: str) -> tuple[str, dict[str, Optional[float]]] | None:
    """Extract pollutant averages for the primary station from data.gov.in CPCB records."""
    if not records:
        return None
    station_name = str(records[0].get("station") or fallback_station)
    pollutants = _empty_pollutants()
    for rec in records:
        if rec.get("station") != station_name:
            continue
        pid = _CPCB_KEY_ALIAS.get(str(rec.get("pollutant_id", "")).upper())
        if not pid:
            continue
        try:
            pollutants[pid] = round(float(rec["pollutant_avg"]), 2)
        except (KeyError, TypeError, ValueError):
            continue
    if all(v is None for v in pollutants.values()):
        return None
    return station_name, pollutants


def _parse_openaq_latest(loc: dict[str, Any], latest_results: list[dict[str, Any]]) -> dict[str, Optional[float]] | None:
    """Map OpenAQ v3 sensor readings onto tracked pollutant keys."""
    sensors = {s["id"]: s.get("parameter", {}).get("name") for s in loc.get("sensors", [])}
    pollutants = _empty_pollutants()
    for item in latest_results:
        pname = sensors.get(item.get("sensorsId"))
        val = item.get("value")
        if pname in pollutants and isinstance(val, (int, float)) and val >= 0:
            pollutants[pname] = round(float(val), 2)
    return None if all(v is None for v in pollutants.values()) else pollutants


def _parse_open_meteo_current(cur: dict[str, Any]) -> dict[str, Optional[float]] | None:
    """Convert Open-Meteo CAMS current pollutant concentrations into CPCB-compatible units."""
    if cur.get("pm2_5") is None and cur.get("pm10") is None:
        return None
    co_ug = cur.get("carbon_monoxide")
    field_map = {
        "pm25": "pm2_5",
        "pm10": "pm10",
        "no2": "nitrogen_dioxide",
        "so2": "sulphur_dioxide",
        "o3": "ozone",
    }
    pollutants = _empty_pollutants()
    for target, source_key in field_map.items():
        val = cur.get(source_key)
        if val is not None:
            pollutants[target] = round(float(val), 1)
    # Open-Meteo CO is in ug/m3; CPCB CO breakpoint uses mg/m3 (divide by 1000).
    if co_ug is not None:
        pollutants["co"] = round(float(co_ug) / 1000.0, 2)
    return pollutants


class BaseAqiProvider(ABC):
    """Abstract interface for Indian AQI data providers."""

    @abstractmethod
    async def fetch_city_aqi(self, city_data: dict[str, Any]) -> dict[str, Any] | None:
        """Fetch city air quality data or return None if unavailable."""


class CpcbGovInProvider(BaseAqiProvider):
    """Priority 1: Official CPCB / data.gov.in National AQI API (when API key is configured)."""

    async def fetch_city_aqi(self, city_data: dict[str, Any]) -> dict[str, Any] | None:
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
        try:
            resp = await get_http_client().get(url, params=params)
            if resp.status_code != 200:
                return None
            parsed = _parse_cpcb_records(resp.json().get("records", []), city_data["cpcb_station"])
            if parsed is None:
                return None
            station_name, pollutants = parsed
            return _build_aqi_payload(
                city_data=city_data,
                pollutants=pollutants,
                station_name=f"{station_name} (CPCB)",
                source_name="CPCB / data.gov.in Official Feed",
                aqi_scale_label="CPCB National AQI (India NAQI)",
                is_demo=False,
                updated_at=now_ist(),
            )
        except (httpx.HTTPError, ValueError, KeyError, TypeError) as exc:
            logger.warning("CPCB feed unavailable for %s: %s", city_data["city"], exc)
            return None


class OpenAqV3Provider(BaseAqiProvider):
    """Priority 2: OpenAQ v3 station observations converted using official CPCB breakpoints."""

    async def fetch_city_aqi(self, city_data: dict[str, Any]) -> dict[str, Any] | None:
        settings = get_settings()
        if not settings.openaq_api_key:
            return None
        headers = {"X-API-Key": settings.openaq_api_key}
        url = "https://api.openaq.org/v3/locations"
        params = {"coordinates": f"{city_data['lat']},{city_data['lon']}", "radius": 25000, "limit": 3}
        try:
            client = get_http_client()
            resp = await client.get(url, params=params, headers=headers)
            if resp.status_code != 200:
                return None
            results = resp.json().get("results", [])
            if not results:
                return None
            loc = results[0]
            latest_resp = await client.get(
                f"https://api.openaq.org/v3/locations/{loc.get('id')}/latest",
                headers=headers,
            )
            if latest_resp.status_code != 200:
                return None
            pollutants = _parse_openaq_latest(loc, latest_resp.json().get("results", []))
            if pollutants is None:
                return None
            station_name = loc.get("name") or city_data["cpcb_station"]
            return _build_aqi_payload(
                city_data=city_data,
                pollutants=pollutants,
                station_name=f"{station_name} (OpenAQ)",
                source_name="OpenAQ v3 + CPCB Breakpoint Conversion",
                aqi_scale_label="CPCB National AQI (Converted from OpenAQ µg/m³)",
                is_demo=False,
                updated_at=now_ist(),
            )
        except (httpx.HTTPError, ValueError, KeyError, TypeError) as exc:
            logger.warning("OpenAQ v3 unavailable for %s: %s", city_data["city"], exc)
            return None


class OpenMeteoCpcbProvider(BaseAqiProvider):
    """Priority 3: Live raw pollutant concentrations from Open-Meteo CAMS, converted via official CPCB NAQI breakpoints."""

    async def fetch_city_aqi(self, city_data: dict[str, Any]) -> dict[str, Any] | None:
        settings = get_settings()
        if not settings.enable_open_meteo:
            return None
        url = "https://air-quality-api.open-meteo.com/v1/air-quality"
        params = {
            "latitude": city_data["lat"],
            "longitude": city_data["lon"],
            "current": "pm2_5,pm10,nitrogen_dioxide,sulphur_dioxide,carbon_monoxide,ozone",
            "timezone": "Asia/Kolkata",
        }
        try:
            resp = await get_http_client().get(url, params=params)
            if resp.status_code != 200:
                return None
            pollutants = _parse_open_meteo_current(resp.json().get("current", {}))
            if pollutants is None:
                return None
            return _build_aqi_payload(
                city_data=city_data,
                pollutants=pollutants,
                station_name=f"{city_data['city']} Airshed Grid (Nearest Station: {city_data['cpcb_station']})",
                source_name="Open-Meteo CAMS Live Feed (CPCB Formula Applied)",
                aqi_scale_label="CPCB National AQI (Computed from Live µg/m³)",
                is_demo=False,
                updated_at=now_ist(),
            )
        except (httpx.HTTPError, ValueError, KeyError, TypeError) as exc:
            logger.warning("Open-Meteo AQI unavailable for %s: %s", city_data["city"], exc)
            return None


class DemoAqiProvider(BaseAqiProvider):
    """Transparent fallback provider when live external AQI APIs are unavailable."""

    async def fetch_city_aqi(self, city_data: dict[str, Any]) -> dict[str, Any]:
        return _build_aqi_payload(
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
        for other, aqi_data in zip(others, aqi_list):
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
