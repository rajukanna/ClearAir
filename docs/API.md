# ClearAir AI India — REST API Documentation

Base URL: `/api/v1`

## Health
- `GET /health` — Service status, current IST timestamp, and configured external integrations.

## Authentication & DPDP Act 2023 Privacy
- `POST /auth/register` — Register with email, full name, password (min 8 chars), and mandatory `consent_dpdp: true`. Returns JWT bearer token.
- `POST /auth/login` — Authenticate and receive JWT bearer token.
- `GET /auth/me` *(Auth)* — Retrieve authenticated user profile & preferences.
- `PUT /auth/preferences` *(Auth)* — Update city, locality, household size, preferred language, commute method, lifestyle role, monthly budget (₹), and priority.
- `GET /auth/privacy/export` *(Auth)* — Export personal profile, saved locations, and logged impact actions as JSON (DPDP Act 2023 right of access).
- `DELETE /auth/privacy/account` *(Auth)* — Permanently delete account and cascading user records (DPDP Act 2023 right to erasure).

## Indian Locations
- `GET /locations/meta` — Supported Indian states/UTs, 10 languages, IST timezone, INR currency.
- `GET /locations/cities?q=&state=` — Search 20+ Indian cities/districts or 6-digit PIN codes. Returns 404 for unknown cities or unmapped PIN codes.
- `GET /locations/geolocate?lat=&lon=` — Map browser geolocation coordinates to the nearest Indian monitoring city.
- `GET /locations/saved` *(Auth)* — List saved family/travel locations.
- `POST /locations/saved` *(Auth)* — Save a family/travel location with optional 6-digit PIN validation.
- `DELETE /locations/saved/{location_id}` *(Auth)* — Remove a saved location.

## Air Quality, Weather & Seasonal Awareness
- `GET /aqi/standards` — Official India CPCB NAQI 6-tier category table.
- `GET /aqi/preview` — Multi-city AQI snapshot for the landing page.
- `GET /aqi/city/{city_id}?include_nearby=true&refresh=false` — Returns CPCB AQI, pollutant concentrations & sub-indices, unavailable pollutants list, station name, IST timestamp, freshness, weather, and nearby cities.
- `GET /aqi/seasonal` — Educational guidance for Winter Smog, Diwali, Crop Residue Burning, Summer Dust, and Monsoon.

## Gemini GenAI Assistant (Rate-Limited)
- `GET /assistant/examples` — Curated Indian environmental example prompts.
- `POST /assistant/ask` — Context-aware, multilingual structured guidance (`summary`, `outdoor_advice`, `indoor_actions`, `commute_tip`, `health_caution`) using real city AQI/weather. Gracefully falls back when Gemini is unavailable.
- `GET /assistant/insights/{city_id}?language=en` — Concise daily insight for the dashboard.

## Daily Routine Planner, Indoor Hub & Sustainable Transport
- `GET /planner/lifestyles` — 7 supported Indian lifestyle roles.
- `GET /planner/daily/{city_id}?lifestyle=office` — Morning, Afternoon, Evening, and Night items adapted to current CPCB AQI.
- `POST /planner/toggle` *(Auth)* — Mark routine item completed/incomplete for today (IST).
- `GET /indoor/solutions?tier=all` — Low-Cost, Moderate-Cost, and Premium Indian indoor air-quality solutions in ₹.
- `GET /transport/city/{city_id}?distance_km=10` — City-aware Indian transit modes and transparent CO2 comparison.

## Sustainability Impact Tracker, Community & Alerts
- `GET /impact/factors` — Published emission factors & scientific disclaimer (`CO2 != local PM2.5`).
- `GET /impact/summary` — Weekly/monthly CO2 avoided, 7-day time series, and badges.
- `POST /impact/actions` *(Auth)* — Log a sustainable action.
- `DELETE /impact/actions/{action_id}` *(Auth)* — Delete a logged action.
- `GET /community/posts?city_id=all&category=all` — List published community posts.
- `POST /community/posts` *(Auth)* — Create an XSS-sanitized community post.
- `POST /community/posts/{post_id}/like` — Like a community post.
- `POST /community/posts/{post_id}/report` — Report a post for moderation.
- `GET /alerts/evaluate/{city_id}` — Evaluate active AQI, PM2.5, and seasonal alerts.
- `GET /alerts/settings` / `PUT /alerts/settings` *(Auth)* — Configure custom alert thresholds.
