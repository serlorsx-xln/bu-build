#!/usr/bin/env bash
# Generate production secrets and print env checklist
set -euo pipefail

echo "AUTH_SECRET=$(openssl rand -hex 32)"
echo "POSTGRES_PASSWORD=$(openssl rand -hex 16)"
echo ""
echo "Copy deploy/.env.production.example to .env and fill:"
echo "  - AUTH_SECRET (above)"
echo "  - DATABASE_URL / DIRECT_DATABASE_URL"
echo "  - NEXT_PUBLIC_APP_URL"
echo "  - RESEND_API_KEY + EMAIL_FROM (verified subdomain)"
echo "  - R2_* storage vars"
echo "  - SEED_ADMIN_EMAIL (your @bu.ac.th)"
