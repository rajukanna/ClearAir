"""India-specific Sustainable Transportation endpoints."""

from fastapi import APIRouter, Query

from app.services.aqi_provider import aqi_service
from app.services.transport_service import get_city_transport_options
from app.utils.indian_data import get_city_or_404

router = APIRouter(prefix="/transport", tags=["Sustainable Transportation"])


@router.get("/city/{city_id}")
async def get_sustainable_transport(
    city_id: str,
    distance_km: float = Query(default=10.0, gt=0.5, le=200.0),
) -> dict:
    city_data = get_city_or_404(city_id)
    aqi_data = await aqi_service.get_city_aqi(city_data)
    return get_city_transport_options(city_data, distance_km=distance_km, aqi=aqi_data["aqi"])
