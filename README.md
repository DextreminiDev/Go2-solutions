# Go2 Solutions — CBAM Compliance Dashboard

A self-service **CBAM (Carbon Border Adjustment Mechanism) compliance dashboard** for
small/mid-sized **aluminium exporters** (Gulf/UAE origin) shipping to the EU. Enter shipment
activity data and instantly see embedded emissions, CBAM certificate exposure in euros, and how
that number changes with verified actual emissions data instead of EU default values.

Client-side only, zero backend, zero required environment variables — deploys to Vercel with no
configuration.

## What makes the numbers defensible

Most CBAM demo tools get the mechanics wrong. This one is built to survive scrutiny from a judge
who knows CBAM:

- **Logistics emissions are never CBAM-chargeable.** Road/sea freight and port handling are
  modelled and shown, but clearly labelled "informational — ESG footprint, not
  CBAM-chargeable," and structurally excluded from the certificate cost.
- **Aluminium is an Annex II good — only direct emissions are priced.** Indirect (electricity)
  emissions are computed and reported for full ESG disclosure, but contribute €0 to the
  certificate cost, even though smelting is highly electricity-intensive (~14–16 MWh/tonne).
  The calc engine is sector-general (`SECTOR_CONFIG.chargeIndirect`) so this can flip per-sector,
  though the UI ships aluminium-only.
- **The CBAM factor phases in 2026→2034** (2.5% → 100%) as EU ETS free allocation phases out,
  per Directive 2003/87/EC Art. 10a(1a). The reporting year is user-selectable so the "what does
  this cost me in 2030 vs 2026" jump is visible.
- **EU default values carry a punitive mark-up** (10% in 2026, 20% in 2027, 30% from 2028) on
  direct emissions when an exporter can't supply verified actuals. The dashboard surfaces the
  €-delta of switching to actuals as the headline value proposition.
- **Article 9 origin carbon-price deduction** is wired in (defaults to €0 for UAE origin today)
  and floors the net certificate cost at €0.
- **De-minimis exemption** (50 tonnes/year) and the real compliance calendar (certificate sales
  open Feb 2027; first declaration/surrender 30 Sep 2027; €100/tonne penalty for shortfalls) are
  shown as static reference facts.

All of the above are default/placeholder constants centralized in
[`lib/cbam/constants.ts`](lib/cbam/constants.ts), each tagged with a source/assumption comment
and, where the figure is uncertain, a `// TODO: confirm against …` note pointing at the official
EU source to validate against. **These are not verified for real filing — see the disclaimer
below.**

## Architecture

- **Next.js 14** (App Router), **TypeScript** (strict), **Tailwind CSS**, **Recharts**.
- Pure React state — `useReducer` for the shipment form (`lib/cbam/shipmentState.ts`),
  `useState` for local UI. No backend, no database, no auth.
- `lib/cbam/calculations.ts` is a pure, fully unit-tested calculation engine with no React
  dependency — see `lib/cbam/calculations.test.ts` (9 tests covering the correctness rules:
  indirect/logistics excluded from chargeable emissions, 2026 factor = 2.5%, default-mode
  mark-up applied, de-minimis threshold, Article 9 deduction flooring at €0).
- The report page (`/report`) reads the dashboard's last snapshot from `localStorage` — a
  lightweight, backend-free way to produce a shareable, print-friendly summary.

```
lib/cbam/
  constants.ts            all default factors, phase-in tables, GWPs, prices
  types.ts                 domain TypeScript interfaces
  calculations.ts          pure calculation engine
  calculations.test.ts     unit tests for the engine
  shipmentState.ts         useReducer state + selector into the domain model
  persist.ts               localStorage bridge for the report page
lib/format.ts               €, tCO2e, % formatting helpers
components/
  ui/                       Button, Card, NumberInput, Select, Tooltip/InfoBadge
  shipment/                 ShipmentForm, StageInput, DataModeToggle
  results/                  SummaryCards, EmissionsDonut, StageBarChart, SavingsCallout
  compliance/               ComplianceCalendar
app/
  page.tsx                  landing page
  dashboard/page.tsx         the core calculator
  report/page.tsx            shareable, print-friendly summary
```

## Local development

```bash
npm install
npm run dev
```

Open http://localhost:3000. The dashboard is at `/dashboard`.

Run the calculation-engine test suite:

```bash
npm test
```

## Deploying to Vercel

No configuration needed — this is a standard Next.js project with no required environment
variables.

1. Push this repo to GitHub.
2. In Vercel, "Add New Project" → import the repo → accept the default Next.js build settings →
   Deploy.

Or via the CLI: `npx vercel`.

## Disclaimer

Emission factors, phase-in percentages, default-value mark-ups, and prices in this project are
**best-available default/placeholder values** compiled for a hackathon demo. Before using this
tool for any real CBAM filing, validate every constant in `lib/cbam/constants.ts` against the
official sources: Implementing Regulation (EU) 2025/2621 (default values), Directive 2003/87/EC
as amended (Art. 10a(1a) phase-in schedule), and the CBAM Registry's quarterly EU ETS allowance
price bulletins.
