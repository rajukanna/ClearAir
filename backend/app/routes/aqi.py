"""Indian Air Quality (CPCB scale), weather, nearby stations, and seasonal awareness endpoints."""

import asyncio

from fastapi import APIRouter, HTTPException, Query, status

from app.services.aqi_provider import aqi_service
from app.services.weather_provider import weather_service
from app.utils.cpcb import CPCB_CATEGORIES
from app.utils.indian_data import CITY_BY_ID, SEASONAL_AWARENESS, get_city_or_404

router = APIRouter(prefix="/aqi", tags=["Air Quality & Weather"])


@router.get("/standards")
def get_cpcb_standards() -> dict:
    return {
        "framework": "Central Pollution Control Board (CPCB) National Air Quality Index, India",
        "categories": [
            {
                "range": f"{c.min_aqi}–{c.max_aqi}",
                "min_aqi": c.min_aqi,
                "max_aqi": c.max_aqi,
                "category": c.category,
                "status": c.status,
                "color_token": c.color_token,
                "advisory": c.advisory,
            }
            for c in CPCB_CATEGORIES
        ],
    }


@router.get("/seasonal")
def get_seasonal_awareness() -> dict:
    return {"seasons": SEASONAL_AWARENESS}


@router.get("/city/{city_id}")
async def get_city_air_quality(
    city_id: str,
    include_nearby: bool = Query(default=True),
    refresh: bool = Query(default=False),
) -> dict:
    city_data = get_city_or_404(city_id)

    aqi_data, weather_data = await asyncio.gather(
        aqi_service.get_city_aqi(city_data, force_refresh=refresh),
        weather_service.get_weather(city_data),
    )
    nearby = await aqi_service.get_nearby_aqi(city_data) if include_nearby else []

    return {
        "air_quality": aqi_data,
        "weather": weather_data,
        "nearby_cities": nearby,
    }


@router.get("/preview")
async def get_landing_city_previews() -> dict:
    """Return CPCB AQI preview across flagship Indian cities concurrently."""
    featured_ids = ["delhi", "hyderabad", "bengaluru", "mumbai", "kolkata", "chennai"]
    cities = [CITY_BY_ID[cid] for cid in featured_ids]
    results = await asyncio.gather(*(aqi_service.get_city_aqi(c) for c in cities))
    items = [
        {
            "city_id": c["id"],
            "city": c["city"],
            "state": c["state"],
            "aqi": data["aqi"],
            "category": data["category"],
            "status": data["status"],
            "color_token": data["color_token"],
            "pm25": data["pollutants"]["pm25"]["value"],
            "is_demo": data["is_demo"],
            "data_mode": data["data_mode"],
        }
        for c, data in zip(cities, results)
    ]
    return {"cities": items}
