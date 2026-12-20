FROM node:22-alpine3.21
# pg_dump y psql para los respaldos del administrador: su versión debe ser la del servidor PostgreSQL o mayor
# (PG_VERSION=17 si la base de Railway es PostgreSQL 17).
ARG PG_VERSION=16
RUN apk add --no-cache openssl postgresql${PG_VERSION}-client && corepack enable
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/backend/package.json apps/backend/
RUN pnpm install --frozen-lockfile --filter backend...
COPY packages/shared packages/shared
COPY apps/backend apps/backend
RUN pnpm --filter @nexo/shared build \
 && pnpm --filter backend exec prisma generate \
 && pnpm --filter backend build
WORKDIR /app/apps/backend
EXPOSE 3000
# Al arrancar: migraciones pendientes, catálogo base (y datos demo si SEED_DEMO no es false) y la API.
CMD ["sh", "-c", "pnpm exec prisma migrate deploy && pnpm exec prisma db seed && node dist/main.js"]
