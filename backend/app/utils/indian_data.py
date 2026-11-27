"""Curated India-specific localization, cities, PIN codes, transport, indoor solutions, and seasonal data."""

from math import atan2, cos, radians, sin, sqrt
from typing import Any

from fastapi import HTTPException, status

SUPPORTED_LANGUAGES: dict[str, dict[str, str]] = {
    "en": {"name": "English", "native": "English"},
    "hi": {"name": "Hindi", "native": "हिन्दी"},
    "te": {"name": "Telugu", "native": "తెలుగు"},
    "ta": {"name": "Tamil", "native": "தமிழ்"},
    "kn": {"name": "Kannada", "native": "ಕನ್ನಡ"},
    "ml": {"name": "Malayalam", "native": "മലയാളം"},
    "mr": {"name": "Marathi", "native": "मराठी"},
    "bn": {"name": "Bengali", "native": "বাংলা"},
    "gu": {"name": "Gujarati", "native": "ગુજરાતી"},
    "pa": {"name": "Punjabi", "native": "ਪੰਜਾਬੀ"},
}

INDIAN_STATES_UTS: list[str] = [
    "Andhra Pradesh",
    "Assam",
    "Bihar",
    "Chandigarh",
    "Chhattisgarh",
    "Delhi",
    "Goa",
    "Gujarat",
    "Haryana",
    "Himachal Pradesh",
    "Jammu and Kashmir",
    "Jharkhand",
    "Karnataka",
    "Kerala",
    "Madhya Pradesh",
    "Maharashtra",
    "Odisha",
    "Puducherry",
    "Punjab",
    "Rajasthan",
    "Tamil Nadu",
    "Telangana",
    "Uttar Pradesh",
    "Uttarakhand",
    "West Bengal",
]

# 20+ Popular Indian cities + districts + representative PIN codes + CPCB station metadata + demo baselines
INDIAN_CITIES: list[dict[str, Any]] = [
    {
        "id": "delhi",
        "city": "Delhi",
        "district": "Central Delhi",
        "state": "Delhi",
        "lat": 28.6139,
        "lon": 77.2090,
        "pincodes": ["110001", "110002", "110005", "110092"],
        "cpcb_station": "ITO, Delhi - CPCB",
        "demo_pollutants": {"pm25": 148.0, "pm10": 268.0, "no2": 64.0, "so2": 18.0, "co": 1.85, "o3": 38.0, "nh3": 42.0},
        "demo_weather": {"temp_c": 19.5, "humidity": 68, "wind_kph": 6.4, "wind_dir": "NW", "condition": "Hazy Winter Evening"},
    },
    {
        "id": "new-delhi",
        "city": "New Delhi",
        "district": "New Delhi",
        "state": "Delhi",
        "lat": 28.6289,
        "lon": 77.2065,
        "pincodes": ["110003", "110011", "110021", "110023"],
        "cpcb_station": "Mandir Marg, New Delhi - DPCC",
        "demo_pollutants": {"pm25": 132.0, "pm10": 240.0, "no2": 58.0, "so2": 15.0, "co": 1.6, "o3": 42.0, "nh3": 36.0},
        "demo_weather": {"temp_c": 19.8, "humidity": 65, "wind_kph": 7.0, "wind_dir": "NW", "condition": "Smog / Mist"},
    },
    {
        "id": "hyderabad",
        "city": "Hyderabad",
        "district": "Hyderabad",
        "state": "Telangana",
        "lat": 17.3850,
        "lon": 78.4867,
        "pincodes": ["500001", "500032", "500081", "500034"],
        "cpcb_station": "Zoo Park, Hyderabad - TSPCB",
        "demo_pollutants": {"pm25": 46.0, "pm10": 88.0, "no2": 32.0, "so2": 11.0, "co": 0.9, "o3": 48.0, "nh3": 22.0},
        "demo_weather": {"temp_c": 26.4, "humidity": 52, "wind_kph": 11.2, "wind_dir": "E", "condition": "Partly Cloudy"},
    },
    {
        "id": "bengaluru",
        "city": "Bengaluru",
        "district": "Bengaluru Urban",
        "state": "Karnataka",
        "lat": 12.9716,
        "lon": 77.5946,
        "pincodes": ["560001", "560034", "560066", "560100"],
        "cpcb_station": "BTM Layout, Bengaluru - KSPCB",
        "demo_pollutants": {"pm25": 34.0, "pm10": 68.0, "no2": 29.0, "so2": 9.0, "co": 0.85, "o3": 44.0, "nh3": 18.0},
        "demo_weather": {"temp_c": 23.2, "humidity": 61, "wind_kph": 12.5, "wind_dir": "ESE", "condition": "Pleasant Breeze"},
    },
    {
        "id": "mumbai",
        "city": "Mumbai",
        "district": "Mumbai Suburban",
        "state": "Maharashtra",
        "lat": 19.0760,
        "lon": 72.8777,
        "pincodes": ["400001", "400050", "400076", "400093"],
        "cpcb_station": "Bandra Kurla Complex, Mumbai - MPCB",
        "demo_pollutants": {"pm25": 68.0, "pm10": 142.0, "no2": 46.0, "so2": 16.0, "co": 1.25, "o3": 51.0, "nh3": 26.0},
        "demo_weather": {"temp_c": 29.1, "humidity": 71, "wind_kph": 14.0, "wind_dir": "WNW", "condition": "Coastal Haze"},
    },
    {
        "id": "pune",
        "city": "Pune",
        "district": "Pune",
        "state": "Maharashtra",
        "lat": 18.5204,
        "lon": 73.8567,
        "pincodes": ["411001", "411004", "411038", "411057"],
        "cpcb_station": "Shivajinagar, Pune - MPCB",
        "demo_pollutants": {"pm25": 54.0, "pm10": 112.0, "no2": 36.0, "so2": 12.0, "co": 1.05, "o3": 46.0, "nh3": 20.0},
        "demo_weather": {"temp_c": 25.6, "humidity": 56, "wind_kph": 10.4, "wind_dir": "W", "condition": "Clear Sky"},
    },
    {
        "id": "chennai",
        "city": "Chennai",
        "district": "Chennai",
        "state": "Tamil Nadu",
        "lat": 13.0827,
        "lon": 80.2707,
        "pincodes": ["600001", "600017", "600042", "600113"],
        "cpcb_station": "Alandur Bus Depot, Chennai - CPCB",
        "demo_pollutants": {"pm25": 38.0, "pm10": 76.0, "no2": 28.0, "so2": 10.0, "co": 0.78, "o3": 42.0, "nh3": 19.0},
        "demo_weather": {"temp_c": 28.9, "humidity": 74, "wind_kph": 15.8, "wind_dir": "NE", "condition": "Humid Coastal Breeze"},
    },
    {
        "id": "kolkata",
        "city": "Kolkata",
        "district": "Kolkata",
        "state": "West Bengal",
        "lat": 22.5726,
        "lon": 88.3639,
        "pincodes": ["700001", "700016", "700064", "700091"],
        "cpcb_station": "Victoria Memorial, Kolkata - WBPCB",
        "demo_pollutants": {"pm25": 92.0, "pm10": 176.0, "no2": 52.0, "so2": 14.0, "co": 1.45, "o3": 40.0, "nh3": 29.0},
        "demo_weather": {"temp_c": 24.4, "humidity": 69, "wind_kph": 7.8, "wind_dir": "NNE", "condition": "Mild Haze"},
    },
    {
        "id": "ahmedabad",
        "city": "Ahmedabad",
        "district": "Ahmedabad",
        "state": "Gujarat",
        "lat": 23.0225,
        "lon": 72.5714,
        "pincodes": ["380001", "380009", "380015", "380054"],
        "cpcb_station": "Maninagar, Ahmedabad - GPCB",
        "demo_pollutants": {"pm25": 74.0, "pm10": 158.0, "no2": 44.0, "so2": 19.0, "co": 1.32, "o3": 54.0, "nh3": 25.0},
        "demo_weather": {"temp_c": 27.5, "humidity": 42, "wind_kph": 9.5, "wind_dir": "NW", "condition": "Dry & Dusty"},
    },
    {
        "id": "lucknow",
        "city": "Lucknow",
        "district": "Lucknow",
        "state": "Uttar Pradesh",
        "lat": 26.8467,
        "lon": 80.9462,
        "pincodes": ["226001", "226010", "226016", "226024"],
        "cpcb_station": "Lalbagh, Lucknow - UPPCB",
        "demo_pollutants": {"pm25": 118.0, "pm10": 212.0, "no2": 49.0, "so2": 14.0, "co": 1.58, "o3": 36.0, "nh3": 34.0},
        "demo_weather": {"temp_c": 20.6, "humidity": 66, "wind_kph": 6.0, "wind_dir": "W", "condition": "Winter Haze"},
    },
    {
        "id": "kanpur",
        "city": "Kanpur",
        "district": "Kanpur Nagar",
        "state": "Uttar Pradesh",
        "lat": 26.4499,
        "lon": 80.3319,
        "pincodes": ["208001", "208002", "208012", "208017"],
        "cpcb_station": "Nehru Nagar, Kanpur - UPPCB",
        "demo_pollutants": {"pm25": 126.0, "pm10": 228.0, "no2": 53.0, "so2": 17.0, "co": 1.65, "o3": 37.0, "nh3": 38.0},
        "demo_weather": {"temp_c": 20.9, "humidity": 64, "wind_kph": 5.8, "wind_dir": "WNW", "condition": "Dense Haze"},
    },
    {
        "id": "jaipur",
        "city": "Jaipur",
        "district": "Jaipur",
        "state": "Rajasthan",
        "lat": 26.9124,
        "lon": 75.7873,
        "pincodes": ["302001", "302015", "302018", "302021"],
        "cpcb_station": "Police Commissionerate, Jaipur - RSPCB",
        "demo_pollutants": {"pm25": 78.0, "pm10": 172.0, "no2": 41.0, "so2": 13.0, "co": 1.18, "o3": 52.0, "nh3": 24.0},
        "demo_weather": {"temp_c": 23.8, "humidity": 38, "wind_kph": 9.8, "wind_dir": "NW", "condition": "Dry Haze"},
    },
    {
        "id": "patna",
        "city": "Patna",
        "district": "Patna",
        "state": "Bihar",
        "lat": 25.5941,
        "lon": 85.1376,
        "pincodes": ["800001", "800013", "800020", "801503"],
        "cpcb_station": "IGSC Planetarium, Patna - BSPCB",
        "demo_pollutants": {"pm25": 136.0, "pm10": 248.0, "no2": 48.0, "so2": 14.0, "co": 1.72, "o3": 34.0, "nh3": 33.0},
        "demo_weather": {"temp_c": 21.4, "humidity": 70, "wind_kph": 5.2, "wind_dir": "W", "condition": "Calm & Smoggy"},
    },
    {
        "id": "chandigarh",
        "city": "Chandigarh",
        "district": "Chandigarh",
        "state": "Chandigarh",
        "lat": 30.7333,
        "lon": 76.7794,
        "pincodes": ["160001", "160017", "160022", "160036"],
        "cpcb_station": "Sector 22, Chandigarh - CPCC",
        "demo_pollutants": {"pm25": 84.0, "pm10": 154.0, "no2": 37.0, "so2": 10.0, "co": 1.12, "o3": 43.0, "nh3": 27.0},
        "demo_weather": {"temp_c": 18.6, "humidity": 62, "wind_kph": 8.4, "wind_dir": "NW", "condition": "Cool & Hazy"},
    },
    {
        "id": "gurugram",
        "city": "Gurugram",
        "district": "Gurugram",
        "state": "Haryana",
        "lat": 28.4595,
        "lon": 77.0266,
        "pincodes": ["122001", "122002", "122009", "122018"],
        "cpcb_station": "Vikas Sadan, Gurugram - HSPCB",
        "demo_pollutants": {"pm25": 141.0, "pm10": 262.0, "no2": 56.0, "so2": 16.0, "co": 1.75, "o3": 41.0, "nh3": 39.0},
        "demo_weather": {"temp_c": 19.7, "humidity": 63, "wind_kph": 6.8, "wind_dir": "NW", "condition": "NCR Winter Smog"},
    },
    {
        "id": "noida",
        "city": "Noida",
        "district": "Gautam Buddha Nagar",
        "state": "Uttar Pradesh",
        "lat": 28.5355,
        "lon": 77.3910,
        "pincodes": ["201301", "201303", "201307", "201310"],
        "cpcb_station": "Sector 62, Noida - IMD",
        "demo_pollutants": {"pm25": 144.0, "pm10": 264.0, "no2": 59.0, "so2": 17.0, "co": 1.79, "o3": 39.0, "nh3": 40.0},
        "demo_weather": {"temp_c": 19.4, "humidity": 66, "wind_kph": 6.2, "wind_dir": "NW", "condition": "NCR Smog"},
    },
    {
        "id": "visakhapatnam",
        "city": "Visakhapatnam",
        "district": "Visakhapatnam",
        "state": "Andhra Pradesh",
        "lat": 17.6868,
        "lon": 83.2185,
        "pincodes": ["530001", "530003", "530017", "530045"],
        "cpcb_station": "GVM Corporation, Visakhapatnam - APPCB",
        "demo_pollutants": {"pm25": 42.0, "pm10": 84.0, "no2": 29.0, "so2": 15.0, "co": 0.88, "o3": 45.0, "nh3": 21.0},
        "demo_weather": {"temp_c": 27.8, "humidity": 72, "wind_kph": 13.5, "wind_dir": "ENE", "condition": "Sea Breeze"},
    },
    {
        "id": "vijayawada",
        "city": "Vijayawada",
        "district": "NTR",
        "state": "Andhra Pradesh",
        "lat": 16.5062,
        "lon": 80.6480,
        "pincodes": ["520001", "520007", "520010", "520012"],
        "cpcb_station": "PWD Grounds, Vijayawada - APPCB",
        "demo_pollutants": {"pm25": 39.0, "pm10": 78.0, "no2": 26.0, "so2": 10.0, "co": 0.82, "o3": 43.0, "nh3": 19.0},
        "demo_weather": {"temp_c": 28.4, "humidity": 66, "wind_kph": 10.2, "wind_dir": "E", "condition": "Warm & Clear"},
    },
    {
        "id": "kochi",
        "city": "Kochi",
        "district": "Ernakulam",
        "state": "Kerala",
        "lat": 9.9312,
        "lon": 76.2673,
        "pincodes": ["682001", "682011", "682020", "682030"],
        "cpcb_station": "Vyttila, Kochi - Kerala SPCB",
        "demo_pollutants": {"pm25": 24.0, "pm10": 48.0, "no2": 21.0, "so2": 7.0, "co": 0.65, "o3": 38.0, "nh3": 14.0},
        "demo_weather": {"temp_c": 28.1, "humidity": 79, "wind_kph": 14.2, "wind_dir": "W", "condition": "Humid & Clean"},
    },
    {
        "id": "bhopal",
        "city": "Bhopal",
        "district": "Bhopal",
        "state": "Madhya Pradesh",
        "lat": 23.2599,
        "lon": 77.4126,
        "pincodes": ["462001", "462011", "462016", "462023"],
        "cpcb_station": "T T Nagar, Bhopal - MPPCB",
        "demo_pollutants": {"pm25": 58.0, "pm10": 118.0, "no2": 33.0, "so2": 11.0, "co": 0.96, "o3": 47.0, "nh3": 22.0},
        "demo_weather": {"temp_c": 24.2, "humidity": 48, "wind_kph": 8.9, "wind_dir": "N", "condition": "Clear Evening"},
    },
]

CITY_BY_ID: dict[str, dict[str, Any]] = {c["id"]: c for c in INDIAN_CITIES}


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
    r = 6371.0
    dlat = radians(lat2 - lat1)
    dlon = radians(lon2 - lon1)
    a = sin(dlat / 2) ** 2 + cos(radians(lat1)) * cos(radians(lat2)) * sin(dlon / 2) ** 2
    return 2 * r * atan2(sqrt(a), sqrt(1 - a))


def find_city_by_query(query: str) -> list[dict[str, Any]]:
    """Search Indian cities by city name, district, state, or 6-digit PIN code."""
    q = query.strip().lower()
    if not q:
        return INDIAN_CITIES
    matches = []
    for city in INDIAN_CITIES:
        if (
            q in city["city"].lower()
            or q in city["district"].lower()
            or q in city["state"].lower()
            or any(q == pin or pin.startswith(q) for pin in city["pincodes"])
        ):
            matches.append(city)
    return matches


def find_nearest_city(lat: float, lon: float) -> tuple[dict[str, Any], float]:
    """Return nearest supported Indian city and distance in km."""
    best = min(INDIAN_CITIES, key=lambda c: haversine_km(lat, lon, c["lat"], c["lon"]))
    dist = round(haversine_km(lat, lon, best["lat"], best["lon"]), 1)
    return best, dist


INDOOR_SOLUTIONS: list[dict[str, Any]] = [
    {
        "id": "wet-mopping",
        "title": "Wet Mopping Instead of Dry Sweeping",
        "tier": "Low Cost",
        "cost_label": "Free – ₹200",
        "min_cost_inr": 0,
        "max_cost_inr": 200,
        "what_it_does": "Traps settled fine road and construction dust in water instead of re-suspending PM10 and PM2.5 particles into breathing-height indoor air.",
        "pollutants": ["PM10", "PM2.5", "Allergens"],
        "maintenance": "Rinse mop cloth thoroughly after each room; clean daily during winter smog or summer dust.",
        "room_suitability": "All room sizes (1BHK flats to independent homes)",
    },
    {
        "id": "cross-ventilation-timing",
        "title": "AQI-Timed Cross-Ventilation & Damp Sill Wipe",
        "tier": "Free",
        "cost_label": "Free (₹0)",
        "min_cost_inr": 0,
        "max_cost_inr": 0,
        "what_it_does": "Opens windows only during lower-AQI afternoon windows (when safe) and uses damp cloths on window sills and fans.",
        "pollutants": ["CO2", "PM10", "Indoor VOCs"],
        "maintenance": "Check local CPCB AQI before opening windows; wipe ceiling fan blades weekly.",
        "room_suitability": "All room sizes",
    },
    {
        "id": "reduce-indoor-smoke",
        "title": "Eliminate Indoor Tobacco Smoke & Excessive Incense/Coils",
        "tier": "Free",
        "cost_label": "Free (₹0)",
        "min_cost_inr": 0,
        "max_cost_inr": 0,
        "what_it_does": "Prevents concentrated indoor combustion spikes. Keep puja/agarbatti near exhaust or open windows and prefer window mosquito mesh over burning coils indoors.",
        "pollutants": ["PM2.5", "CO", "Benzene/VOCs", "NO2"],
        "maintenance": "Keep prayer corners ventilated when lit; enforce zero indoor smoking.",
        "room_suitability": "Small to large rooms (especially bedrooms & prayer corners)",
    },
    {
        "id": "clean-ac-filters",
        "title": "Regular Split/Window AC Mesh Filter Washing",
        "tier": "Low Cost",
        "cost_label": "Free – ₹500",
        "min_cost_inr": 0,
        "max_cost_inr": 500,
        "what_it_does": "Clears trapped coarse dust and mold spores from AC intake filters and improves cooling efficiency.",
        "pollutants": ["PM10", "Dust", "Mold Spores"],
        "maintenance": "Rinse removable plastic mesh filters every 2–3 weeks; schedule annual coil servicing.",
        "room_suitability": "Bedrooms & living rooms with AC",
    },
    {
        "id": "kitchen-exhaust-fan",
        "title": "High-Airflow Kitchen Exhaust Fan / Chimney Venting",
        "tier": "Moderate Cost",
        "cost_label": "₹1,500 – ₹8,500 (illustrative)",
        "min_cost_inr": 1500,
        "max_cost_inr": 8500,
        "what_it_does": "Extracts cooking fumes, oil aerosols, NO2 from LPG stoves, and fine particulate matter generated during Indian tadka/frying directly outside.",
        "pollutants": ["PM2.5", "NO2", "CO", "Cooking Aerosols"],
        "maintenance": "Degrease fan blades or baffle filters every 2–4 weeks; run fan 10 minutes before and after cooking.",
        "room_suitability": "Small and medium Indian kitchens",
    },
    {
        "id": "door-window-sealing",
        "title": "Weather-Stripping & Door Bottom Dust Seals",
        "tier": "Moderate Cost",
        "cost_label": "₹400 – ₹1,800 (illustrative)",
        "min_cost_inr": 400,
        "max_cost_inr": 1800,
        "what_it_does": "Reduces infiltration of outdoor smog and road dust through gaps under doors and sliding aluminum window channels.",
        "pollutants": ["PM2.5", "PM10"],
        "maintenance": "Inspect silicone/foam strips before winter smog season and replace worn sections annually.",
        "room_suitability": "Bedrooms & study rooms (ideal paired with filtration)",
    },
    {
        "id": "hepa-air-purifier",
        "title": "True HEPA (H13) Air Purifier (Bedroom-Sized)",
        "tier": "Moderate Cost",
        "cost_label": "₹6,500 – ₹15,000 (illustrative)",
        "min_cost_inr": 6500,
        "max_cost_inr": 15000,
        "what_it_does": "Captures fine PM2.5 particles (smoke, smog, dust) via mechanical HEPA media without generating ozone. Avoid ionizers that emit ozone.",
        "pollutants": ["PM2.5", "PM10", "Pollen", "Smoke"],
        "maintenance": "Vacuum pre-filter monthly; replace HEPA filter every 6–12 months (approx. ₹1,500–₹3,000/yr depending on pollution load).",
        "room_suitability": "Small to medium bedrooms (150–300 sq ft; match CADR to room size)",
    },
    {
        "id": "high-cadr-hepa",
        "title": "High-CADR Multi-Room HEPA + Activated Carbon System",
        "tier": "Premium",
        "cost_label": "₹18,000 – ₹45,000 (illustrative)",
        "min_cost_inr": 18000,
        "max_cost_inr": 45000,
        "what_it_does": "Provides rapid air changes per hour (ACH >= 4) in larger living rooms and captures both fine particulates and gaseous odors/VOCs.",
        "pollutants": ["PM2.5", "PM10", "VOCs", "NO2 (partial via carbon)"],
        "maintenance": "Replace combined HEPA + carbon cartridge every 6–12 months; keep doors closed during Severe AQI.",
        "room_suitability": "Large living rooms & open-plan halls (350–650 sq ft)",
    },
    {
        "id": "indoor-aqi-monitor",
        "title": "Dedicated Laser-Scattering PM2.5 / CO2 Indoor Monitor",
        "tier": "Premium",
        "cost_label": "₹3,500 – ₹12,000 (illustrative)",
        "min_cost_inr": 3500,
        "max_cost_inr": 12000,
        "what_it_does": "Measures actual indoor PM2.5 and CO2 so households know when cooking spikes occur, when to ventilate, and whether filtration is effective.",
        "pollutants": ["PM2.5", "CO2", "Temperature/Humidity"],
        "maintenance": "Keep sensor intake dust-free; recalibrate or verify baseline outdoors periodically.",
        "room_suitability": "Portable across rooms",
    },
    {
        "id": "erv-filtered-ventilation",
        "title": "Filtered Fresh-Air / Energy Recovery Ventilation (ERV)",
        "tier": "Premium",
        "cost_label": "₹35,000 – ₹90,000+ (illustrative)",
        "min_cost_inr": 35000,
        "max_cost_inr": 90000,
        "what_it_does": "Supplies filtered outdoor air continuously while exhausting stale indoor CO2, keeping positive pressure that blocks unfiltered smog leaks.",
        "pollutants": ["PM2.5", "PM10", "CO2", "Indoor Pollutants"],
        "maintenance": "Replace MERV-13 / HEPA intake filters every 3–6 months; clean heat-exchange core annually.",
        "room_suitability": "Large apartments, classrooms, and clinics",
    },
]

INDOOR_PLANTS_NOTE = (
    "Important scientific note: While houseplants add greenery and comfort, controlled studies show "
    "indoor plants alone CANNOT meaningfully purify household air or remove severe PM2.5 smog. "
    "Use source control (ventilation, reduced smoke), wet mopping, and mechanical HEPA filtration for measurable PM2.5 reduction."
)

SEASONAL_AWARENESS: list[dict[str, Any]] = [
    {
        "id": "winter-smog",
        "season": "Winter Smog (Nov – Jan)",
        "regions": "Delhi NCR, Indo-Gangetic Plain (Lucknow, Kanpur, Patna, Chandigarh)",
        "drivers": [
            "Temperature inversion traps cold air and pollutants close to the ground.",
            "Lower wind speeds reduce atmospheric dispersion.",
            "Vehicular exhaust, biomass heating, industrial emissions, and regional smoke accumulate.",
        ],
        "health_risk": "Sustained Very Poor to Severe PM2.5 and PM10 episodes; heightened respiratory and cardiovascular stress.",
        "practical_actions": [
            "Shift morning walks indoors or to mid-afternoon only when CPCB AQI improves.",
            "Use properly fitted N95/FFP2 masks during outdoor commutes in Poor–Severe AQI.",
            "Seal window gaps, wet-mop daily, and follow official CPCB/GRAP stage advisories.",
        ],
    },
    {
        "id": "diwali-pollution",
        "season": "Diwali & Festive Period (Oct – Nov)",
        "regions": "Urban centers across India",
        "drivers": [
            "Firecracker combustion creates intense short-term spikes in PM2.5, PM10, SO2, and heavy metals.",
            "Often coincides with cooler autumn evenings and calm winds.",
        ],
        "health_risk": "Acute overnight AQI surges affecting children, elders, asthma patients, and pets.",
        "practical_actions": [
            "Celebrate with earthen diyas, LED lighting, and community light shows instead of firecrackers.",
            "Keep windows and doors closed during peak evening fireworks; run bedroom HEPA filtration if available.",
            "Avoid burning outdoor festive waste and monitor sensitive family members closely.",
        ],
    },
    {
        "id": "crop-residue",
        "season": "Post-Monsoon Crop Residue Season (Oct – Nov)",
        "regions": "Punjab, Haryana, Western UP, downwind NCR corridors",
        "drivers": [
            "Short turnaround windows between paddy harvesting and wheat sowing can drive stubble burning.",
            "Northwesterly winds transport smoke plumes across regional airsheds.",
        ],
        "health_risk": "Regional haze and elevated PM2.5/CO levels across multiple states simultaneously.",
        "practical_actions": [
            "Understand systemic factors: farmers often face tight sowing windows and equipment costs—avoid blaming individual communities.",
            "Support sustainable in-situ alternatives (Happy Seeder, Super SMS, bio-decomposers) and ex-situ biomass supply chains.",
            "During smoke plumes, minimize strenuous outdoor activity and prioritize indoor dust/smoke control.",
        ],
    },
    {
        "id": "summer-dust",
        "season": "Summer Dust Season (Apr – Jun)",
        "regions": "Rajasthan, Gujarat, Delhi NCR, Deccan & Central India",
        "drivers": [
            "Dry soil, pre-monsoon gusts, and dust storms elevate coarse PM10.",
            "Uncovered construction material, demolition sites, and paved-road dust resuspension.",
        ],
        "health_risk": "Eye/throat irritation and high PM10 spikes alongside heat stress.",
        "practical_actions": [
            "Keep windows shut during afternoon dust gusts; wet-mop floors rather than dry-sweeping.",
            "Report uncovered construction debris to municipal dust-control helplines.",
            "Wear protective eyewear and breathable masks near dusty arterial roads; stay hydrated.",
        ],
    },
    {
        "id": "monsoon",
        "season": "Monsoon Season (Jul – Sep)",
        "regions": "Coastal & Peninsular India (Mumbai, Kochi, Chennai, Kolkata, Hyderabad)",
        "drivers": [
            "Frequent rain washes out ambient PM10/PM2.5 ('wet deposition'), often improving outdoor AQI.",
            "High relative humidity (75–95%) increases dampness, mold spores, and dust-mite allergens indoors.",
        ],
        "health_risk": "Lower outdoor dust, but heightened indoor mold/fungal respiratory triggers.",
        "practical_actions": [
            "Fix wall seepage quickly, use exhaust fans in bathrooms/kitchens, and air out damp rooms when rain pauses.",
            "Clean AC filters and dehumidify closets to prevent musty fungal growth.",
            "Avoid burning damp garden waste or garbage, which smolders heavily in humid air.",
        ],
    },
]

CITY_TRANSPORT_NETWORKS: dict[str, list[dict[str, Any]]] = {
    "hyderabad": [
        {"mode": "Hyderabad Metro Rail", "operator": "HMRL / L&T Metro", "type": "metro", "co2_g_per_km": 28, "note": "Covers Red, Blue, and Green corridors across major IT & residential hubs."},
        {"mode": "TSRTC City & Electric Buses", "operator": "TGSRTC", "type": "bus", "co2_g_per_km": 48, "note": "Extensive radial routes including electric AC buses to IT corridors and airport."},
        {"mode": "MMTS Suburban Rail", "operator": "South Central Railway", "type": "rail", "co2_g_per_km": 24, "note": "Low-cost suburban rail connecting Secunderabad, Lingampally, Falaknuma."},
    ],
    "delhi": [
        {"mode": "Delhi Metro", "operator": "DMRC", "type": "metro", "co2_g_per_km": 26, "note": "Extensive NCR network reducing exposure to surface road traffic."},
        {"mode": "DTC & Cluster Electric Buses", "operator": "DTC / DIMTS", "type": "bus", "co2_g_per_km": 44, "note": "Growing fleet of zero-tailpipe-emission electric buses across Delhi."},
    ],
    "new-delhi": [
        {"mode": "Delhi Metro", "operator": "DMRC", "type": "metro", "co2_g_per_km": 26, "note": "High-frequency underground & elevated corridors in Central/New Delhi."},
        {"mode": "DTC Electric & CNG Buses", "operator": "DTC", "type": "bus", "co2_g_per_km": 45, "note": "Frequent arterial connectivity with dedicated bus lanes on select stretches."},
    ],
    "gurugram": [
        {"mode": "Delhi Metro Yellow Line & Rapid Metro", "operator": "DMRC / HMRTC", "type": "metro", "co2_g_per_km": 28, "note": "Connects Cyber City, Golf Course Road, and Delhi corridors."},
        {"mode": "Gurugaman City Buses", "operator": "GMCBL", "type": "bus", "co2_g_per_km": 48, "note": "City bus routes linking sectors, railway station, and metro stations."},
    ],
    "noida": [
        {"mode": "Delhi Metro Blue/Magenta & Aqua Line", "operator": "DMRC / NMRC", "type": "metro", "co2_g_per_km": 28, "note": "Connects Noida sectors, Greater Noida, and Delhi NCR."},
        {"mode": "NMRC & UPSRTC City Buses", "operator": "NMRC", "type": "bus", "co2_g_per_km": 50, "note": "Feeder and regional bus services (availability varies by sector)."},
    ],
    "bengaluru": [
        {"mode": "Namma Metro", "operator": "BMRCL", "type": "metro", "co2_g_per_km": 27, "note": "Purple & Green lines serve key east-west and north-south corridors."},
        {"mode": "BMTC Electric & Non-AC Buses", "operator": "BMTC", "type": "bus", "co2_g_per_km": 46, "note": "Vayu Vajra & feeder buses including expanding e-bus fleet."},
    ],
    "mumbai": [
        {"mode": "Mumbai Suburban Local Trains", "operator": "Western / Central / Harbour Railway", "type": "rail", "co2_g_per_km": 20, "note": "Backbone of Mumbai commuting with highest passenger efficiency."},
        {"mode": "Mumbai Metro", "operator": "MMRDA / MMOPL", "type": "metro", "co2_g_per_km": 28, "note": "Lines 1, 2A, 3 (partial), and 7 connecting suburbs and business hubs."},
        {"mode": "BEST Electric & City Buses", "operator": "BEST", "type": "bus", "co2_g_per_km": 42, "note": "Last-mile and trunk city connectivity with large e-bus adoption."},
    ],
    "chennai": [
        {"mode": "Chennai Metro", "operator": "CMRL", "type": "metro", "co2_g_per_km": 28, "note": "Air-conditioned underground/elevated corridors reducing traffic exposure."},
        {"mode": "MTC Buses & Suburban Rail", "operator": "MTC / Southern Railway", "type": "bus", "co2_g_per_km": 45, "note": "Dense bus routes and MRTS/suburban rail across Chennai."},
    ],
    "kolkata": [
        {"mode": "Kolkata Metro", "operator": "Metro Railway Kolkata", "type": "metro", "co2_g_per_km": 26, "note": "North-South & East-West corridors including Howrah connectivity."},
        {"mode": "WBTC Buses, Electric Buses & Trams", "operator": "WBTC", "type": "bus", "co2_g_per_km": 46, "note": "Public buses, ferries, and heritage tram corridors where operational."},
    ],
}

GENERAL_INDIAN_MODES: list[dict[str, Any]] = [
    {"mode": "City Public / Electric Bus", "operator": "Municipal / State Transport Undertaking", "type": "bus", "co2_g_per_km": 48, "note": "Check local municipal transit schedules; availability varies by locality."},
    {"mode": "Electric Two-Wheeler / EV Carpool", "operator": "Personal or Shared EV", "type": "ev", "co2_g_per_km": 38, "note": "Zero tailpipe PM2.5/NO2 emissions; grid lifecycle emissions included transparently."},
    {"mode": "Carpooling (3 passengers in Petrol/CNG car)", "operator": "Shared Commute", "type": "carpool", "co2_g_per_km": 57, "note": "Divides per-person fuel emissions by 3 compared to solo driving (~171 g CO2/km)."},
    {"mode": "Shared Auto-Rickshaw (CNG/Electric)", "operator": "Local Shared Para-Transit", "type": "shared_auto", "co2_g_per_km": 42, "note": "Practical last-mile connector in Indian neighborhoods where metro/bus stops are >1 km away."},
    {"mode": "Cycling (when AQI <= 150 & safe road shoulder)", "operator": "Active Mobility", "type": "cycle", "co2_g_per_km": 0, "note": "Zero emissions. Avoid strenuous cycling during Poor/Very Poor/Severe AQI."},
    {"mode": "Walking (when AQI <= 150 & shaded footpath)", "operator": "Active Mobility", "type": "walk", "co2_g_per_km": 0, "note": "Zero emissions for <2 km errands; wear N95 if AQI > 200."},
]
