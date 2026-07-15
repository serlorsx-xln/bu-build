#!/bin/sh
set -eu

echo "[bu-build] Running migrations…"
prisma migrate deploy --schema=./prisma/schema.prisma
node ./prisma/apply-sql.mjs

echo "[bu-build] Starting Next.js…"
exec node server.js
