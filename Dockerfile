FROM node:24-slim AS base

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

# ─── Build Stage ─────────────────────────────────────────────────────────────
FROM base AS builder

WORKDIR /app

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY tsconfig.base.json tsconfig.json ./

COPY lib/db/package.json ./lib/db/
COPY lib/db/tsconfig.json ./lib/db/
COPY lib/db/src ./lib/db/src
COPY lib/db/drizzle.config.ts ./lib/db/
COPY lib/db/prisma ./lib/db/prisma

COPY lib/api-zod/package.json ./lib/api-zod/
COPY lib/api-zod/tsconfig.json ./lib/api-zod/
COPY lib/api-zod/src ./lib/api-zod/src

COPY lib/api-client-react/package.json ./lib/api-client-react/
COPY lib/api-client-react/tsconfig.json ./lib/api-client-react/
COPY lib/api-client-react/src ./lib/api-client-react/src

COPY lib/api-spec/package.json ./lib/api-spec/
COPY lib/api-spec/openapi.yaml ./lib/api-spec/
COPY lib/api-spec/orval.config.ts ./lib/api-spec/

COPY artifacts/api-server/package.json ./artifacts/api-server/
COPY artifacts/api-server/tsconfig.json ./artifacts/api-server/
COPY artifacts/api-server/build.mjs ./artifacts/api-server/
COPY artifacts/api-server/src ./artifacts/api-server/src

COPY artifacts/finance-tracker/package.json ./artifacts/finance-tracker/
COPY artifacts/finance-tracker/tsconfig.json ./artifacts/finance-tracker/
COPY artifacts/finance-tracker/vite.config.ts ./artifacts/finance-tracker/
COPY artifacts/finance-tracker/index.html ./artifacts/finance-tracker/
COPY artifacts/finance-tracker/src ./artifacts/finance-tracker/src

RUN pnpm install --frozen-lockfile

# Build libs
RUN pnpm run typecheck:libs

# Build API server
RUN pnpm --filter @workspace/api-server run build

# Build frontend (requires PORT and BASE_PATH)
RUN PORT=8080 BASE_PATH=/ pnpm --filter @workspace/finance-tracker run build

# ─── Production Stage ─────────────────────────────────────────────────────────
FROM base AS runner

WORKDIR /app

ENV NODE_ENV=production

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY tsconfig.base.json tsconfig.json ./

# Copy api-server production deps
COPY lib/db/package.json ./lib/db/
COPY lib/db/prisma ./lib/db/prisma
COPY lib/api-zod/package.json ./lib/api-zod/
COPY artifacts/api-server/package.json ./artifacts/api-server/

RUN pnpm install --frozen-lockfile --prod --filter @workspace/api-server...

# Generate Prisma client in production stage
RUN cd lib/db && npx prisma generate --schema ./prisma/schema.prisma

# Copy built server
COPY --from=builder /app/artifacts/api-server/dist ./artifacts/api-server/dist

# Copy built frontend (served as static files by the Express API)
COPY --from=builder /app/artifacts/finance-tracker/dist/public ./public

EXPOSE 8080

ENV PORT=8080

# Run Prisma migrate deploy then start server
CMD ["sh", "-c", "cd lib/db && npx prisma migrate deploy --schema ./prisma/schema.prisma; cd /app && node --enable-source-maps ./artifacts/api-server/dist/index.mjs"]
