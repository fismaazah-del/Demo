# Purpose Discovery Platform (PDP)

An evidence-based Christian Purpose Discovery Platform. This repository implements
**Discovery One: Gift Discovery** in full, and is architected so Discoveries Two
through Six (Purpose, Calling, Life Alignment, Kingdom Impact, Growth Dashboard)
can be added later without changing the four permanently-frozen evidence domains
or the evidence-based purpose hypothesis framework.

The platform never claims to reveal God's will. It gathers observable evidence
across four domains and produces a **Purpose Hypothesis** - a testable working
conclusion, not a final declaration - for the participant to examine through
Scripture, prayer, community, and continued service.

## Architecture

```
├── server/     Express + TypeScript API (Prisma/PostgreSQL, PDFKit, SendGrid, GCS, Google OAuth)
└── client/     React + TypeScript + Tailwind CSS SPA (Vite, Chart.js, React Router)
```

### The Gift Discovery engine

- **Question bank** (`server/src/data/questionBank.ts`): 200 validated Likert
  items (50 per gift x 4 gifts: Leadership, Teaching, Innovation, Analysis),
  each tagged with exactly one of the four evidence domains and, where
  appropriate, reverse-scored.
- **Assessment selection** (`server/src/engines/assessmentSelection.ts`):
  randomly draws 10 domain-balanced questions per gift (40 total) for every
  assessment instance.
- **Scoring engine** (`server/src/engines/scoringEngine.ts`): a configurable
  weighted evidence model (25% Self / 25% Historical / 25% External / 25%
  Practical by default) that produces a 1-5 weighted score and a four-level
  evidence classification (Weak / Emerging / Strong / Exceptional) per gift.
- **Confidence engine** (`server/src/engines/confidenceEngine.ts`): computes
  the 0-100 **Purpose Confidence Score** from five independent, explainable
  factors (consistency, cross-domain agreement, external confirmation,
  practical fruit, internal reliability) and classifies it into Low /
  Moderate / High / Very High confidence.
- **Inference & shadow-strength engines**: translate every score into
  evidence-based narrative language (never a bare number), plus a shadow
  strengths / overuse-risk analysis with development advice.
- **Purpose hypothesis engine**: generates the testable purpose hypothesis,
  the identity/calling/roles/assignments/career/hypothesis framework, and the
  automatic 30- and 90-day action plan.
- **PDF report generator** (`server/src/services/pdfReportService.ts`): a
  premium multi-page report covering every section from the product spec
  (executive summary, gift rankings, confidence score, evidence map,
  behavioral/historical/external/practical patterns, shadow strengths,
  biblical reflection, purpose hypothesis, suggested expressions, and the
  automatic action plan).

All four evidence domains and the evidence-based purpose hypothesis framework
are architectural constants; gifts, questions, scoring weights, and gift
narrative content are all data-driven and admin-editable so future discoveries
can extend the platform without touching the engine.

## Getting started

### Prerequisites

- Node.js >= 20
- PostgreSQL 14+

### Setup

```bash
npm install
cp .env.example server/.env   # then edit server/.env (DATABASE_URL, secrets, etc.)
npm run prisma:migrate        # applies the schema to your database
npm run prisma:seed           # loads the 200-question bank, gifts, and an admin user
```

### Run in development

```bash
npm run dev:server   # API on http://localhost:4000
npm run dev:client   # SPA on http://localhost:5173 (proxies /api to the server)
```

### Authentication

Production authentication is Google OAuth (`GOOGLE_CLIENT_ID` /
`GOOGLE_CLIENT_SECRET` / `GOOGLE_CALLBACK_URL`). When those are not configured,
set `ENABLE_DEV_LOGIN=true` (development only - the server refuses to enable
it when `NODE_ENV=production`) to sign in with just a name and email, so the
full flow can be exercised without live Google credentials.

The seed script creates an admin user at `admin@purposediscovery.app` - use
the dev login form (or a real Google account with that email) to reach
`/admin`.

### Tests

```bash
npm test   # scoring/confidence/selection engine unit tests (vitest)
```

### Building for production

```bash
npm run build   # builds both server (tsc) and client (vite build)
```

## Environment variables

See `.env.example` for the full list (database, session/JWT secrets, Google
OAuth, SendGrid, and Google Cloud Storage). SendGrid and GCS are optional in
development: email sends are logged to the console instead of delivered, and
PDF reports are stored on local disk under `server/storage/reports` when
`GCS_BUCKET` is not set.
