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
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL
ENV NEXT_PUBLIC_APP_NAME=$NEXT_PUBLIC_APP_NAME
ENV NODE_ENV=production
RUN pnpm build

# Isolated prisma CLI (avoids copying the fat pnpm store into runtime)
FROM base AS prisma-cli
RUN npm install -g prisma@6.19.3 --omit=dev

# Lean runtime: Next standalone + prisma CLI for boot migrations only
FROM base AS runner
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
# Cap V8 heap so a spike does not thrash a small VPS
ENV NODE_OPTIONS=--max-old-space-size=384
WORKDIR /app

COPY --from=builder /app/public ./public
COPY --from=builder /app/messages ./messages
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/prisma ./prisma
COPY --from=prisma-cli /usr/local/lib/node_modules/prisma /usr/local/lib/node_modules/prisma
COPY --from=prisma-cli /usr/local/lib/node_modules/@prisma /usr/local/lib/node_modules/@prisma
COPY --from=prisma-cli /usr/local/bin/prisma /usr/local/bin/prisma
COPY deploy/docker-entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

EXPOSE 3000
ENTRYPOINT ["/entrypoint.sh"]
