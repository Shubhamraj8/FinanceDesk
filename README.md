<div align="center">

# ✨ FinanceDesk ✨

### Finance operations API · backend service

*Team finance in one place: roles, transactions, and dashboard numbers—exposed as a secure REST API your company can wire to any client.*

<p align="center">
  <sub>OpenAPI · PostgreSQL · JWT · role-based access</sub>
</p>

---

**This repository is the API only.**  
The **web dashboard** (the screen finance and ops people would use day to day) is **not in this repo**; it is planned as a separate **FinanceDesk web app** that talks to this API. See [Product roadmap](#product-roadmap).

---

</div>

## At a glance

| | |
| :-- | :-- |
| **What this is** | Secure REST API for users, financial records, and dashboard aggregations |
| **What this is not** | A full-stack app—no React/Vue pages, no hosted UI in this repo |
| **Contract** | OpenAPI 3 at `/api-docs` — your future frontend (or mobile clients) integrate here |
| **Data** | PostgreSQL (local, Docker, **Neon**, or any managed Postgres) |

```mermaid
flowchart LR
  subgraph future [Planned]
    UI[FinanceDesk web app]
  end
  subgraph thisRepo [This repository]
    API[FinanceDesk API]
  end
  DB[(PostgreSQL)]
  UI -.->|future| API
  API --> DB
```

---

## Why FinanceDesk

FinanceDesk is meant to read like a **real internal product name**: the backend your team runs for income/expense records, approvals-style roles (viewer / analyst / admin), and **numbers leadership cares about**—totals, categories, trends—without doing heavy reporting in a spreadsheet. This repo is the server; the **browser UI** is a natural next step on top of the same API.

---

## Capabilities

- Multi-role access: **Viewer**, **Analyst**, **Admin** with JWT and bcrypt-hardened identities  
- Full **financial record** lifecycle with filters, pagination, sort, `search` / `q`, and **soft delete**  
- **Dashboard** bundle: summary, breakdowns, monthly/weekly trends, recent transactions  
- **OpenAPI** + Swagger UI, structured logging, rate limits, Helmet, CORS  
- **Tests** (Jest + Supertest) for auth, RBAC, and core flows  

---

## Tech stack

| Layer | Choice |
| ----- | ------ |
| Runtime | Node.js 18+ |
| HTTP | Express.js |
| Database | PostgreSQL |
| ORM | Prisma (migrations under `src/prisma`) |
| Validation | Zod |
| Auth | JWT access tokens · bcrypt |
| Docs | OpenAPI 3 · `/api-docs` |
| Logging | Morgan + Winston (`logs/`) |
| Hardening | Helmet · CORS · express-rate-limit |
| Tests | Jest · Supertest |

---

## Project structure

```
src/
  app.js              Express app factory (no listen)
  server.js           Bootstraps env, DB connect, HTTP server
  config/             Environment validation, logging, OpenAPI spec
  middlewares/        Auth, RBAC, validation wrapper, errors
  controllers/        HTTP in/out only
  services/           Business logic + Prisma orchestration
  routes/             Route → middleware → controller mapping
  validators/         Zod schemas
  utils/              Prisma singleton, JWT, passwords, ApiError
  tests/              Integration tests
  prisma/             Prisma schema, migrations, seed
    schema.prisma
    migrations/
    seed.js
```

---

## Prerequisites

- Node.js 18 or newer  
- PostgreSQL 14+ (local, Docker, or **Neon**)  
- npm or compatible package manager  

---

## Environment variables

Copy `.env.example` to `.env` and adjust values. **Never commit real secrets** (use placeholders in examples only).

| Variable | Description |
| -------- | ----------- |
| `NODE_ENV` | `development` · `test` · `production` |
| `PORT` | HTTP port (default `3000`) |
| `DATABASE_URL` | PostgreSQL URL (Neon: use the string from the Neon console, usually with `sslmode=require`) |
| `JWT_SECRET` | Signing secret (min 16 characters) |
| `JWT_EXPIRES_IN` | Token lifetime (e.g. `8h`) |
| `CORS_ORIGIN` | `*` or comma-separated origins (set your FinanceDesk web app URL here when you build it) |
| `LOG_LEVEL` | Winston level (`info`, `debug`, …) |
| `AUTH_REGISTER_MODE` | `off` (default) · `admin` · `public` — see below |

### Registration modes (`AUTH_REGISTER_MODE`)

- `off`: `POST /api/auth/register` returns **404** (disabled).  
- `admin`: only an **ADMIN** JWT can register users; `role` required.  
- `public`: unauthenticated signup as **VIEWER**; **blocked when `NODE_ENV=production`**.

Production provisioning: **`POST /api/users`** as **ADMIN**.

---

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Database** — create a database (SQL locally, or use Neon / Docker).

3. **Configure `.env`**

   ```bash
   cp .env.example .env
   ```

4. **Prisma**

   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   ```

   Shorthand: `npm run generate` · `npm run migrate`  
   Production / CI (no prompts): `npm run prisma:deploy`

5. **Seed**

   ```bash
   npm run seed
   ```

6. **Run**

   ```bash
   npm run dev
   ```

- Health: `GET http://localhost:3000/health`  
- Swagger: `http://localhost:3000/api-docs`

---

## NPM scripts

| Script | Purpose |
| ------ | ------- |
| `npm run dev` | Development (nodemon) |
| `npm start` | Production-style start |
| `npm test` | Jest integration tests |
| `npm run migrate` / `npm run generate` | Prisma migrate dev / generate |
| `npm run prisma:deploy` | `prisma migrate deploy` |
| `npm run prisma:studio` | Prisma Studio |
| `npm run seed` | Seed sample data |

---

## Sample credentials (after seed — dev only)

| Role | Email | Password |
| ---- | ----- | -------- |
| Admin | `admin@example.com` | `AdminPass123!` |
| Analyst | `analyst@example.com` | `AnalystPass123!` |
| Viewer | `viewer@example.com` | `ViewerPass123!` |

---

## API overview

- **Auth**: `POST /api/auth/login`, `POST /api/auth/register` (mode-dependent)  
- **Users** (ADMIN): CRUD + `PATCH .../status`, `PATCH .../role`  
- **Records**: Admin write; Admin + Analyst read; soft delete on `DELETE`; CSV export  
- **Dashboard**: `GET /api/dashboard/summary` returns **totalIncome**, **totalExpenses**, **netBalance**, **categoryWiseTotals**, **recentTransactions**, **monthlyTrends**, **weeklyTrends** (query `recentLimit`, default 10). Narrow routes: `/category-breakdown`, `/trends/monthly`, `/trends/weekly`, `/recent`.

### RBAC summary

| Capability | VIEWER | ANALYST | ADMIN |
| ---------- | ------ | ------- | ----- |
| Dashboard endpoints | Yes | Yes | Yes |
| List/get financial records | No | Yes | Yes |
| Create/update/delete records | No | No | Yes |
| User management | No | No | Yes |

**INACTIVE** users cannot log in or use protected routes (**403**).

---

## Product roadmap

| Phase | Deliverable | Status |
| ----- | ----------- | ------ |
| **1 — API** | This repo: REST API, RBAC, records, aggregations, OpenAPI, tests | Shipped |
| **2 — Web app** | FinanceDesk web UI (e.g. React / Next.js): login, tables, charts, role-based screens | Planned |
| **3 — Platform** | Optional: webhooks, multi-company tenants, billing hooks, richer exports | Future |

### Frontend (FinanceDesk web app) — not in this repo

A **full product** for most companies is this API **plus** a web frontend:

- Sign-in, role-aware navigation, and token storage against `POST /api/auth/login`  
- Analyst/Admin record exploration; Viewer-only dashboard views  
- Visual trends and category breakdowns using existing dashboard endpoints  

Until that ships, use **Swagger UI** (`/api-docs`) or any HTTP client to exercise the API.

---

## Testing

Use a **separate test database** (never your production Neon branch).

1. Copy `.env.test.example` → `.env.test` and set `TEST_DATABASE_URL`.  
2. Seed that database once (`DATABASE_URL` pointing at test DB, then `npm run seed`).  
3. `npm test`

`src/tests/setupEnv.js` runs `prisma migrate deploy` before the suite.

**Covered:** login success/failure, admin creates record, viewer blocked from records, viewer dashboard summary shape, inactive user cannot log in.

---

## Design decisions

- Amounts as **Decimal** in DB and **strings** in JSON to avoid float drift.  
- **UTC** timestamps; range filters use inclusive `gte` / `lte` on `date`.  
- **Soft delete** via `deletedAt`; lists exclude deleted rows by default.  
- **JWT** carries `sub` only; each request reloads user for fresh role/status.  
- **Trends**: parameterized `date_trunc` SQL on PostgreSQL.  
- **Helmet**: CSP relaxed globally so Swagger UI works locally; tighten for production if you expose `/api-docs` publicly.

---

## Docker Compose (local Postgres)

```bash
docker compose up -d
```

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/finance_dashboard?schema=public"
```

For tests, add a second database (e.g. `finance_dashboard_test`) and set `TEST_DATABASE_URL`.

**Without Compose:**

```bash
docker run --name finance-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_USER=postgres -p 5432:5432 -d postgres:16-alpine
```

---

## Assignment / feature checklist

- [x] User + role management (ADMIN CRUD, status/role, JWT login)  
- [x] Financial records: CRUD, filters, pagination, sort, `search` / `q`, soft delete, CSV export  
- [x] Dashboard: full summary + breakdown / trends / recent routes  
- [x] RBAC middleware (`authenticateJWT`, `authorizeRoles`, active user)  
- [x] Zod validation + centralized error JSON  
- [x] Prisma in `src/prisma`, seed + documented dev credentials  
- [x] Rate limit, Helmet, CORS, Morgan + Winston, Swagger  
- [x] Jest + Supertest  

---

## License

ISC (see `package.json`).
