#!/usr/bin/env bash
# Build and start BU Build on VPS (run from repo root as app user)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if [[ ! -f .env ]]; then
  echo "Missing .env — copy deploy/.env.production.example to .env and fill values."
  exit 1
fi

echo "==> Install dependencies…"
pnpm install --frozen-lockfile

echo "==> Build…"
pnpm build

echo "==> Database migrate + SQL…"
pnpm db:migrate:deploy

echo "==> Production seed (categories, tags, admin only)…"
pnpm db:seed:prod

echo "==> Start / restart PM2…"
pm2 delete bubuild 2>/dev/null || true
pm2 start deploy/ecosystem.config.cjs
pm2 save

echo ""
echo "App running. Check: curl -s http://127.0.0.1:3000/api/health"
echo "Configure nginx + SSL, then run: bash deploy/smoke.sh https://YOUR_DOMAIN"
