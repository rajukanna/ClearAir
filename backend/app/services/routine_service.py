"""India-specific Daily Routine Planner tailored to CPCB AQI and user lifestyle."""

from typing import Any

LIFESTYLE_LABELS: dict[str, str] = {
    "school": "School-going Children",
    "college": "College Students",
    "office": "Office Employees",
    "wfh": "Work-from-Home Professionals",
    "senior": "Senior Citizens",
    "homemaker": "Homemakers",
    "outdoor_worker": "Outdoor Workers",
}


def generate_daily_routine(
    *,
    city_name: str,
    aqi: int | None,
    category: str,
    lifestyle_role: str,
    completed_keys: set[str],
) -> dict[str, Any]:
    """Build Morning, Afternoon, Evening, and Night routine cards adapted to AQI and role."""
    high_pollution = aqi is not None and aqi >= 201
    moderate_pollution = aqi is not None and 101 <= aqi < 201
    role_label = LIFESTYLE_LABELS.get(lifestyle_role, "Office Employees")

    # Role-specific morning commute / activity adjustments
    morning_commute = {
        "school": "Ensure school bag includes a clean N95/cloth mask and water bottle; avoid waiting near idling school buses." if high_pollution else "Walk or cycle to school via shaded residential lanes when traffic is light.",
        "college": "Take metro/campus shuttle or carpool; skip early-morning track runs outdoors if smog is dense." if high_pollution else "Prefer metro/bus or cycling for morning classes.",
        "office": "Leave slightly off-peak or take Metro/AC electric bus with closed windows to cut roadside PM2.5 exposure." if high_pollution else "Combine metro/bus with a brisk 10-minute morning walk.",
        "wfh": "Do a 20-minute indoor yoga/stretching session instead of outdoor jogging." if high_pollution else "Take a 20-minute morning walk before starting desk work.",
        "senior": "Wait until mid-morning sun disperses ground smog before stepping out; practice gentle indoor pranayama." if high_pollution else "Enjoy an early morning park walk before traffic builds up.",
        "homemaker": "Switch on kitchen exhaust/open kitchen window before morning tadka/tea; wet-mop floors instead of dry-brooming.",
        "outdoor_worker": "Wear a well-fitted N95/FFP2 respirator during morning rush hours and take shaded hydration breaks." if high_pollution else "Stay hydrated and work on windward side of dusty work zones where possible.",
    }.get(lifestyle_role, "Check local CPCB AQI before stepping out.")

    items: list[dict[str, Any]] = [
        # Morning
        {
            "item_key": "morning_aqi_check",
            "period": "Morning",
            "title": f"Check {city_name} CPCB AQI Before Stepping Out",
            "detail": f"Current status: {category} ({aqi if aqi is not None else 'N/A'}). Plan outdoor errands only during lower-AQI windows.",
            "affordability": "Free",
        },
        {
            "item_key": "morning_activity_commute",
            "period": "Morning",
            "title": f"Morning Activity & Commute ({role_label})",
            "detail": morning_commute,
            "affordability": "Free – Low Cost",
        },
        # Afternoon
        {
            "item_key": "afternoon_ventilation",
            "period": "Afternoon",
            "title": "Safer Afternoon Ventilation & Indoor Air Refresh",
            "detail": (
                "Keep windows sealed if AQI stays >200; rely on kitchen exhaust during lunch prep."
                if high_pollution
                else "Open opposite windows for 20–30 minutes between 1 PM–4 PM when atmospheric mixing is typically strongest."
            ),
            "affordability": "Free",
        },
        {
            "item_key": "afternoon_energy_workplace",
            "period": "Afternoon",
            "title": "Energy-Efficient Household & Workplace Habits",
            "detail": "Set AC to 24–26°C with clean mesh filters, use LED/natural daylight, and group errands onto one public transit trip.",
            "affordability": "Free (Saves ₹)",
        },
        # Evening
        {
            "item_key": "evening_outdoor_transit",
            "period": "Evening",
            "title": "Evening Travel & Outdoor Exposure Management",
            "detail": (
                "Avoid evening roadside walks as cooling air traps rush-hour exhaust. Use Metro/bus or carpool home."
                if (high_pollution or moderate_pollution)
                else "Great evening for neighborhood walks or cycling on low-traffic streets."
            ),
            "affordability": "Free – Low Cost",
        },
        {
            "item_key": "evening_waste_care",
            "period": "Evening",
            "title": "Zero Waste Burning & Dry/Wet Segregation",
            "detail": "Segregate dry recyclables and wet kitchen compost; never burn dry leaves, plastic, or garden waste.",
            "affordability": "Free",
        },
        # Night
        {
            "item_key": "night_dust_control",
            "period": "Night",
            "title": "Bedroom Dust Control & Smoke-Free Sleep",
            "detail": "Damp-wipe bedroom surfaces, avoid burning mosquito coils indoors (use window mesh/vaporizer with airflow), and keep door gap seals closed.",
            "affordability": "Free – Low Cost",
        },
        {
            "item_key": "night_ventilation_prep",
            "period": "Night",
            "title": "Nighttime Ventilation & Filter Check",
            "detail": (
                "Keep bedroom windows shut overnight during winter inversion/Severe AQI and run HEPA purifier on quiet sleep mode if available."
                if high_pollution
                else "Crack a cross-ventilated window with mosquito mesh if outdoor air stays Satisfactory/Good."
            ),
            "affordability": "Free – Moderate Cost",
        },
    ]

    for item in items:
        item["completed"] = item["item_key"] in completed_keys

    completed_count = sum(1 for item in items if item["completed"])
    return {
        "city_name": city_name,
        "lifestyle_role": lifestyle_role,
        "lifestyle_label": role_label,
        "aqi": aqi,
        "category": category,
        "total_items": len(items),
        "completed_items": completed_count,
        "completion_pct": round((completed_count / len(items)) * 100) if items else 0,
        "items": items,
    }
