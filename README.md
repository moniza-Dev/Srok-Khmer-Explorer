# Srok Khmer Explorer

> **Your Guide to Places to Visit, Fun Activities & Local Food Across Cambodia.**

A decoupled web app that helps travelers explore Cambodia province by province, understand what
their trip really costs, and order local food with confidence. It pairs a Nuxt 3 front end with a
typed Express API and a normalized Oracle Database.

- **Frontend** - Nuxt 3, Vue 3 (`<script setup lang="ts">`), TypeScript, Tailwind CSS, Pinia, Leaflet
- **Backend** - Node.js, Express 4, TypeScript, `oracledb` (thin mode), JWT, Zod, PDFKit
- **Database** - Oracle Database 21c XE (12c+ compatible), identity columns, CLOB, NVARCHAR2

---

## Feature tour

| Area | What it does |
| --- | --- |
| Home | Hero search across places, activities and dishes with category and budget filters |
| Interactive map | Client-only Leaflet map of all six seeded provinces with styled pins |
| Province pages | SEO metadata, localized attraction map, four tabs: Places to Visit, Things to Do, Must-Eat Food, Travel Tips |
| Budget planner | Tier-aware daily budget in USD **and** KHR (1 USD = 4,000 KHR), 40/35/25 split, 3 places + 3 dishes, save trip |
| My Trips | Saved itineraries grouped by day, downloadable as a PDF with a budget summary |
| Khmer phrasebook | "Show to Vendor" modal with Khmer script, romanized pronunciation and the 4,000 riel rate |
| Admin console | Typed CRUD for provinces, places/activities and local dishes (admin role only) |

Design tokens: temple gold `#D4AF37`, emerald `#1B4332`, terracotta `#C85A32`, cream `#FAF8F5`.

---

## Repository layout

```
.
├── database/
│   ├── 01_schema.sql          # DDL: users, provinces, places, local_foods, saved_trips, items
│   └── 02_seed.sql            # 6 provinces, 30+ places, 15 dishes with Khmer script
├── backend/
│   ├── scripts/seed-admin.ts  # Create or promote an admin user
│   ├── src/
│   │   ├── config/            # env + oracledb pool helpers (query/execute/transaction)
│   │   ├── controllers/       # auth, provinces, search, budget, trips, admin
│   │   ├── middleware/        # requireAuth, requireAdmin, central error handler
│   │   ├── routes/            # versionless /api router
│   │   ├── services/          # budget engine + PDF generation
│   │   ├── types/             # shared API row/interfaces
│   │   ├── utils/             # HttpError, asyncHandler
│   │   ├── app.ts             # Express app (CORS, JSON, 404, errors)
│   │   └── index.ts           # Pool init + listen + graceful shutdown
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── assets/css/main.css    # Tailwind layers + design-system component classes
│   ├── components/            # navbar, footer, cards, map, calculator, phrasebook modal
│   ├── composables/           # useApi, usePhrasebook
│   ├── layouts/default.vue
│   ├── middleware/            # auth.ts, admin.ts
│   ├── pages/
│   │   ├── index.vue
│   │   ├── provinces/[slug].vue
│   │   ├── budget-planner.vue
│   │   ├── my-trips.vue
│   │   ├── login.vue
│   │   ├── register.vue
│   │   └── admin/index.vue
│   ├── public/images/         # hero + province photography (optional, see Assets)
│   ├── stores/auth.ts         # cookie-backed JWT session
│   ├── types/index.ts         # shared TypeScript contracts
│   ├── utils/format.ts        # USD/KHR, badges, dates, slugify
│   ├── nuxt.config.ts
│   └── tailwind.config.ts
├── docker-compose.yml         # Oracle XE 21c with auto-run schema + seed
└── README.md
```

---

## Quick start

### Prerequisites

- Node.js 18+ (20 recommended) and npm
- Docker Desktop (for the easiest Oracle setup), or an existing Oracle 12c+ database
- No Oracle Instant Client needed - the API uses `oracledb` thin mode

### 1. Database

```bash
# From the repository root
docker compose up -d
docker compose logs -f oracle   # wait for "DATABASE IS READY TO USE!"
```

The container creates the `srok` app user (password `srok`) in the `XEPDB1` pluggable database and
runs `01_schema.sql` then `02_seed.sql` automatically on **first** initialization. First boot pulls a
large image and can take several minutes.

Reset to a clean database at any time:

```bash
docker compose down -v && docker compose up -d
```

Using an existing Oracle instance instead? Create a schema owner and run the scripts in order:

```sql
-- in SQL Developer / SQLcl, connected as the schema owner
ALTER SESSION SET CURRENT_SCHEMA = SROK;
@database/01_schema.sql
@database/02_seed.sql
```

> The scripts include `SET DEFINE OFF`, so ampersands in names such as "Kampot & Kep" stay literal.
> They also switch the session to `XEPDB1` and the `SROK` schema, which is what Docker auto-init
> needs (the image runs init files as `SYS` in the CDB root). When you run them manually as `SROK`,
> that `ALTER SESSION SET CONTAINER` line fails harmlessly and execution continues. Use a UTF-8
> client session (`NLS_LANG=.AL32UTF8`) or SQL Developer so Khmer text loads correctly.

### 2. Backend API

```bash
cd backend
cp .env.example .env            # PowerShell: Copy-Item .env.example .env
npm install
npm run seed:admin              # creates admin@srokkhmer.com / Admin123!
npm run dev                     # http://localhost:3001/api/health
```

`npm run seed:admin` accepts overrides: `npm run seed:admin -- you@example.com 'StrongPass123!' 'Your Name'`.
Running it again with an existing email simply promotes that user to `admin`.

### 3. Frontend

```bash
cd frontend
cp .env.example .env            # NUXT_PUBLIC_API_BASE=http://localhost:3001/api
npm install
npm run dev                     # http://localhost:3000
```

Production build: `npm run build` then `npm run preview` (or deploy `.output/` to Node).

### Demo credentials

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@srokkhmer.com` | `Admin123!` |
| Tourist | Register at `/register` | - |

> Change the admin password and `JWT_SECRET` before exposing the app anywhere.

---

## Environment variables

### Backend (`backend/.env`)

| Variable | Default | Notes |
| --- | --- | --- |
| `PORT` | `3001` | API port |
| `CORS_ORIGIN` | `http://localhost:3000` | Comma-separated list or `*` |
| `DB_USER` / `DB_PASSWORD` | `srok` / `srok` | Matches `docker-compose.yml` |
| `DB_CONNECT_STRING` | `localhost:1521/XEPDB1` | Use `.../XE` for older XE service names |
| `JWT_SECRET` | dev fallback | **Required** in production; 32+ random chars |
| `JWT_EXPIRES_IN` | `7d` | `jsonwebtoken` duration |
| `PDF_KHMER_FONT_PATH` | empty | Absolute path to a Khmer TTF (e.g. Noto Sans Khmer) |

### Frontend (`frontend/.env`)

| Variable | Default | Notes |
| --- | --- | --- |
| `NUXT_PUBLIC_API_BASE` | `http://localhost:3001/api` | Include the `/api` prefix |

---

## API reference

Base URL: `http://localhost:3001/api`. Protected routes expect `Authorization: Bearer <jwt>`.

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | - | Service heartbeat |
| POST | `/auth/register` | - | `{ name, email, password }` → `{ token, user }` |
| POST | `/auth/login` | - | `{ email, password }` → `{ token, user }` |
| GET | `/provinces` | - | Provinces with visit/play/food counts |
| GET | `/provinces/:slug` | - | `{ province, placesToVisit, thingsToDo, foods }` |
| GET | `/search?q=&category=&budget_tier=` | - | `{ query, places, foods }`; `category` is `visit`, `play` or `food` |
| POST | `/budget/recommend` | - | `{ totalBudgetUsd, days, includeHotel }` → tier, split, 3 places, 3 dishes |
| GET | `/trips` | JWT | List the current user's trips with item counts |
| POST | `/trips` | JWT | Create `{ tripName, totalBudgetUsd, days, includeHotel }` |
| GET | `/trips/:id` | JWT | Trip plus day-ordered items (owner only) |
| POST | `/trips/:id/items` | JWT | Add one item or `{ items: [...] }`; `itemType` is `place` or `food` |
| GET | `/trips/:id/export-pdf` | JWT | Streams an A4 PDF itinerary |
| GET | `/admin/places`, `/admin/foods` | Admin | Full lists with province names |
| POST/PUT/DELETE | `/admin/provinces[/:id]` | Admin | Province CRUD |
| POST/PUT/DELETE | `/admin/places[/:id]` | Admin | Place/activity CRUD |
| POST/PUT/DELETE | `/admin/foods[/:id]` | Admin | Dish CRUD |

### Budget rules

1. `dailyBudgetUsd = totalBudgetUsd / days`; `dailyBudgetKhr = dailyBudgetUsd × 4000`.
2. Tier: **Budget Backpacker** under $35/day, **Comfort Explorer** $35-$80/day,
   **Premium Traveler** above $80/day.
3. With hotel nights, reserve `min(tier nightly {12, 35, 90}, 50% of daily)` first;
   `spendableDailyUsd = daily - reserve`.
4. Split the spendable amount **40% food / 35% activities / 25% transport**.
5. Pick 3 places whose entry fee fits the spendable daily budget and 3 dishes whose average price
   fits the food split, preferring the matching tier and falling back to the cheapest options when
   a tier is short on data.

Current user identity comes from the JWT (`sub`, `name`, `email`, `role`); admin routes also check
the `admin` role server-side, not just in the UI.

---

## Database design notes

- Identity primary keys (`NUMBER GENERATED BY DEFAULT AS IDENTITY`), `VARCHAR2`, `CLOB` for long
  copy, `NUMBER(10,2)` for money, `NUMBER(10,7)` for GPS coordinates.
- `provinces.slug` and `users.email` are unique; check constraints cover roles, categories, tiers,
  spice levels, hotel flag and lat/lng ranges.
- `places` and `local_foods` reference `provinces` with `ON DELETE CASCADE`; `saved_trips` references
  `users` the same way.
- `saved_trip_items` is polymorphic (`place` or `food` + `item_id`), so it intentionally has no FK.
  The API validates item existence when adding, and admin deletes clean orphan rows in a transaction.
- Indexes cover province lookups, category/tier filters and trip item queries.

---

## Assets and fonts

The seed points at local images such as `/images/hero-cambodia.jpg` and
`/images/provinces/siem-reap.jpg`. Drop your own photos into `frontend/public/images/` (hero) and
`frontend/public/images/provinces/` (one per province slug). Every card uses the `SafeImage`
component, which shows a styled temple-gradient fallback when a file is missing, so the app is
fully usable without photography.

PDF exports use the romanized dish names by default. To include Khmer script, download a Khmer
TrueType font (for example `NotoSansKhmer-Regular.ttf` from Google Fonts), then set an absolute
`PDF_KHMER_FONT_PATH` in `backend/.env` and restart the API.

---

## Verification status

| Check | Result |
| --- | --- |
| `backend`: `npm run typecheck` / `npm run build` | Pass |
| `frontend`: `npm run typecheck` | Pass |
| `frontend`: `npm run build` | Pass |
| Live API against dockerized Oracle 21c | Pass - admin login, 6 provinces, budget recommendation (3 places + 3 dishes), trip with 6 items, PDF export |
| Nuxt SSR against the live API | Pass - home and province pages render seeded provinces, sights and tabs |
| Auth redirects | Pass - `/my-trips` and `/admin` redirect to login when unauthenticated |

The database-backed flows above were exercised against `gvenzl/oracle-xe:21-slim` via
`docker compose`, including a real PDF download.

## Production checklist

- Set strong `JWT_SECRET`, change the seeded admin password, and restrict `CORS_ORIGIN`.
- Serve the API over HTTPS and the frontend build (`.output/`) with a Node process manager.
- Back up the Oracle volume and avoid `docker compose down -v` outside development.
