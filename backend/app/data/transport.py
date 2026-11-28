"""City-aware Indian sustainable public transit networks and general low-emission modes."""

from typing import Any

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
