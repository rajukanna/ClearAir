"""Health and status endpoint."""

from fastapi import APIRouter

from app.config import get_settings
from app.utils.time_ist import format_ist_display, format_ist_iso

router = APIRouter(tags=["Health"])


@router.get("/health")
def health_check() -> dict:
    settings = get_settings()
    return {
        "status": "ok",
        "service": settings.app_name,
        "timestamp_ist": format_ist_iso(),
        "display_ist": format_ist_display(),
        "integrations": {
            "gemini_configured": bool(settings.gemini_api_key),
            "cpcb_data_gov_configured": bool(settings.data_gov_in_api_key),
            "openaq_configured": bool(settings.openaq_api_key),
            "openweather_configured": bool(settings.openweather_api_key),
            "open_meteo_enabled": settings.enable_open_meteo,
        },
    }
