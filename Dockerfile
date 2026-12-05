# syntax=docker/dockerfile:1
# supacommerce: Next.js app image. MySQL and MinIO run elsewhere.
#
# Targets:
#   runner   (default) the web app: `node server.js` on port 3000
#   migrator           runs `prisma migrate deploy` (and can run the seed)

FROM node:22-bookworm-slim AS base
WORKDIR /app
# openssl: needed by Prisma's migration engine.
RUN apt-get update && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*
ENV NEXT_TELEMETRY_DISABLED=1 \
    PRISMA_HIDE_UPDATE_MESSAGE=1

# --- dependencies (postinstall runs `prisma generate`, so the schema is needed here) ---
FROM base AS deps
COPY package.json package-lock.json .npmrc ./
COPY prisma ./prisma
COPY prisma.config.mjs ./
RUN npm ci

# --- build ---
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# NEXT_PUBLIC_* values are inlined into the browser bundle, so they must be set at build time.
ARG NEXT_PUBLIC_STORAGE_URL
ARG NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
ENV NEXT_PUBLIC_STORAGE_URL=$NEXT_PUBLIC_STORAGE_URL \
    NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=$NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
RUN npm run build

# --- migrations / seed: full toolchain, prisma CLI, migrations and seed data ---
FROM builder AS migrator
ENV NODE_ENV=production
# SEED_ON_DEPLOY=true also runs the seed (safe to repeat: existing products are skipped).
CMD ["sh", "-c", "npx prisma migrate deploy && if [ \"$SEED_ON_DEPLOY\" = \"true\" ]; then npx prisma db seed; fi"]

# --- runtime: only the standalone server ---
FROM base AS runner
ENV NODE_ENV=production \
    HOSTNAME=0.0.0.0 \
    PORT=3000
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]
