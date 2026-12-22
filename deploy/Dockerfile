# syntax=docker/dockerfile:1
FROM node:20-bookworm-slim AS base
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml ./
COPY prisma ./prisma
COPY patches ./patches
# Coolify may pass NODE_ENV=production as a build-arg; keep install able to
# pull prisma / build tooling from devDependencies.
ENV NODE_ENV=development
RUN --mount=type=cache,id=bu-build-pnpm,target=/root/.local/share/pnpm/store \
  pnpm install --frozen-lockfile

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
ARG NEXT_PUBLIC_APP_URL
ARG NEXT_PUBLIC_APP_NAME
ARG PUBLIC_SITE_URL
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL
ENV PUBLIC_SITE_URL=$PUBLIC_SITE_URL
ENV NEXT_PUBLIC_APP_NAME=$NEXT_PUBLIC_APP_NAME
ENV NODE_ENV=production
ENV BUILD_STANDALONE=true
RUN pnpm build

# Lean runtime: Next standalone + global prisma CLI for boot migrations
FROM base AS runner
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
ENV NODE_OPTIONS=--max-old-space-size=256
WORKDIR /app

COPY --from=builder /app/public ./public
COPY --from=builder /app/messages ./messages
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/prisma ./prisma
# prisma/seed.ts imports ../src/lib/constants (dependency-free) - only used
# when SEED_DEMO=true at boot, see deploy/docker-entrypoint.sh.
COPY --from=builder /app/src/lib/constants.ts ./src/lib/constants.ts
COPY deploy/docker-entrypoint.sh /entrypoint.sh

# Install prisma CLI into this stage (engines nest under the prisma package;
# do not COPY a top-level @prisma path from `npm install -g`).
# tsx runs prisma/seed.ts at boot when SEED_DEMO=true (matches pnpm-lock).
RUN npm install -g prisma@6.19.3 tsx@4.22.4 --omit=dev \
  && chmod +x /entrypoint.sh \
  && prisma -v \
  && tsx --version

EXPOSE 3000
ENTRYPOINT ["/entrypoint.sh"]
