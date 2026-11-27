"""Official India CPCB National Air Quality Index (NAQI) calculation & categorization.

Reference: Central Pollution Control Board (CPCB), National Air Quality Index,
Ministry of Environment, Forest & Climate Change, Government of India.
Units:
  - PM2.5, PM10, NO2, SO2, O3, NH3: ug/m3
  - CO: mg/m3
"""

from dataclasses import dataclass
from typing import Optional


@dataclass(frozen=True)
class CpcbCategoryInfo:
    category: str
    status: str
    min_aqi: int
    max_aqi: int
    color_token: str
    advisory: str


CPCB_CATEGORIES: tuple[CpcbCategoryInfo, ...] = (
    CpcbCategoryInfo(
        category="Good",
        status="Healthy",
        min_aqi=0,
        max_aqi=50,
        color_token="good",
        advisory="Minimal impact. Ideal conditions for outdoor exercise, walking, and natural cross-ventilation.",
    ),
    CpcbCategoryInfo(
        category="Satisfactory",
        status="Acceptable",
        min_aqi=51,
        max_aqi=100,
        color_token="satisfactory",
        advisory="Minor breathing discomfort possible for unusually sensitive individuals. Safe for most outdoor routines.",
    ),
    CpcbCategoryInfo(
        category="Moderate",
        status="Caution",
        min_aqi=101,
        max_aqi=200,
        color_token="moderate",
        advisory="Breathing discomfort possible for people with lung/heart conditions, children, and older adults. Prefer low-traffic routes.",
    ),
    CpcbCategoryInfo(
        category="Poor",
        status="Unhealthy",
        min_aqi=201,
        max_aqi=300,
        color_token="poor",
        advisory="Breathing discomfort to most people on prolonged exposure. Shift intense workouts indoors and use N95 masks near heavy traffic.",
    ),
    CpcbCategoryInfo(
        category="Very Poor",
        status="Highly Unhealthy",
        min_aqi=301,
        max_aqi=400,
        color_token="very_poor",
        advisory="Respiratory illness risk on prolonged exposure. Keep windows sealed during peak smog hours and run HEPA filtration if available.",
    ),
    CpcbCategoryInfo(
        category="Severe",
        status="Hazardous",
        min_aqi=401,
        max_aqi=500,
        color_token="severe",
        advisory="Affects healthy people and seriously impacts sensitive groups. Avoid outdoor exertion and follow official CPCB/GRAP and local health advisories.",
    ),
)

# Official CPCB linear interpolation breakpoints: (c_low, c_high, i_low, i_high)
CPCB_BREAKPOINTS: dict[str, list[tuple[float, float, int, int]]] = {
    "pm25": [
        (0.0, 30.0, 0, 50),
        (30.0, 60.0, 51, 100),
        (60.0, 90.0, 101, 200),
        (90.0, 120.0, 201, 300),
        (120.0, 250.0, 301, 400),
        (250.0, 500.0, 401, 500),
    ],
    "pm10": [
        (0.0, 50.0, 0, 50),
        (50.0, 100.0, 51, 100),
        (100.0, 250.0, 101, 200),
        (250.0, 350.0, 201, 300),
        (350.0, 430.0, 301, 400),
        (430.0, 600.0, 401, 500),
    ],
    "no2": [
        (0.0, 40.0, 0, 50),
        (40.0, 80.0, 51, 100),
        (80.0, 180.0, 101, 200),
        (180.0, 280.0, 201, 300),
        (280.0, 400.0, 301, 400),
        (400.0, 800.0, 401, 500),
    ],
    "o3": [
        (0.0, 50.0, 0, 50),
        (50.0, 100.0, 51, 100),
        (100.0, 168.0, 101, 200),
        (168.0, 208.0, 201, 300),
        (208.0, 748.0, 301, 400),
        (748.0, 1000.0, 401, 500),
    ],
    "co": [  # mg/m3
        (0.0, 1.0, 0, 50),
        (1.0, 2.0, 51, 100),
        (2.0, 10.0, 101, 200),
        (10.0, 17.0, 201, 300),
        (17.0, 34.0, 301, 400),
        (34.0, 50.0, 401, 500),
    ],
    "so2": [
        (0.0, 40.0, 0, 50),
        (40.0, 80.0, 51, 100),
        (80.0, 380.0, 101, 200),
        (380.0, 800.0, 201, 300),
        (800.0, 1600.0, 301, 400),
        (1600.0, 2400.0, 401, 500),
    ],
    "nh3": [
        (0.0, 200.0, 0, 50),
        (200.0, 400.0, 51, 100),
        (400.0, 800.0, 101, 200),
        (800.0, 1200.0, 201, 300),
        (1200.0, 1800.0, 301, 400),
        (1800.0, 2400.0, 401, 500),
    ],
}


def compute_sub_index(pollutant: str, concentration: Optional[float]) -> Optional[int]:
    """Compute CPCB sub-index for a single pollutant concentration."""
    if concentration is None or concentration < 0:
        return None
    table = CPCB_BREAKPOINTS.get(pollutant)
    if not table:
        return None

    for c_low, c_high, i_low, i_high in table:
        if concentration <= c_high:
            if c_high == c_low:
                return i_high
            sub = ((i_high - i_low) / (c_high - c_low)) * (concentration - c_low) + i_low
            return max(0, min(500, round(sub)))
    return 500


def compute_cpcb_aqi(pollutants: dict[str, Optional[float]]) -> tuple[Optional[int], Optional[str], dict[str, int]]:
    """Compute overall CPCB AQI (max sub-index), prominent pollutant, and sub-indices map."""
    sub_indices: dict[str, int] = {}
    for key, val in pollutants.items():
        sub = compute_sub_index(key, val)
        if sub is not None:
            sub_indices[key] = sub

    if not sub_indices:
        return None, None, {}

    prominent = max(sub_indices, key=lambda k: sub_indices[k])
    return sub_indices[prominent], prominent, sub_indices


def classify_cpcb_aqi(aqi: Optional[int]) -> CpcbCategoryInfo:
    """Return official CPCB category info for an AQI integer (clamped 0-500)."""
    if aqi is None:
        return CpcbCategoryInfo(
            category="Unavailable",
            status="Unknown",
            min_aqi=0,
            max_aqi=500,
            color_token="unknown",
            advisory="Live AQI measurement is currently unavailable for this location.",
        )
    clamped = max(0, min(500, int(round(aqi))))
    for cat in CPCB_CATEGORIES:
        if cat.min_aqi <= clamped <= cat.max_aqi:
            return cat
    return CPCB_CATEGORIES[-1]
