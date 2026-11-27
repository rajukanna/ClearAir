"""Pollution alerts evaluation and user alert preference endpoints."""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.middleware.deps import get_current_user, get_optional_user
from app.models import AlertSetting, User
from app.schemas import AlertSettingsPayload
from app.services.aqi_provider import aqi_service
from app.utils.indian_data import get_city_or_404
from app.utils.time_ist import now_ist

router = APIRouter(prefix="/alerts", tags=["Pollution Alerts"])


def _default_settings_dict() -> dict:
    return {
        "aqi_threshold": 201,
        "pm25_threshold": 90.0,
        "notify_poor": True,
        "notify_very_poor": True,
        "notify_severe": True,
        "notify_seasonal": True,
        "notify_community": True,
        "browser_notifications_enabled": False,
    }


@router.get("/settings")
def get_alert_settings(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    row = db.get(AlertSetting, current_user.id)
    if not row:
        row = AlertSetting(user_id=current_user.id)
        db.add(row)
        db.commit()
        db.refresh(row)
    return {
        "aqi_threshold": row.aqi_threshold,
        "pm25_threshold": row.pm25_threshold,
        "notify_poor": row.notify_poor,
        "notify_very_poor": row.notify_very_poor,
        "notify_severe": row.notify_severe,
        "notify_seasonal": row.notify_seasonal,
        "notify_community": row.notify_community,
        "browser_notifications_enabled": row.browser_notifications_enabled,
    }


@router.put("/settings")
def update_alert_settings(
    payload: AlertSettingsPayload,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    row = db.get(AlertSetting, current_user.id)
    if not row:
        row = AlertSetting(user_id=current_user.id)
        db.add(row)
    for field, val in payload.model_dump().items():
        setattr(row, field, val)
    db.commit()
    return payload.model_dump()


@router.get("/evaluate/{city_id}")
async def evaluate_city_alerts(
    city_id: str,
    current_user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
) -> dict:
    city_data = get_city_or_404(city_id)

    aqi_data = await aqi_service.get_city_aqi(city_data)
    cfg = _default_settings_dict()
    if current_user:
        row = db.get(AlertSetting, current_user.id)
        if row:
            cfg = {
                "aqi_threshold": row.aqi_threshold,
                "pm25_threshold": row.pm25_threshold,
                "notify_poor": row.notify_poor,
                "notify_very_poor": row.notify_very_poor,
                "notify_severe": row.notify_severe,
                "notify_seasonal": row.notify_seasonal,
                "notify_community": row.notify_community,
                "browser_notifications_enabled": row.browser_notifications_enabled,
            }

    alerts: list[dict] = []
    aqi = aqi_data.get("aqi")
    pm25 = aqi_data.get("pollutants", {}).get("pm25", {}).get("value")

    if aqi is not None:
        if aqi >= 401 and cfg["notify_severe"]:
            alerts.append({
                "severity": "severe",
                "title": f"Severe CPCB AQI Alert in {city_data['city']} ({aqi})",
                "message": "Hazardous air quality. Stay indoors, keep windows sealed, avoid outdoor exertion, and follow official CPCB/GRAP advisories.",
            })
        elif 301 <= aqi <= 400 and cfg["notify_very_poor"]:
            alerts.append({
                "severity": "very_poor",
                "title": f"Very Poor AQI Alert in {city_data['city']} ({aqi})",
                "message": "Highly unhealthy air. Postpone outdoor workouts, wear N95 masks outdoors, and run indoor HEPA filtration if available.",
            })
        elif 201 <= aqi <= 300 and cfg["notify_poor"]:
            alerts.append({
                "severity": "poor",
                "title": f"Poor AQI Alert in {city_data['city']} ({aqi})",
                "message": "Unhealthy air for prolonged exposure. Sensitive groups should stay indoors and use metro/closed transit.",
            })
        elif aqi >= cfg["aqi_threshold"]:
            alerts.append({
                "severity": "custom",
                "title": f"Custom AQI Threshold Exceeded in {city_data['city']} ({aqi})",
                "message": f"Current CPCB AQI ({aqi}) exceeds your alert threshold of {cfg['aqi_threshold']}.",
            })

    if pm25 is not None and pm25 >= cfg["pm25_threshold"]:
        alerts.append({
            "severity": "pm25",
            "title": f"High PM2.5 Concentration ({pm25} µg/m³)",
            "message": f"PM2.5 exceeds your threshold ({cfg['pm25_threshold']} µg/m³). Wet-mop indoors and keep kitchen exhaust on while cooking.",
        })

    month = now_ist().month
    if cfg["notify_seasonal"] and month in (10, 11, 12, 1):
        alerts.append({
            "severity": "seasonal",
            "title": "Seasonal Winter / Post-Monsoon Smog Watch",
            "message": "Cooler nights and temperature inversions can trap evening traffic and smoke close to ground level across Indian cities.",
        })

    return {
        "city_id": city_id,
        "aqi": aqi,
        "is_demo": aqi_data["is_demo"],
        "alerts": alerts,
        "settings": cfg,
    }
