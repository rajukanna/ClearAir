# ClearAir AI India

**Breathe Smarter. Live Cleaner. Build a Healthier India.**

ClearAir AI India is a full-stack, GenAI-powered environmental companion engineered specifically for Indian households, schools, commuters, and communities navigating severe winter smog, construction/road dust, vehicular emissions, and seasonal air-quality challenges.

## Key Capabilities

1. **India CPCB National AQI Dashboard & Provider Abstraction**
   - Implements official CPCB NAQI sub-index breakpoints (`0–50 Good` through `401–500 Severe`) for PM2.5, PM10, NO2, SO2, CO, O3, and NH3.
   - Prioritizes official CPCB / `data.gov.in` feeds, OpenAQ v3, and Open-Meteo raw concentrations (converted via official CPCB breakpoints), with an explicit **Demo Mode** indicator whenever live feeds are unavailable.
   - Displays monitoring station names, IST (`UTC+5:30`) timestamps, freshness status, and unavailable sensors transparently.

2. **Multilingual Google Gemini Environmental Assistant**
   - Supports **10 Indian languages** with proper Unicode font stacks: English, Hindi (`हिन्दी`), Telugu (`తెలుగు`), Tamil (`தமிழ்`), Kannada (`ಕನ್ನಡ`), Malayalam (`മലയാളം`), Marathi (`मराठी`), Bengali (`বাংলা`), Gujarati (`ગુજરાતી`), and Punjabi (`ਪੰਜਾਬੀ`).
   - Provides structured, budget-aware (`₹`) recommendations grounded in live city AQI/weather, with non-medical disclaimers and official CPCB advisories for Poor/Very Poor/Severe episodes.

3. **India-Specific Daily Routine Planner & Affordable Indoor Hub**
   - Morning, Afternoon, Evening, and Night checklists tailored to 7 Indian lifestyles (School children, College students, Office employees, WFH, Senior citizens, Homemakers, Outdoor workers).
   - Indoor Air Quality Hub prioritizes Free and Low-Cost habits (`₹0–₹500`) before Moderate/Premium filtration, with explicit scientific guidance that indoor plants alone do not purify household air.

4. **Sustainable Transport, Seasonal Awareness, Community Hub & Impact Tracker**
   - City-aware Indian public transit recommendations (Hyderabad Metro/TSRTC, Delhi Metro/DTC, Namma Metro/BMTC, Mumbai Local/BEST, Chennai Metro/MTC, Kolkata Metro/WBTC).
   - Transparent CO2 avoided calculations with explicit emission-factor assumptions and scientific separation from local PM2.5/PM10.
   - Community Hub with XSS sanitization and abuse reporting, plus DPDP Act 2023 privacy controls (consent, data export, account deletion).

## Project Structure

```
ClearAir/
├── .env.example
├── backend/
│   ├── app/
│   │   ├── routes/        # FastAPI REST endpoints
│   │   ├── services/      # AQI, Weather, Gemini, Routine, Transport, Impact services
│   │   ├── models/        # SQLAlchemy ORM models
│   │   ├── schemas/       # Pydantic v2 validation schemas
│   │   ├── middleware/    # JWT auth & SlowAPI rate limiting
│   │   └── utils/         # CPCB breakpoints, IST time, security, Indian localization
│   ├── migrations/        # SQL schema migration
│   └── tests/             # Pytest suite
├── frontend/
│   └── src/
│       ├── components/    # Reusable accessible UI components
│       ├── contexts/      # Auth, Language (10 Indian languages), Location contexts
│       ├── layouts/       # Responsive dark-sidebar + pill-topbar shell
│       ├── locales/       # Multilingual dictionary
│       ├── pages/         # Lazy-loaded pages
│       ├── services/      # Typed REST client
│       ├── types/         # TypeScript domain types
│       └── utils/         # INR formatting, CPCB non-color-only helpers, notifications
├── tests/e2e/             # Playwright end-to-end test suite
└── docs/                  # API, Schema, Testing & GCP Deployment guides
```

## Quick Start (Local Development)

### 1. Configure Backend Environment

```bash
cp .env.example backend/.env
# Edit backend/.env and set GEMINI_API_KEY and a strong JWT_SECRET_KEY
```

### 2. Run Backend (FastAPI)

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8010
```

API docs are served automatically at `http://127.0.0.1:8010/docs`.

### 3. Run Frontend (React + Vite + TypeScript)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api/*` requests to `http://127.0.0.1:8010`.

## Further Documentation

- [API Documentation](docs/API.md)
- [Database Schema & DPDP Compliance](docs/DATABASE_SCHEMA.md)
- [Testing Guide](docs/TESTING.md)
- [Google Cloud & Vercel/Firebase Deployment Guide](docs/DEPLOYMENT.md)
