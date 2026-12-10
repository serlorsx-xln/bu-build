#!/bin/sh
set -eu

echo "[bu-build] Running migrations…"
prisma migrate deploy --schema=./prisma/schema.prisma
node ./prisma/apply-sql.mjs

# Opt-in demo/mock data. prisma/seed.ts is idempotent (upserts / find-or-create),
# so re-running is safe, but leave SEED_DEMO unset or "false" in normal operation.
# A seed failure must never keep the site down, so it is not fatal.
if [ "${SEED_DEMO:-false}" = "true" ]; then
  echo "[bu-build] SEED_DEMO=true - seeding demo data…"
  tsx ./prisma/seed.ts || echo "[bu-build] WARNING: demo seed failed; continuing startup"
fi

echo "[bu-build] Starting Next.js…"
exec node server.js
