"""AQI provider abstraction prioritizing CPCB / NAMP, OpenAQ, Open-Meteo (CPCB converted), and Demo Mode."""

import asyncio
from abc import ABC, abstractmethod
from datetime import datetime
from typing import Any, Optional

from app.config import get_settings
from app.utils.cache import TTLCache, get_http_client
from app.utils.cpcb import classify_cpcb_aqi, compute_cpcb_aqi
from app.utils.indian_data import INDIAN_CITIES, haversine_km
from app.utils.time_ist import compute_freshness_label, format_ist_display, format_ist_iso, now_ist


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
    computed_aqi, prominent, sub_indices = compute_cpcb_aqi(pollutants)
    aqi_value = official_aqi_override if official_aqi_override is not None else computed_aqi
    cat = classify_cpcb_aqi(aqi_value)
    freshness, age_minutes = compute_freshness_label(updated_at)

    all_keys = ["pm25", "pm10", "no2", "so2", "co", "o3", "nh3"]
    unavailable = [k.upper() for k in all_keys if pollutants.get(k) is None]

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
        "pollutants": {
            "pm25": {"value": pollutants.get("pm25"), "unit": "µg/m³", "sub_index": sub_indices.get("pm25")},
            "pm10": {"value": pollutants.get("pm10"), "unit": "µg/m³", "sub_index": sub_indices.get("pm10")},
            "no2": {"value": pollutants.get("no2"), "unit": "µg/m³", "sub_index": sub_indices.get("no2")},
            "so2": {"value": pollutants.get("so2"), "unit": "µg/m³", "sub_index": sub_indices.get("so2")},
            "co": {"value": pollutants.get("co"), "unit": "mg/m³", "sub_index": sub_indices.get("co")},
            "o3": {"value": pollutants.get("o3"), "unit": "µg/m³", "sub_index": sub_indices.get("o3")},
            "nh3": {"value": pollutants.get("nh3"), "unit": "µg/m³", "sub_index": sub_indices.get("nh3")},
        },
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


class BaseAqiProvider(ABC):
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
            client = get_http_client()
            resp = await client.get(url, params=params)
            if resp.status_code != 200:
                return None
            records = resp.json().get("records", [])
            if not records:
                return None

            pollutant_map: dict[str, Optional[float]] = {
                "pm25": None, "pm10": None, "no2": None, "so2": None, "co": None, "o3": None, "nh3": None
            }
            station_name = records[0].get("station", city_data["cpcb_station"])
            key_alias = {
                "PM2.5": "pm25", "PM10": "pm10", "NO2": "no2",
                "SO2": "so2", "CO": "co", "OZONE": "o3", "O3": "o3", "NH3": "nh3",
            }
            for rec in records:
                if rec.get("station") != station_name:
                    continue
                pid = key_alias.get(str(rec.get("pollutant_id", "")).upper())
                if pid:
                    try:
                        val = float(rec.get("pollutant_avg"))
                        pollutant_map[pid] = round(val, 2)
                    except (TypeError, ValueError):
                        pass

            if all(v is None for v in pollutant_map.values()):
                return None

            return _build_aqi_payload(
                city_data=city_data,
                pollutants=pollutant_map,
                station_name=f"{station_name} (CPCB)",
                source_name="CPCB / data.gov.in Official Feed",
                aqi_scale_label="CPCB National AQI (India NAQI)",
                is_demo=False,
                updated_at=now_ist(),
            )
        except Exception:
            return None


class OpenAqV3Provider(BaseAqiProvider):
    """Priority 2: OpenAQ v3 station observations converted using official CPCB breakpoints."""

    async def fetch_city_aqi(self, city_data: dict[str, Any]) -> dict[str, Any] | None:
        settings = get_settings()
        if not settings.openaq_api_key:
            return None
        headers = {"X-API-Key": settings.openaq_api_key}
        url = "https://api.openaq.org/v3/locations"
        params = {
            "coordinates": f"{city_data['lat']},{city_data['lon']}",
            "radius": 25000,
            "limit": 3,
        }
        try:
            client = get_http_client()
            resp = await client.get(url, params=params, headers=headers)
            if resp.status_code != 200:
                return None
            results = resp.json().get("results", [])
            if not results:
                return None
            loc = results[0]
            loc_id = loc.get("id")
            station_name = loc.get("name") or city_data["cpcb_station"]
            latest_resp = await client.get(f"https://api.openaq.org/v3/locations/{loc_id}/latest", headers=headers)
            if latest_resp.status_code != 200:
                return None
            sensors = {s["id"]: s.get("parameter", {}).get("name") for s in loc.get("sensors", [])}
            pollutants: dict[str, Optional[float]] = {
                "pm25": None, "pm10": None, "no2": None, "so2": None, "co": None, "o3": None, "nh3": None
            }
            for item in latest_resp.json().get("results", []):
                pname = sensors.get(item.get("sensorsId"))
                val = item.get("value")
                if pname in pollutants and isinstance(val, (int, float)) and val >= 0:
                    pollutants[pname] = round(float(val), 2)

            if all(v is None for v in pollutants.values()):
                return None

            return _build_aqi_payload(
                city_data=city_data,
                pollutants=pollutants,
                station_name=f"{station_name} (OpenAQ)",
                source_name="OpenAQ v3 + CPCB Breakpoint Conversion",
                aqi_scale_label="CPCB National AQI (Converted from OpenAQ µg/m³)",
                is_demo=False,
                updated_at=now_ist(),
            )
        except Exception:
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
            client = get_http_client()
            resp = await client.get(url, params=params)
            if resp.status_code != 200:
                return None
            cur = resp.json().get("current", {})
            if cur.get("pm2_5") is None and cur.get("pm10") is None:
                return None

            # Open-Meteo CO is in ug/m3; CPCB CO breakpoint uses mg/m3 (divide by 1000)
            co_ug = cur.get("carbon_monoxide")
            co_mg = round(float(co_ug) / 1000.0, 2) if co_ug is not None else None

            pollutants: dict[str, Optional[float]] = {
                "pm25": round(float(cur["pm2_5"]), 1) if cur.get("pm2_5") is not None else None,
                "pm10": round(float(cur["pm10"]), 1) if cur.get("pm10") is not None else None,
                "no2": round(float(cur["nitrogen_dioxide"]), 1) if cur.get("nitrogen_dioxide") is not None else None,
                "so2": round(float(cur["sulphur_dioxide"]), 1) if cur.get("sulphur_dioxide") is not None else None,
                "co": co_mg,
                "o3": round(float(cur["ozone"]), 1) if cur.get("ozone") is not None else None,
                "nh3": None,  # Explicitly unavailable from Open-Meteo CAMS
            }

            return _build_aqi_payload(
                city_data=city_data,
                pollutants=pollutants,
                station_name=f"{city_data['city']} Airshed Grid (Nearest Station: {city_data['cpcb_station']})",
                source_name="Open-Meteo CAMS Live Feed (CPCB Formula Applied)",
                aqi_scale_label="CPCB National AQI (Computed from Live µg/m³)",
                is_demo=False,
                updated_at=now_ist(),
            )
        except Exception:
            return None


class DemoAqiProvider(BaseAqiProvider):
    """Transparent fallback provider when live external AQI APIs are unavailable."""

    async def fetch_city_aqi(self, city_data: dict[str, Any]) -> dict[str, Any]:
        pollutants = dict(city_data["demo_pollutants"])
        return _build_aqi_payload(
            city_data=city_data,
            pollutants=pollutants,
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

        # Transparent Demo fallback (not cached so live feed retries on next call)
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
