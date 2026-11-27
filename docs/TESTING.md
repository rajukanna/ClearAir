# Testing Guide

## 1. Backend Tests (Pytest)

Covers CPCB NAQI sub-index breakpoints, 6 categories, invalid cities, unsupported PIN codes, unavailable pollutant handling, authentication/authorization, DPDP data export/erasure, XSS sanitization, Gemini empty/unavailable fallback, and Severe AQI alert evaluation.

```bash
cd backend
python -m pytest -v
```

## 2. Frontend Unit & Component Tests (Vitest + React Testing Library)

Covers Indian Rupee (`₹`) formatting, non-color-only CPCB accessibility metadata, `CpcbBlockChartCard` rendering, and `SettingsPage` DPDP registration validation.

```bash
cd frontend
npm test
```

## 3. End-to-End Tests (Playwright)

An E2E specification covering navigation, city switching, language switching, and Gemini assistant interaction is located at `tests/e2e/clearair.spec.ts`.

```bash
# With backend running on :8000 and frontend on :5173
npx playwright test tests/e2e/clearair.spec.ts
```
