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

_AQI_ALERT_TIERS: tuple[tuple[int, int, str, str, str, str], ...] = (
    (
        401,
        500,
        "notify_severe",
        "severe",
        "Severe CPCB AQI Alert in {city} ({aqi})",
        "Hazardous air quality. Stay indoors, keep windows sealed, avoid outdoor exertion, and follow official CPCB/GRAP advisories.",
    ),
    (
        301,
        400,
        "notify_very_poor",
        "very_poor",
        "Very Poor AQI Alert in {city} ({aqi})",
        "Highly unhealthy air. Postpone outdoor workouts, wear N95 masks outdoors, and run indoor HEPA filtration if available.",
    ),
    (
        201,
        300,
        "notify_poor",
        "poor",
        "Poor AQI Alert in {city} ({aqi})",
        "Unhealthy air for prolonged exposure. Sensitive groups should stay indoors and use metro/closed transit.",
    ),
)

_SEASONAL_WINTER_MONTHS = (10, 11, 12, 1)


def _serialize_alert_settings(row: AlertSetting | None) -> dict:
    """Convert an AlertSetting ORM row to a dictionary, falling back to safe defaults."""
    if row is None:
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


def _evaluate_aqi_tier_alert(city_name: str, aqi: int, cfg: dict) -> dict | None:
    """Return the highest-severity CPCB or custom-threshold alert matching the current AQI."""
    for min_val, max_val, flag_key, severity, title_tpl, message in _AQI_ALERT_TIERS:
        if min_val <= aqi <= max_val and cfg[flag_key]:
            return {
                "severity": severity,
                "title": title_tpl.format(city=city_name, aqi=aqi),
                "message": message,
            }
    if aqi >= cfg["aqi_threshold"]:
        return {
            "severity": "custom",
            "title": f"Custom AQI Threshold Exceeded in {city_name} ({aqi})",
            "message": f"Current CPCB AQI ({aqi}) exceeds your alert threshold of {cfg['aqi_threshold']}.",
        }
    return None


@router.get("/settings")
def get_alert_settings(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    """Return or initialize the authenticated user's pollution alert preferences."""
    row = db.get(AlertSetting, current_user.id)
    if not row:
        row = AlertSetting(user_id=current_user.id)
        db.add(row)
        db.commit()
        db.refresh(row)
    return _serialize_alert_settings(row)


@router.put("/settings")
def update_alert_settings(
    payload: AlertSettingsPayload,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    """Update custom AQI, PM2.5, and browser notification alert rules."""
    row = db.get(AlertSetting, current_user.id)
    if not row:
        row = AlertSetting(user_id=current_user.id)
        db.add(row)
    data = payload.model_dump()
    for field, val in data.items():
        setattr(row, field, val)
    db.commit()
    return data


@router.get("/evaluate/{city_id}")
async def evaluate_city_alerts(
    city_id: str,
    current_user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
) -> dict:
    """Evaluate active CPCB AQI, PM2.5, and seasonal smog alerts for an Indian city."""
    city_data = get_city_or_404(city_id)
    aqi_data = await aqi_service.get_city_aqi(city_data)

    row = db.get(AlertSetting, current_user.id) if current_user else None
    cfg = _serialize_alert_settings(row)

    alerts: list[dict] = []
    aqi = aqi_data.get("aqi")
    pm25 = aqi_data.get("pollutants", {}).get("pm25", {}).get("value")

    if aqi is not None:
        aqi_alert = _evaluate_aqi_tier_alert(city_data["city"], aqi, cfg)
        if aqi_alert is not None:
            alerts.append(aqi_alert)

    if pm25 is not None and pm25 >= cfg["pm25_threshold"]:
        alerts.append({
            "severity": "pm25",
            "title": f"High PM2.5 Concentration ({pm25} µg/m³)",
            "message": f"PM2.5 exceeds your threshold ({cfg['pm25_threshold']} µg/m³). Wet-mop indoors and keep kitchen exhaust on while cooking.",
        })

    if cfg["notify_seasonal"] and now_ist().month in _SEASONAL_WINTER_MONTHS:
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
