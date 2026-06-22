# AeraSense — Urban Air Intelligence Platform

Government command dashboard for ward-level AQI forecasting, source attribution, and enforcement prioritization across Indian cities.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM (inspections table)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- Frontend: React + Vite + Tailwind + react-leaflet (Leaflet maps)

## Where things live

- `lib/api-spec/openapi.yaml` — API contract (source of truth)
- `lib/db/src/schema/inspections.ts` — inspections DB table
- `artifacts/api-server/src/lib/cities.ts` — city definitions and ward name lists
- `artifacts/api-server/src/lib/openmeteo.ts` — Open-Meteo real data fetchers
- `artifacts/api-server/src/routes/cities.ts` — /cities, /cities/:id/summary, /cities/:id/wards, /cities/:id/weather
- `artifacts/api-server/src/routes/forecast.ts` — /cities/:id/forecast (real Open-Meteo data)
- `artifacts/api-server/src/routes/enforcement.ts` — /cities/:id/enforcement (derived priorities)
- `artifacts/api-server/src/routes/inspections.ts` — /inspections CRUD (DB-backed)
- `artifacts/dashboard/src/pages/` — Overview, Map, Forecast, Enforcement, Inspections pages

## Architecture decisions

- **Hybrid data**: Open-Meteo used for real PM2.5/PM10/wind data; ward-level source attribution is modelled (seeded deterministic simulation until ML layer is added)
- **PM2.5→AQI**: Indian CPCB 6-band scale (Good/Satisfactory/Moderate/Poor/Very Poor/Severe), computed from Open-Meteo PM2.5 readings
- **Ward grid**: 4×5 grid of wards per city derived from real city center coordinates; first 5 wards flagged isRealData=true
- **No DB for read endpoints**: All city/ward/weather/forecast/enforcement responses are computed live — only inspections are persisted to PostgreSQL
- **Deterministic seed**: Ward AQI variation uses a sine-based seeded PRNG so values are stable per city/ward across requests

## Product

- **Overview** — City selector, headline AQI stats, real weather conditions (temperature, humidity, wind) from Open-Meteo, daily directive
- **Geospatial Map** — Leaflet dark-tile map with AQI-colored circle markers per ward, source type filters, clickable popups with PM2.5/PM10 and source breakdown bars
- **Forecast** — 24-hour AQI trajectory chart (SVG) with color-banded background, wind overlay, hourly breakdown table
- **Enforcement** — Ranked inspection priority list with source type, confidence bar, GPS coords (copy to clipboard), CSV export
- **Inspections** — DB-backed field report log with submission form (ward, site, source, severity, officer, findings, action taken)

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Open-Meteo has an 8s fetch timeout; all fetchers fall back to city-specific defaults on failure
- `pnpm --filter @workspace/db run push` must be re-run after any schema change in `lib/db/src/schema/`
- ward IDs follow format `{cityId}-ward-{index}` — enforcement and inspection forms expect this format

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
