# Deployment Guide (Google Cloud, Firebase / Vercel, Supabase)

## Recommended Production Topology

1. **Backend — Google Cloud Run**
   - Containerize `backend/` with Python 3.12/3.13 slim and `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
   - Store secrets in **Google Secret Manager** and inject as environment variables (`GEMINI_API_KEY`, `JWT_SECRET_KEY`, `DATABASE_URL`, `DATA_GOV_IN_API_KEY`, `OPENAQ_API_KEY`, `OPENWEATHER_API_KEY`).
   - Enable Google Cloud Logging and Cloud Monitoring alerts on HTTP 5xx and Gemini latency.

2. **Database — Supabase or Google Cloud SQL (PostgreSQL)**
   - Provision PostgreSQL 15+ and apply `backend/migrations/001_initial_schema.sql`.
   - Set `DATABASE_URL=postgresql+psycopg://...` in Cloud Run environment configuration.

3. **Frontend — Firebase Hosting or Vercel**
   - Build static assets in `frontend/` via `npm run build` (outputs `frontend/dist`).
   - Configure reverse proxy / rewrite `/api/*` to the Cloud Run backend service URL so the frontend never holds API keys.

## Production Security Checklist
- Replace `JWT_SECRET_KEY` with a cryptographically random 256-bit secret.
- Restrict `CORS_ORIGINS` strictly to the production frontend domain.
- Never place `GEMINI_API_KEY` or `VITE_*` secret keys in frontend code.
