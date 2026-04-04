# Personal Finance Tracker

A full-stack personal finance tracking web app built with React, TypeScript, Express, and PostgreSQL.

## Features

- User registration and login (email, phone number, password)
- Personal dashboard with total income, expenses, balance, and transaction count
- Add, edit, and delete financial transactions (income or expense)
- Filter transactions by type (income/expense) and date range
- Category breakdown chart
- Recent transactions feed
- JWT-based authentication — each user only sees their own data
- ML integration placeholder for future external API calls

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite + TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| Backend | Node.js + Express 5 |
| Database | PostgreSQL + Drizzle ORM |
| Auth | bcryptjs + JWT |
| API Contract | OpenAPI 3.1 + Orval codegen |
| Monorepo | pnpm workspaces |

## Prerequisites

- Node.js 24+
- pnpm (`npm install -g pnpm`)
- PostgreSQL 14+

## Setup

### 1. Clone and install dependencies

```bash
git clone <your-repo-url>
cd finance-tracker
pnpm install
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` and set:
- `DATABASE_URL` — your PostgreSQL connection string
- `JWT_SECRET` — a long, random secret string (use `openssl rand -hex 32`)

### 3. Run database migrations

```bash
pnpm --filter @workspace/db run push
```

### 4. Start the development server

```bash
# Start the API server
pnpm --filter @workspace/api-server run dev

# In another terminal, start the frontend
PORT=3000 BASE_PATH=/ pnpm --filter @workspace/finance-tracker run dev
```

The app will be available at `http://localhost:3000`.

### 5. (Optional) Seed demo data

After registering a user, you can use the API directly to seed transactions:

```bash
# Register and get a token
TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","phone":"+1234567890","password":"demo1234"}' \
  | node -e "const d=require('fs').readFileSync('/dev/stdin','utf8'); console.log(JSON.parse(d).token)")

# Add a sample transaction
curl -X POST http://localhost:8080/api/transactions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"type":"income","amount":5000,"date":"2026-01-01","category":"Salary","note":"January salary"}'
```

## Production Build

```bash
# Build all packages
PORT=8080 BASE_PATH=/ pnpm run build

# Run the production API server
NODE_ENV=production PORT=8080 node --enable-source-maps artifacts/api-server/dist/index.mjs
```

## Docker / Yandex Cloud Deployment

### Build the Docker image

```bash
docker build -t finance-tracker .
```

### Run locally with Docker

```bash
docker run -p 8080:8080 \
  -e DATABASE_URL="postgresql://user:password@host:5432/finance_tracker" \
  -e JWT_SECRET="your-secret-here" \
  -e NODE_ENV=production \
  finance-tracker
```

### Deploy to Yandex Cloud Container Registry

```bash
# Tag and push to Yandex Container Registry
docker tag finance-tracker cr.yandex/<registry-id>/finance-tracker:latest
docker push cr.yandex/<registry-id>/finance-tracker:latest
```

Then deploy using Yandex Serverless Containers or Yandex Managed Kubernetes. Set the environment variables (`DATABASE_URL`, `JWT_SECRET`, `NODE_ENV=production`) in your container/deployment configuration.

## API Routes

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | No | Register a new user |
| POST | `/api/auth/login` | No | Login and get JWT |
| GET | `/api/auth/me` | Yes | Get current user info |
| GET | `/api/transactions` | Yes | List transactions (filterable) |
| POST | `/api/transactions` | Yes | Create a transaction |
| GET | `/api/transactions/:id` | Yes | Get a transaction |
| PATCH | `/api/transactions/:id` | Yes | Update a transaction |
| DELETE | `/api/transactions/:id` | Yes | Delete a transaction |
| GET | `/api/dashboard/summary` | Yes | Income/expense/balance totals |
| GET | `/api/dashboard/recent` | Yes | Last 10 transactions |
| GET | `/api/dashboard/by-category` | Yes | Totals grouped by category |

## Future ML Integration

See `artifacts/api-server/src/lib/ml-placeholder.ts` for commented placeholder functions:

- `getCashGapPrediction(userId)` — predict when the user may run short on cash
- `getBalanceForecast(userId)` — forecast balance N days into the future
- `getUserFinancialSummary(userId)` — prepare transaction data for ML API payloads

Set `ML_API_URL` in your environment to point to your JupyterLab-trained model API endpoint, then uncomment and implement the functions.

## Project Structure

```
├── artifacts/
│   ├── api-server/        # Express backend
│   │   └── src/
│   │       ├── routes/    # auth, transactions, dashboard
│   │       └── lib/       # JWT auth, ML placeholder
│   └── finance-tracker/   # React + Vite frontend
│       └── src/
│           ├── pages/     # login, register, dashboard, transactions
│           └── components/
├── lib/
│   ├── db/                # Drizzle ORM schema (users, transactions)
│   ├── api-spec/          # OpenAPI specification
│   ├── api-zod/           # Generated Zod validation schemas
│   └── api-client-react/  # Generated React Query hooks
├── .env.example
├── Dockerfile
└── README.md
```
