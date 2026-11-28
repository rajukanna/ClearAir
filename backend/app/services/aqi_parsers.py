"""Pollutant normalization and CPCB NAQI payload builders for AQI providers."""

from datetime import datetime
from typing import Any, Optional

from app.utils.cpcb import classify_cpcb_aqi, compute_cpcb_aqi
from app.utils.time_ist import compute_freshness_label, format_ist_display, format_ist_iso

POLLUTANT_UNITS: dict[str, str] = {
    "pm25": "µg/m³",
    "pm10": "µg/m³",
    "no2": "µg/m³",
    "so2": "µg/m³",
    "co": "mg/m³",
    "o3": "µg/m³",
    "nh3": "µg/m³",
}

CPCB_KEY_ALIAS: dict[str, str] = {
    "PM2.5": "pm25",
    "PM10": "pm10",
    "NO2": "no2",
    "SO2": "so2",
    "CO": "co",
    "OZONE": "o3",
    "O3": "o3",
    "NH3": "nh3",
}


def empty_pollutants() -> dict[str, Optional[float]]:
    """Return an empty pollutant map initialized to None for all tracked CPCB species."""
    return {key: None for key in POLLUTANT_UNITS}


def build_aqi_payload(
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
    category_meta = classify_cpcb_aqi(aqi_value)
    freshness, age_minutes = compute_freshness_label(updated_at)

    unavailable = [k.upper() for k in POLLUTANT_UNITS if pollutants.get(k) is None]
    pollutant_details = {
        key: {"value": pollutants.get(key), "unit": unit, "sub_index": sub_indices.get(key)}
        for key, unit in POLLUTANT_UNITS.items()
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
        "category": category_meta.category,
        "status": category_meta.status,
        "color_token": category_meta.color_token,
        "advisory": category_meta.advisory,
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


def parse_cpcb_records(
    records: list[dict[str, Any]],
    fallback_station: str,
) -> tuple[str, dict[str, Optional[float]]] | None:
    """Extract pollutant averages for the primary station from data.gov.in CPCB records."""
    if not records:
        return None
    station_name = str(records[0].get("station") or fallback_station)
    pollutants = empty_pollutants()
    for rec in records:
        if rec.get("station") != station_name:
            continue
        pid = CPCB_KEY_ALIAS.get(str(rec.get("pollutant_id", "")).upper())
        if not pid:
            continue
        try:
            pollutants[pid] = round(float(rec["pollutant_avg"]), 2)
        except (KeyError, TypeError, ValueError):
            continue
    if all(v is None for v in pollutants.values()):
        return None
    return station_name, pollutants


def parse_openaq_latest(
    loc: dict[str, Any],
    latest_results: list[dict[str, Any]],
) -> dict[str, Optional[float]] | None:
    """Map OpenAQ v3 sensor readings onto tracked pollutant keys."""
    sensors = {s["id"]: s.get("parameter", {}).get("name") for s in loc.get("sensors", [])}
    pollutants = empty_pollutants()
    for item in latest_results:
        pname = sensors.get(item.get("sensorsId"))
        val = item.get("value")
        if pname in pollutants and isinstance(val, (int, float)) and val >= 0:
            pollutants[pname] = round(float(val), 2)
    return None if all(v is None for v in pollutants.values()) else pollutants


def parse_open_meteo_current(cur: dict[str, Any]) -> dict[str, Optional[float]] | None:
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
    pollutants = empty_pollutants()
    for target, source_key in field_map.items():
        val = cur.get(source_key)
        if val is not None:
            pollutants[target] = round(float(val), 1)
    # Open-Meteo CO is reported in ug/m3; CPCB CO breakpoints require mg/m3.
    if co_ug is not None:
        pollutants["co"] = round(float(co_ug) / 1000.0, 2)
    return pollutants
