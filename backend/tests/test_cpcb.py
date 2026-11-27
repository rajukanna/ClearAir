"""Tests for India CPCB National AQI calculation & classification and bounded TTL cache."""

from app.utils.cache import TTLCache
from app.utils.cpcb import classify_cpcb_aqi, compute_cpcb_aqi, compute_sub_index


def test_cpcb_categories_boundaries():
    assert classify_cpcb_aqi(25).category == "Good"
    assert classify_cpcb_aqi(50).status == "Healthy"
    assert classify_cpcb_aqi(75).category == "Satisfactory"
    assert classify_cpcb_aqi(150).category == "Moderate"
    assert classify_cpcb_aqi(250).category == "Poor"
    assert classify_cpcb_aqi(350).category == "Very Poor"
    assert classify_cpcb_aqi(450).category == "Severe"
    assert classify_cpcb_aqi(450).status == "Hazardous"
    assert classify_cpcb_aqi(None).category == "Unavailable"


def test_cpcb_sub_index_and_max():
    assert compute_sub_index("pm25", 30.0) == 50
    assert compute_sub_index("pm25", 60.0) == 100
    assert compute_sub_index("pm25", 250.0) == 400
    assert compute_sub_index("pm25", None) is None

    aqi, prominent, subs = compute_cpcb_aqi({"pm25": 120.0, "pm10": 100.0, "nh3": None})
    assert aqi == 300
    assert prominent == "pm25"
    assert "nh3" not in subs


def test_ttl_cache_bounded_eviction():
    cache: TTLCache[int] = TTLCache(max_size=2, default_ttl_seconds=60)
    cache.set("a", 1)
    cache.set("b", 2)
    assert cache.get("a") == 1  # 'a' becomes MRU
    cache.set("c", 3)  # evicts 'b'
    assert cache.get("b") is None
    assert cache.get("a") == 1
    assert cache.get("c") == 3
