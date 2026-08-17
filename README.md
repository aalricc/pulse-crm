# PulseCRM — Small Business CRM

A multi-tenant, customisable CRM for small businesses. Manage customers, companies, interactions, tasks, opportunities, and business-specific fields — without hard-coding industry logic.

**Stack:** Next.js (App Router) · TypeScript · Prisma · PostgreSQL · Auth.js (credentials) · Tailwind CSS

No AI/ML features in this MVP. Domain services and APIs are structured so an AI layer can be added later.

---

## Project structure

```
/
├── docker-compose.yml          # Local PostgreSQL
├── prisma/
│   ├── schema.prisma           # Multi-tenant relational schema
│   ├── seed.ts                 # Demo workspace data
│   └── migrations/
├── src/
│   ├── app/
│   │   ├── (auth)/             # Login / register
│   │   ├── (app)/              # Authenticated CRM pages
│   │   └── api/                # REST route handlers
│   ├── components/             # UI + layout
│   ├── lib/                    # prisma, auth, rbac, defaults
│   └── services/               # Domain business logic
├── .env.example
└── README.md
```

---

## Architecture decisions

- **Single Next.js app** — UI, Auth.js, and API routes colocated; `src/services/*` keeps domain logic reusable (pages today, AI later).
- **Tenant isolation** — every business-owned row has `businessId`; queries always scope to the session business.
- **EAV custom fields** — `CustomFieldDefinition` + `CustomFieldValue` (JSON) so businesses add fields without schema migrations.
- **Defaults on signup** — new businesses get statuses, interaction types, pipeline stages, and tags immediately.
- **RBAC** — `ADMIN` (settings + users), `MANAGER` (all records + reports), `STAFF` (default assigned-scoped tasks).

---

## Database schema (entities)

| Entity | Notes |
|--------|--------|
| `Business` | Workspace settings (currency, timezone, branding) |
| `User` | Roles: ADMIN / MANAGER / STAFF |
| `Customer` / `Company` | Contacts linked optionally to companies |
| `CustomerStatus` | Configurable lead/active/VIP-style statuses |
| `Tag` + join tables | Flexible tagging for customers & companies |
| `InteractionType` / `Interaction` | Configurable types; timeline per customer |
| `PipelineStage` / `Opportunity` | Customisable Kanban pipeline |
| `Task` | Follow-ups with priority + overdue handling |
| `CustomFieldDefinition` / `CustomFieldValue` | Dynamic fields for customer/company/opportunity |

---

## API endpoints

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/auth/register` | Create business + admin |
| * | `/api/auth/[...nextauth]` | Auth.js session |
| GET/POST | `/api/customers` | List / create |
| GET/PATCH/DELETE | `/api/customers/[id]` | Detail / update / delete |
| GET/POST | `/api/companies` | List / create |
| GET/PATCH/DELETE | `/api/companies/[id]` | Detail / update / delete |
| GET/POST | `/api/interactions` | List / log interaction |
| DELETE | `/api/interactions/[id]` | Delete |
| GET/POST | `/api/tasks` | List / create |
| PATCH/DELETE | `/api/tasks/[id]` | Update / delete |
| GET/POST | `/api/opportunities` | List or `?pipeline=true` / create |
| PATCH/DELETE | `/api/opportunities/[id]` | Update / delete |
| PATCH | `/api/opportunities/[id]/stage` | Move stage |
| GET/POST/PATCH/DELETE | `/api/tags` | Tag CRUD |
| GET/POST/PATCH/DELETE | `/api/settings/custom-fields` | Custom field defs |
| GET/POST/PATCH/DELETE | `/api/settings/customer-statuses` | Statuses |
| GET/POST/PATCH/DELETE | `/api/settings/interaction-types` | Interaction types |
| GET/POST/PATCH/DELETE | `/api/settings/pipeline-stages` | Stages (+ reorder via `orderedIds`) |
| GET/PATCH | `/api/settings/business` | Business settings |
| GET/POST | `/api/settings/users` | List / invite users |
| GET | `/api/dashboard` | Dashboard aggregates |
| GET | `/api/reports` | Report aggregates (Manager+) |
| GET | `/api/search?q=` | Global search |

---

## Environment variables

Copy `.env.example` to `.env`:

```
DATABASE_URL="postgresql://crm:crm@localhost:5432/crm?schema=public"
AUTH_SECRET="generate-a-long-random-secret"
NEXTAUTH_URL="http://localhost:3000"
SEED_DEMO="true"
```

---

## How to run locally

### Prerequisites

- Node.js 20+
- Docker (for PostgreSQL)

### Steps

```bash
# 1. Start Postgres
docker compose up -d

# 2. Configure env
cp .env.example .env

# 3. Install deps
npm install

# 4. Migrate + seed demo data
npx prisma migrate dev
npm run db:seed

# 5. Start the app
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the marketing page, or go straight to `/login`.

### Demo login

| Email | Password | Role |
|-------|----------|------|
| `admin@demo.crm` | `password123` | Admin |
| `manager@demo.crm` | `password123` | Manager |
| `staff@demo.crm` | `password123` | Staff |

Demo business: **Northwind Renovations** (sample customers, interactions, tasks, opportunities, custom fields).

Or register a fresh workspace at `/register`.

---

## Main navigation

Dashboard · Customers · Companies · Pipeline · Tasks · Interactions · Reports · Settings

---

## Future AI/ML compatibility

Not implemented. When added later, consume the existing services/APIs for:

- Customer profiles + custom fields
- Interaction history (timestamped)
- Tasks and outcomes
- Opportunities / pipeline state
- Business configuration

Do not add LLM, RAG, embeddings, or vector DBs in this phase.
