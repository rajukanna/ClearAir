"""India-specific city lookup, geolocation matching, and catalog re-exports."""

from math import atan2, cos, radians, sin, sqrt
from typing import Any

from fastapi import HTTPException, status

from app.data.cities import INDIAN_CITIES, INDIAN_STATES_UTS, SUPPORTED_LANGUAGES
from app.data.guides import INDOOR_PLANTS_NOTE, INDOOR_SOLUTIONS, SEASONAL_AWARENESS
from app.data.transport import CITY_TRANSPORT_NETWORKS, GENERAL_INDIAN_MODES

CITY_BY_ID: dict[str, dict[str, Any]] = {c["id"]: c for c in INDIAN_CITIES}

__all__ = [
    "CITY_BY_ID",
    "CITY_TRANSPORT_NETWORKS",
    "GENERAL_INDIAN_MODES",
    "INDIAN_CITIES",
    "INDIAN_STATES_UTS",
    "INDOOR_PLANTS_NOTE",
    "INDOOR_SOLUTIONS",
    "SEASONAL_AWARENESS",
    "SUPPORTED_LANGUAGES",
    "find_city_by_query",
    "find_nearest_city",
    "get_city_or_404",
    "haversine_km",
]


def get_city_or_404(city_id: str) -> dict[str, Any]:
    """Return supported Indian city metadata or raise HTTP 404."""
    city = CITY_BY_ID.get(city_id)
    if not city:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"City '{city_id}' was not found in ClearAir India's supported stations.",
        )
    return city


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Great-circle distance in kilometers between two coordinates."""
    earth_radius_km = 6371.0
    dlat = radians(lat2 - lat1)
    dlon = radians(lon2 - lon1)
    a = sin(dlat / 2) ** 2 + cos(radians(lat1)) * cos(radians(lat2)) * sin(dlon / 2) ** 2
    return 2 * earth_radius_km * atan2(sqrt(a), sqrt(1 - a))


def find_city_by_query(query: str) -> list[dict[str, Any]]:
    """Search Indian cities by city name, district, state, or 6-digit PIN code."""
    q = query.strip().lower()
    if not q:
        return INDIAN_CITIES
    return [
        city
        for city in INDIAN_CITIES
        if (
            q in city["city"].lower()
            or q in city["district"].lower()
            or q in city["state"].lower()
            or any(q == pin or pin.startswith(q) for pin in city["pincodes"])
        )
    ]


def find_nearest_city(lat: float, lon: float) -> tuple[dict[str, Any], float]:
    """Return nearest supported Indian city and distance in km."""
    best = min(INDIAN_CITIES, key=lambda c: haversine_km(lat, lon, c["lat"], c["lon"]))
    dist = round(haversine_km(lat, lon, best["lat"], best["lon"]), 1)
    return best, dist
