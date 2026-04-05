# Ledger — Personal Finance Tracker

A full-stack personal finance tracking web application with a fully Russian-language UI. Users can register, log in, and manage income and expenses through a clean dashboard.

> All UI text, labels, categories, and messages are in **Russian (ru-RU)**.

## Features

- User registration and login (email, phone, password)
- JWT authentication — each user only sees their own data
- Dashboard: balance, total income, total expenses, transaction count (₽)
- Pie/bar chart of expenses by category
- Recent transactions feed on dashboard
- Add, edit, and delete financial transactions (income or expense)
- Filter transactions by type and date range
- Financial assistant chat widget (static placeholder for future ML integration)
- Responsive UI — works on mobile and desktop
- ML integration placeholder for future external model API

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| Routing | Wouter |
| State / Data | TanStack Query (React Query) |
| Backend | Node.js + Express 5 |
| Database | PostgreSQL |
| ORM | Drizzle ORM (primary) + Prisma (migrations/seed) |
| Auth | bcryptjs + JWT (jsonwebtoken) |
| API Contract | OpenAPI 3.1 + Orval codegen |
| Monorepo | pnpm workspaces |
| Container | Docker |

## Project Structure

```
├── artifacts/
│   ├── api-server/          # Express 5 backend
│   │   └── src/
│   │       ├── routes/      # auth, transactions, dashboard
│   │       └── lib/         # JWT middleware, ML placeholder
│   └── finance-tracker/     # React + Vite frontend
│       └── src/
│           ├── pages/       # login, register, dashboard, transactions
│           ├── components/  # layout, form, UI components
│           └── contexts/    # AuthContext (JWT + localStorage)
├── lib/
│   ├── db/                  # Drizzle schema + Prisma schema + seed
│   │   └── prisma/
│   │       ├── schema.prisma
│   │       └── seed.ts      # demo user + 15 sample transactions
│   ├── api-spec/            # OpenAPI 3.1 specification (source of truth)
│   ├── api-zod/             # Generated Zod validation schemas
│   └── api-client-react/    # Generated React Query hooks
├── .env.example
├── Dockerfile
└── README.md
```

## Prerequisites

- Node.js 24+
- pnpm — `npm install -g pnpm`
- PostgreSQL 14+

## Local Setup

### 1. Clone and install

```bash
git clone <your-repo-url>
cd <repo-dir>
pnpm install
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` and set:

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Long random string — `openssl rand -hex 32` |
| `PORT` | Server port (default: `8080`) |
| `NODE_ENV` | `development` or `production` |

### 3. Push the database schema

```bash
pnpm run db:push
```

### 4. (Optional) Seed demo data

Creates a demo account (`demo@example.com` / `demo1234`) with 15 sample transactions:

```bash
pnpm run db:seed
```

### 5. Start the development servers

Open two terminals:

```bash
# Terminal 1 — API server (port 8080 by default)
pnpm --filter @workspace/api-server run dev

# Terminal 2 — Frontend (set PORT to avoid collision)
PORT=3000 BASE_PATH=/ pnpm --filter @workspace/finance-tracker run dev
```

Frontend: `http://localhost:3000`
API: `http://localhost:8080`

## Database Commands

| Command | Description |
|---|---|
| `pnpm run db:push` | Push Drizzle schema to DB (dev) |
| `pnpm run db:seed` | Seed demo user + transactions |
| `pnpm run db:migrate` | Create a Prisma migration file |
| `pnpm run db:studio` | Open Prisma Studio (visual DB browser) |

## Production Build

```bash
# Typecheck + build all packages
PORT=8080 BASE_PATH=/ pnpm run build

# Run production server
NODE_ENV=production PORT=8080 node --enable-source-maps artifacts/api-server/dist/index.mjs
```

## Docker Deployment

### Build the image

```bash
docker build -t ledger-finance .
```

### Run locally

```bash
docker run -p 8080:8080 \
  -e DATABASE_URL="postgresql://user:password@host:5432/finance_tracker" \
  -e JWT_SECRET="your-secret-here" \
  -e NODE_ENV=production \
  ledger-finance
```

The Dockerfile automatically runs `prisma migrate deploy` on container startup before launching the server.

### Deploy to Yandex Cloud

```bash
docker tag ledger-finance cr.yandex/<registry-id>/ledger-finance:latest
docker push cr.yandex/<registry-id>/ledger-finance:latest
```

Then deploy via Yandex Serverless Containers or Managed Kubernetes. Set `DATABASE_URL`, `JWT_SECRET`, and `NODE_ENV=production` in your container environment.

## API Reference

All endpoints are prefixed with `/api`.

| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/auth/register` | — | Register a new user |
| `POST` | `/auth/login` | — | Login, returns JWT |
| `GET` | `/auth/me` | Bearer | Get current user |
| `GET` | `/transactions` | Bearer | List transactions (type, dateFrom, dateTo, limit, offset) |
| `POST` | `/transactions` | Bearer | Create a transaction |
| `GET` | `/transactions/:id` | Bearer | Get a transaction |
| `PATCH` | `/transactions/:id` | Bearer | Update a transaction |
| `DELETE` | `/transactions/:id` | Bearer | Delete a transaction |
| `GET` | `/dashboard/summary` | Bearer | Income / expense / balance totals |
| `GET` | `/dashboard/recent` | Bearer | Last 10 transactions |
| `GET` | `/dashboard/by-category` | Bearer | Totals grouped by category and type |

### Transaction categories (Russian)

`Еда и рестораны`, `Транспорт`, `Жильё`, `Покупки`, `Здоровье`, `Развлечения`, `Образование`, `Коммунальные услуги`, `Зарплата`, `Фриланс`, `Инвестиции`, `Подарок`, `Другое`

## Regenerating API code

If you modify `lib/api-spec/openapi.yaml`, regenerate the client hooks and Zod schemas:

```bash
pnpm --filter @workspace/api-spec run codegen
```

## Future ML Integration

See `artifacts/api-server/src/lib/ml-placeholder.ts` for commented placeholder functions:

- `getCashGapPrediction(userId)` — predict when the user may run short on cash
- `getBalanceForecast(userId)` — forecast balance N days ahead
- `getUserFinancialSummary(userId)` — format transaction data for ML API payloads

Set `ML_API_URL` in your environment, then uncomment and implement the functions.

## Environment Variables Reference

```
DATABASE_URL=postgresql://user:password@localhost:5432/finance_tracker
JWT_SECRET=change-me-to-a-long-random-secret
PORT=8080
NODE_ENV=development
```

Copy `.env.example` to `.env` and fill in real values. Never commit `.env`.
