"""City-aware sustainable Indian transportation recommendations & emissions comparison."""

from typing import Any

from app.utils.indian_data import CITY_TRANSPORT_NETWORKS, GENERAL_INDIAN_MODES

SOLO_PETROL_CAR_G_PER_KM = 171.0
SOLO_PETROL_2W_G_PER_KM = 68.0


def get_city_transport_options(city_data: dict[str, Any], distance_km: float = 10.0, aqi: int | None = None) -> dict[str, Any]:
    """Return city-specific + general Indian transit options with transparent emissions savings."""
    city_id = city_data["id"]
    city_specific = CITY_TRANSPORT_NETWORKS.get(city_id, [])
    combined = city_specific + GENERAL_INDIAN_MODES

    options = []
    for opt in combined:
        g_per_km = float(opt["co2_g_per_km"])
        trip_co2_kg = round((g_per_km * distance_km) / 1000.0, 2)
        car_trip_kg = round((SOLO_PETROL_CAR_G_PER_KM * distance_km) / 1000.0, 2)
        saved_vs_car_kg = round(max(0.0, car_trip_kg - trip_co2_kg), 2)

        aqi_suitability = "Recommended"
        if opt["type"] in ("cycle", "walk") and aqi is not None and aqi > 150:
            aqi_suitability = "Caution: High AQI — Prefer enclosed transit or wear N95"
        elif opt["type"] == "shared_auto" and aqi is not None and aqi > 200:
            aqi_suitability = "Wear N95 mask due to open-air road dust"

        options.append(
            {
                **opt,
                "trip_distance_km": distance_km,
                "estimated_co2_kg": trip_co2_kg,
                "co2_saved_vs_petrol_car_kg": saved_vs_car_kg,
                "aqi_suitability": aqi_suitability,
            }
        )

    return {
        "city_id": city_id,
        "city": city_data["city"],
        "distance_km": distance_km,
        "aqi": aqi,
        "baseline_assumptions": {
            "solo_petrol_car_g_per_km": SOLO_PETROL_CAR_G_PER_KM,
            "solo_petrol_two_wheeler_g_per_km": SOLO_PETROL_2W_G_PER_KM,
            "availability_note": "Transit availability and exact fares vary by locality and corridor. Verify local routes with official operator portals.",
        },
        "options": options,
    }
