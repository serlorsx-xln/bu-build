#!/usr/bin/env bash
# Post-deploy smoke checks (run after nginx + SSL are configured)
# Usage: bash deploy/smoke.sh https://bubuild.app
set -euo pipefail

BASE="${1:-http://127.0.0.1:3000}"
BASE="${BASE%/}"

echo "==> Health check: $BASE/api/health"
RESP="$(curl -sf "$BASE/api/health")"
echo "$RESP"
echo "$RESP" | grep -q '"ok":true' || { echo "FAIL: health check"; exit 1; }

echo "==> Home page: $BASE/"
CODE="$(curl -sf -o /dev/null -w '%{http_code}' "$BASE/")"
[[ "$CODE" == "200" ]] || { echo "FAIL: home returned $CODE"; exit 1; }

echo "==> Feed (public): $BASE/feed"
CODE="$(curl -sf -o /dev/null -w '%{http_code}' "$BASE/feed")"
[[ "$CODE" == "200" ]] || { echo "FAIL: feed returned $CODE"; exit 1; }

echo ""
echo "Automated checks passed."
echo ""
echo "Manual pilot checklist:"
echo "  [ ] Login OTP with real @bu.ac.th email"
echo "  [ ] Complete onboarding + create project + upload image (R2)"
echo "  [ ] Send DM + receive notification"
echo "  [ ] Admin /admin — tabs localized, moderator permissions"
echo "  [ ] Guest can browse /feed without login"
