"""Weather provider abstraction with OpenWeather, Open-Meteo live fallback, and Demo Mode."""

import logging
import time
from abc import ABC, abstractmethod
from datetime import datetime, timezone
from typing import Any

import httpx

from app.config import get_settings
from app.utils.cache import TTLCache, get_http_client
from app.utils.time_ist import format_ist_display, format_ist_iso, now_ist

logger = logging.getLogger("clearair.weather")

_WMO_WEATHER_MAP: dict[int, str] = {
    0: "Clear Sky",
    1: "Mainly Clear",
    2: "Partly Cloudy",
    3: "Overcast",
    45: "Fog / Smog",
    48: "Depositing Rime Fog",
    51: "Light Drizzle",
    53: "Moderate Drizzle",
    61: "Light Rain",
    63: "Moderate Rain",
    65: "Heavy Rain",
    80: "Rain Showers",
    95: "Thunderstorm",
}

_COMPASS_DIRS = ("N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW")


def _deg_to_compass(deg: float | None) -> str:
    """Convert meteorological wind azimuth degrees into a 16-point compass cardinal label."""
    if deg is None:
        return "N/A"
    return _COMPASS_DIRS[round(deg / 22.5) % 16]


class BaseWeatherProvider(ABC):
    """Abstract interface for weather data providers."""

    provider_label: str = "Weather provider"

    async def _fetch_json(self, url: str, *, city_name: str, params: dict[str, Any]) -> dict[str, Any] | None:
        """Fetch JSON payload from a weather endpoint, returning None on HTTP or parse failures."""
        try:
            resp = await get_http_client().get(url, params=params)
            if resp.status_code != 200:
                return None
            payload = resp.json()
            return payload if isinstance(payload, dict) else None
        except (httpx.HTTPError, ValueError, KeyError, TypeError) as exc:
            logger.warning("%s unavailable for %s: %s", self.provider_label, city_name, exc)
            return None

    @abstractmethod
    async def fetch_weather(self, city_data: dict[str, Any]) -> dict[str, Any] | None:
        """Fetch weather observation or return None if unavailable."""


class OpenWeatherProvider(BaseWeatherProvider):
    """Priority 1: OpenWeather current conditions API (when OPENWEATHER_API_KEY is configured)."""

    provider_label = "OpenWeather"

    async def fetch_weather(self, city_data: dict[str, Any]) -> dict[str, Any] | None:
        """Fetch metric weather conditions from OpenWeather for the city coordinates."""
        settings = get_settings()
        if not settings.openweather_api_key:
            return None
        data = await self._fetch_json(
            "https://api.openweathermap.org/data/2.5/weather",
            city_name=city_data["city"],
            params={
                "lat": city_data["lat"],
                "lon": city_data["lon"],
                "appid": settings.openweather_api_key,
                "units": "metric",
            },
        )
        if data is None:
            return None
        main = data.get("main", {})
        wind = data.get("wind", {})
        weather_list = data.get("weather", [{}])
        obs_dt = datetime.fromtimestamp(data.get("dt", time.time()), tz=timezone.utc)
        return {
            "temp_c": round(float(main.get("temp", 0.0)), 1),
            "humidity": int(main.get("humidity", 0)),
            "wind_kph": round(float(wind.get("speed", 0.0)) * 3.6, 1),
            "wind_dir": _deg_to_compass(wind.get("deg")),
            "condition": str(weather_list[0].get("description", "Clear")).title(),
            "source": "OpenWeather",
            "is_demo": False,
            "updated_at_ist": format_ist_iso(obs_dt),
            "updated_display_ist": format_ist_display(obs_dt),
        }


class OpenMeteoWeatherProvider(BaseWeatherProvider):
    """Priority 2: Free live meteorological observations from Open-Meteo."""

    provider_label = "Open-Meteo weather"

    async def fetch_weather(self, city_data: dict[str, Any]) -> dict[str, Any] | None:
        """Fetch live Open-Meteo current weather in Asia/Kolkata timezone."""
        settings = get_settings()
        if not settings.enable_open_meteo:
            return None
        data = await self._fetch_json(
            "https://api.open-meteo.com/v1/forecast",
            city_name=city_data["city"],
            params={
                "latitude": city_data["lat"],
                "longitude": city_data["lon"],
                "current": "temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,weather_code",
                "timezone": "Asia/Kolkata",
            },
        )
        cur = data.get("current", {}) if data else {}
        if "temperature_2m" not in cur:
            return None
        obs_dt = now_ist()
        return {
            "temp_c": round(float(cur["temperature_2m"]), 1),
            "humidity": int(round(float(cur.get("relative_humidity_2m", 50)))),
            "wind_kph": round(float(cur.get("wind_speed_10m", 0.0)), 1),
            "wind_dir": _deg_to_compass(cur.get("wind_direction_10m")),
            "condition": _WMO_WEATHER_MAP.get(int(cur.get("weather_code", 0)), "Clear"),
            "source": "Open-Meteo Live Weather",
            "is_demo": False,
            "updated_at_ist": format_ist_iso(obs_dt),
            "updated_display_ist": format_ist_display(obs_dt),
        }


class DemoWeatherProvider(BaseWeatherProvider):
    """Illustrative weather fallback when live providers are disabled or unreachable."""

    async def fetch_weather(self, city_data: dict[str, Any]) -> dict[str, Any]:
        """Return illustrative Demo Mode meteorological readings in IST."""
        demo = city_data["demo_weather"]
        now = now_ist()
        return {
            "temp_c": demo["temp_c"],
            "humidity": demo["humidity"],
            "wind_kph": demo["wind_kph"],
            "wind_dir": demo["wind_dir"],
            "condition": demo["condition"],
            "source": "Demo Mode (Illustrative Weather)",
            "is_demo": True,
            "updated_at_ist": format_ist_iso(now),
            "updated_display_ist": format_ist_display(now),
        }


class WeatherService:
    """Coordinates cached weather lookup across live and Demo Mode providers."""

    def __init__(self) -> None:
        self._cache: TTLCache[dict[str, Any]] = TTLCache(max_size=64, default_ttl_seconds=900)
        self._providers: list[BaseWeatherProvider] = [
            OpenWeatherProvider(),
            OpenMeteoWeatherProvider(),
        ]
        self._demo = DemoWeatherProvider()

    async def get_weather(self, city_data: dict[str, Any]) -> dict[str, Any]:
        """Return cached or freshly fetched weather readings for an Indian city."""
        settings = get_settings()
        city_id = city_data["id"]
        cached = self._cache.get(city_id, ttl_seconds=settings.aqi_cache_ttl_seconds)
        if cached is not None:
            return cached

        for provider in self._providers:
            result = await provider.fetch_weather(city_data)
            if result is not None:
                self._cache.set(city_id, result)
                return result

        return await self._demo.fetch_weather(city_data)


weather_service = WeatherService()
