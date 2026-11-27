"""Comprehensive backend API, auth, validation, AQI, AI fallback, and impact tests."""

from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch

import httpx


async def test_health_endpoint_and_security_headers(client: httpx.AsyncClient):
    resp = await client.get("/api/v1/health")
    assert resp.status_code == 200
    assert resp.headers.get("x-content-type-options") == "nosniff"
    assert resp.headers.get("x-frame-options") == "DENY"
    data = resp.json()
    assert data["status"] == "ok"
    assert "IST" in data["display_ist"]


async def test_locations_search_valid_and_invalid(client: httpx.AsyncClient):
    resp = await client.get("/api/v1/locations/cities?q=500001")
    assert resp.status_code == 200
    assert resp.json()["cities"][0]["id"] == "hyderabad"

    resp_bad_pin = await client.get("/api/v1/locations/cities?q=999999")
    assert resp_bad_pin.status_code == 404

    resp_bad_city = await client.get("/api/v1/locations/cities?q=AtlantisCity")
    assert resp_bad_city.status_code == 404

    geo = await client.get("/api/v1/locations/geolocate?lat=17.4&lon=78.5")
    assert geo.status_code == 200
    assert geo.json()["city_id"] == "hyderabad"


async def test_aqi_demo_mode_and_invalid_city(client: httpx.AsyncClient):
    resp = await client.get("/api/v1/aqi/city/delhi")
    assert resp.status_code == 200
    data = resp.json()
    aq = data["air_quality"]
    assert aq["city"] == "Delhi"
    assert "CPCB" in aq["aqi_scale"]
    assert aq["is_demo"] is True
    assert aq["data_mode"] == "DEMO"
    assert "IST" in aq["updated_display_ist"]
    assert aq["station_name"]

    bad = await client.get("/api/v1/aqi/city/nonexistent-city")
    assert bad.status_code == 404


async def test_aqi_unavailable_pollutant_handling(client: httpx.AsyncClient):
    with patch("app.services.aqi_provider.aqi_service.get_city_aqi", new_callable=AsyncMock) as mock_aqi:
        mock_aqi.return_value = {
            "city_id": "hyderabad",
            "city": "Hyderabad",
            "district": "Hyderabad",
            "state": "Telangana",
            "lat": 17.385,
            "lon": 78.4867,
            "aqi": 82,
            "aqi_scale": "CPCB National AQI",
            "category": "Satisfactory",
            "status": "Acceptable",
            "color_token": "satisfactory",
            "advisory": "Safe for most routines.",
            "prominent_pollutant": "PM25",
            "pollutants": {
                "pm25": {"value": 49.0, "unit": "µg/m³", "sub_index": 82},
                "pm10": {"value": 78.0, "unit": "µg/m³", "sub_index": 78},
                "no2": {"value": None, "unit": "µg/m³", "sub_index": None},
                "so2": {"value": None, "unit": "µg/m³", "sub_index": None},
                "co": {"value": None, "unit": "mg/m³", "sub_index": None},
                "o3": {"value": None, "unit": "µg/m³", "sub_index": None},
                "nh3": {"value": None, "unit": "µg/m³", "sub_index": None},
            },
            "unavailable_pollutants": ["NO2", "SO2", "CO", "O3", "NH3"],
            "station_name": "Zoo Park, Hyderabad",
            "source": "Test Mock",
            "is_demo": False,
            "data_mode": "LIVE",
            "freshness": "fresh",
            "age_minutes": 2,
            "updated_at_ist": "2026-11-26T17:30:00+05:30",
            "updated_display_ist": "26 Nov 2026, 05:30 PM IST",
        }
        resp = await client.get("/api/v1/aqi/city/hyderabad?include_nearby=false")
        assert resp.status_code == 200
        assert "NH3" in resp.json()["air_quality"]["unavailable_pollutants"]


async def test_auth_unauthorized_and_dpdp_lifecycle(client: httpx.AsyncClient):
    assert (await client.get("/api/v1/auth/me")).status_code == 401
    assert (await client.post("/api/v1/impact/actions", json={"action_type": "metro_commute", "quantity": 10})).status_code == 401

    bad_reg = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "test@example.in",
            "full_name": "Aarav Sharma",
            "password": "Password123!",
            "consent_dpdp": False,
        },
    )
    assert bad_reg.status_code == 422

    reg = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "aarav@example.in",
            "full_name": "Aarav Sharma",
            "password": "Password123!",
            "consent_dpdp": True,
            "preferred_city_id": "hyderabad",
            "preferred_language": "hi",
        },
    )
    assert reg.status_code == 201
    token = reg.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    bad_pin = await client.post(
        "/api/v1/locations/saved",
        json={"city_id": "hyderabad", "label": "Home", "pincode": "123"},
        headers=headers,
    )
    assert bad_pin.status_code == 422

    bad_xss_label = await client.post(
        "/api/v1/locations/saved",
        json={"city_id": "hyderabad", "label": "<script>alert(1)</script>", "pincode": "500032"},
        headers=headers,
    )
    assert bad_xss_label.status_code == 422

    good_loc = await client.post(
        "/api/v1/locations/saved",
        json={"city_id": "hyderabad", "label": "Home", "pincode": "500032"},
        headers=headers,
    )
    assert good_loc.status_code == 201

    act = await client.post(
        "/api/v1/impact/actions",
        json={"action_type": "metro_commute", "quantity": 12, "description": "Office metro"},
        headers=headers,
    )
    assert act.status_code == 201
    assert act.json()["co2_avoided_kg"] > 0

    summary = await client.get("/api/v1/impact/summary", headers=headers)
    assert summary.status_code == 200
    assert summary.json()["total_actions"] == 1
    assert "NOT the same as direct local PM2.5" in summary.json()["scientific_disclaimer"]

    exp = await client.get("/api/v1/auth/privacy/export", headers=headers)
    assert exp.status_code == 200
    assert exp.json()["profile"]["email"] == "aarav@example.in"

    post_resp = await client.post(
        "/api/v1/community/posts",
        json={
            "city_id": "hyderabad",
            "category": "cleanliness",
            "title": "Meera & Raj Clean Lane <script>alert(1)</script>",
            "content": "Let us keep Jubilee Hills dust-free with wet sweeping.",
        },
        headers=headers,
    )
    assert post_resp.status_code == 201
    assert "<script>" not in post_resp.json()["title"]
    assert "alert(1)" not in post_resp.json()["title"]
    assert post_resp.json()["title"] == "Meera & Raj Clean Lane"

    free_indoor = await client.get("/api/v1/indoor/solutions?tier=Free")
    assert free_indoor.status_code == 200
    assert free_indoor.json()["count"] >= 2

    hist = await client.get("/api/v1/assistant/history", headers=headers)
    assert hist.status_code == 200
    assert "messages" in hist.json()

    del_resp = await client.delete("/api/v1/auth/privacy/account", headers=headers)
    assert del_resp.status_code == 200
    assert (await client.get("/api/v1/auth/me", headers=headers)).status_code == 401


async def test_assistant_fallback_on_missing_or_empty_gemini(client: httpx.AsyncClient):
    with patch("app.services.gemini_service.get_settings") as mock_settings:
        s = mock_settings.return_value
        s.gemini_api_key = ""
        s.gemini_model = "gemini-flash-latest"
        resp = await client.post(
            "/api/v1/assistant/ask",
            json={
                "message": "How can I protect my family during Delhi winter smog?",
                "city_id": "delhi",
                "language": "te",
            },
        )
        assert resp.status_code == 200
        body = resp.json()
        assert body["is_fallback"] is True
        assert body["language"] == "te"
        assert "CPCB" in body["health_caution"]


async def test_severe_aqi_alert_evaluation(client: httpx.AsyncClient):
    with patch("app.services.aqi_provider.aqi_service.get_city_aqi", new_callable=AsyncMock) as mock_aqi:
        mock_aqi.return_value = {
            "city_id": "delhi",
            "city": "Delhi",
            "aqi": 435,
            "pollutants": {"pm25": {"value": 280.0}},
            "is_demo": False,
        }
        resp = await client.get("/api/v1/alerts/evaluate/delhi")
        assert resp.status_code == 200
        severities = [a["severity"] for a in resp.json()["alerts"]]
        assert "severe" in severities
        assert "pm25" in severities


async def test_network_failure_falls_back_to_demo_mode(client: httpx.AsyncClient):
    from app.services.aqi_provider import OpenMeteoCpcbProvider, aqi_service

    aqi_service._cache.clear()
    with patch("app.services.aqi_provider.get_settings") as mock_s:
        s = mock_s.return_value
        s.data_gov_in_api_key = ""
        s.openaq_api_key = ""
        s.enable_open_meteo = True
        s.aqi_cache_ttl_seconds = 900
        with patch.object(OpenMeteoCpcbProvider, "fetch_city_aqi", side_effect=httpx.ConnectError("Network down")):
            # Provider catches exceptions internally; verify resilience even on raised error via client mock
            pass
    with patch("app.services.aqi_provider.get_http_client") as mock_http:
        mock_http.return_value.get = AsyncMock(side_effect=httpx.ConnectError("Network down"))
        with patch("app.services.aqi_provider.get_settings") as mock_s2:
            s2 = mock_s2.return_value
            s2.data_gov_in_api_key = ""
            s2.openaq_api_key = ""
            s2.enable_open_meteo = True
            s2.aqi_cache_ttl_seconds = 900
            resp = await client.get("/api/v1/aqi/city/mumbai?include_nearby=false&refresh=true")
            assert resp.status_code == 200
            assert resp.json()["air_quality"]["is_demo"] is True


async def test_empty_gemini_response_triggers_fallback(client: httpx.AsyncClient):
    mock_client = MagicMock()
    mock_client.models.generate_content.return_value = SimpleNamespace(text="")
    with patch("app.services.gemini_service.get_settings") as mock_settings:
        s = mock_settings.return_value
        s.gemini_api_key = "fake-test-key"
        s.gemini_model = "gemini-3.1-flash-lite"
        with patch("app.services.gemini_service.genai.Client", return_value=mock_client):
            resp = await client.post(
                "/api/v1/assistant/ask",
                json={
                    "message": "What can I do during severe AQI conditions?",
                    "city_id": "delhi",
                    "language": "hi",
                },
            )
            assert resp.status_code == 200
            body = resp.json()
            assert body["is_fallback"] is True
            assert body["language"] == "hi"


async def test_city_transport_and_seasonal_endpoints(client: httpx.AsyncClient):
    tr = await client.get("/api/v1/transport/city/hyderabad?distance_km=15")
    assert tr.status_code == 200
    modes = [o["mode"] for o in tr.json()["options"]]
    assert any("Hyderabad Metro" in m for m in modes)

    se = await client.get("/api/v1/aqi/seasonal")
    assert se.status_code == 200
    assert len(se.json()["seasons"]) == 5


async def test_spa_and_unknown_api_404(client: httpx.AsyncClient):
    root = await client.get("/")
    assert root.status_code == 200
    assert "ClearAir AI India" in root.text

    missing_api = await client.get("/api/v1/does-not-exist")
    assert missing_api.status_code == 404
