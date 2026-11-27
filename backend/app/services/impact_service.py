"""Transparent Sustainability Impact calculations with explicit emission factor assumptions."""

from typing import Any

# Transparent emission-savings assumptions (India average baselines)
# Sources: India Central Electricity Authority (CEA ~0.716 kg CO2/kWh) & urban transport modal shift factors.
ACTION_FACTORS: dict[str, dict[str, Any]] = {
    "metro_commute": {
        "label": "Metro / Suburban Rail Commute (instead of solo petrol car)",
        "unit": "km",
        "co2_kg_per_unit": 0.143,  # 0.171 kg/km petrol car - 0.028 kg/km metro
        "assumption": "Assumes replacing a solo petrol car (~171 g CO2/km) with electric urban metro (~28 g CO2/km).",
    },
    "bus_commute": {
        "label": "Public / Electric Bus Commute (instead of solo petrol car)",
        "unit": "km",
        "co2_kg_per_unit": 0.123,  # 0.171 - 0.048
        "assumption": "Assumes replacing solo petrol car (~171 g CO2/km) with city bus (~48 g CO2/passenger-km).",
    },
    "carpool": {
        "label": "Carpooling (3+ riders sharing one car)",
        "unit": "km",
        "co2_kg_per_unit": 0.114,  # 0.171 - (0.171/3)
        "assumption": "Assumes sharing a 3-person carpool vs 3 solo petrol car trips (saves ~114 g CO2/km per rider).",
    },
    "ev_ride": {
        "label": "Electric 2W / EV Commute (instead of petrol 2W/car)",
        "unit": "km",
        "co2_kg_per_unit": 0.090,
        "assumption": "Includes India grid charging lifecycle (~38 g CO2/km) vs average petrol vehicle (~128 g CO2/km).",
    },
    "cycle_walk": {
        "label": "Cycling or Walking (instead of motorized ride)",
        "unit": "km",
        "co2_kg_per_unit": 0.150,
        "assumption": "Assumes replacing short motorized two-wheeler/car trips (~150 g CO2/km average).",
    },
    "electricity_saving": {
        "label": "Electricity Saved (AC at 25°C, LEDs, solar/unplugged standby)",
        "unit": "kWh",
        "co2_kg_per_unit": 0.716,
        "assumption": "Uses India CEA weighted average grid emission factor of 0.716 kg CO2 per kWh saved.",
    },
    "waste_reduction": {
        "label": "Composting & Zero Waste Burning",
        "unit": "kg_waste",
        "co2_kg_per_unit": 0.85,
        "assumption": "Conservative estimate of avoided methane & open-burning emissions (~0.85 kg CO2e per kg diverted).",
    },
    "community_cleanup": {
        "label": "Community Clean-Air / Plantation Participation",
        "unit": "hours",
        "co2_kg_per_unit": 1.20,
        "assumption": "Illustrative engagement credit (~1.2 kg CO2e equivalent per volunteer hour via avoided waste/dust).",
    },
}

IMPACT_SCIENTIFIC_DISCLAIMER = (
    "Scientific Transparency Notice: Estimated CO2 avoided reflects greenhouse gas reductions calculated from "
    "published emission factors. CO2 reduction is NOT the same as direct local PM2.5 or PM10 reduction—individual "
    "household actions cannot be claimed to lower a city's real-time AQI reading by a specific number."
)


def calculate_co2_avoided(action_type: str, quantity: float) -> tuple[float, str]:
    factor = ACTION_FACTORS[action_type]
    co2 = round(quantity * float(factor["co2_kg_per_unit"]), 3)
    return co2, str(factor["unit"])
