# Personal Finance Tracker

## Overview

A full-stack personal finance tracking web application. Users can register, log in, and manage their income and expenses through a dashboard. Built on a pnpm monorepo using React + Vite on the frontend and Express + PostgreSQL on the backend.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui + Wouter routing
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Auth**: bcryptjs (password hashing) + JWT (jsonwebtoken)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm run db:push` — push Drizzle DB schema changes (dev only)
- `pnpm run db:seed` — seed demo user + sample transactions (`demo@example.com` / `demo1234`)
- `pnpm run db:migrate` — run Prisma migrate dev (create migration files)
- `pnpm run db:studio` — open Prisma Studio to browse data
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/finance-tracker run dev` — run frontend locally (requires PORT and BASE_PATH)

## Architecture

### Frontend (`artifacts/finance-tracker`)
- `/login` — Login page
- `/register` — Registration page
- `/dashboard` — Summary cards, category breakdown chart, recent transactions
- `/transactions` — Full filterable transaction list with edit/delete
- `/transactions/new` — Add new transaction form
- `/transactions/:id/edit` — Edit existing transaction

### Backend (`artifacts/api-server`)
Routes:
- `POST /api/auth/register` — Register new user
- `POST /api/auth/login` — Login, returns JWT
- `GET /api/auth/me` — Get current user (requires Bearer token)
- `GET /api/transactions` — List transactions (filterable: type, dateFrom, dateTo, limit, offset)
- `POST /api/transactions` — Create transaction
- `GET /api/transactions/:id` — Get single transaction
- `PATCH /api/transactions/:id` — Update transaction
- `DELETE /api/transactions/:id` — Delete transaction
- `GET /api/dashboard/summary` — Income/expenses/balance totals
- `GET /api/dashboard/recent` — Last 10 transactions
- `GET /api/dashboard/by-category` — Totals grouped by category and type

### Database (`lib/db`)
- Schema managed by **Drizzle ORM** (source of truth) + mirrored in **Prisma** (`lib/db/prisma/schema.prisma`)
- `users` table: id, email (unique), phone, password_hash, created_at
- `transactions` table: id, user_id (FK), type (income/expense), amount, date, category, note, created_at, updated_at
- Seed: `lib/db/prisma/seed.ts` — creates demo user (`demo@example.com` / `demo1234`) + 15 sample transactions with Russian categories

## Environment Variables

- `DATABASE_URL` — PostgreSQL connection string (auto-set by Replit DB)
- `JWT_SECRET` — JWT signing secret (stored as Replit secret)
- `PORT` — Server port (auto-set by Replit)

## Files of Note

- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth for all API types)
- `artifacts/api-server/src/lib/auth.ts` — JWT sign/verify and requireAuth middleware
- `artifacts/api-server/src/lib/ml-placeholder.ts` — Placeholder for future ML API integration
- `.env.example` — Environment variable template for local/production setup
- `Dockerfile` — Docker build for Yandex Cloud deployment
- `README.md` — Full setup and deployment instructions

## Future ML Integration

See `artifacts/api-server/src/lib/ml-placeholder.ts` for commented placeholder functions:
- `getCashGapPrediction(userId)` — cash-gap prediction via external ML API
- `getBalanceForecast(userId)` — balance forecasting via external ML API
- `getUserFinancialSummary(userId)` — prepare transaction data for ML API payloads

Set `ML_API_URL` to your ML service URL and uncomment the functions to enable.

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
