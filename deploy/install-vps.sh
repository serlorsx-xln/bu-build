#!/usr/bin/env bash
# Bootstrap Ubuntu VPS for BU Build (Node 20, PostgreSQL 16, nginx, PM2)
# Run as root or with sudo: bash deploy/install-vps.sh
set -euo pipefail

APP_DIR="${APP_DIR:-/opt/bubuild}"
APP_USER="${APP_USER:-bubuild}"
DB_PASS="${DB_PASS:-$(openssl rand -hex 16)}"

echo "==> Installing system packages…"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq curl git nginx certbot python3-certbot-nginx postgresql postgresql-contrib ufw

echo "==> Node.js 20…"
if ! command -v node >/dev/null 2>&1 || [[ "$(node -v)" != v20* ]]; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
  apt-get install -y -qq nodejs
fi

echo "==> pnpm + PM2…"
corepack enable
corepack prepare pnpm@9.15.0 --activate
npm install -g pm2

echo "==> PostgreSQL database…"
sudo -u postgres psql -tc "SELECT 1 FROM pg_roles WHERE rolname='bubuild'" | grep -q 1 \
  || sudo -u postgres psql -c "CREATE USER bubuild WITH PASSWORD '${DB_PASS}';"
sudo -u postgres psql -tc "SELECT 1 FROM pg_database WHERE datname='bubuild'" | grep -q 1 \
  || sudo -u postgres psql -c "CREATE DATABASE bubuild OWNER bubuild;"

echo "==> App user + directories…"
id "$APP_USER" &>/dev/null || useradd -r -m -d "$APP_DIR" -s /bin/bash "$APP_USER"
mkdir -p "$APP_DIR" /var/log/bubuild
chown -R "$APP_USER:$APP_USER" "$APP_DIR" /var/log/bubuild

echo "==> Firewall…"
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw --force enable

echo ""
echo "============================================"
echo " VPS bootstrap complete"
echo "============================================"
echo "  App directory:  $APP_DIR"
echo "  DB user:        bubuild"
echo "  DB password:    $DB_PASS"
echo "  DATABASE_URL:   postgresql://bubuild:${DB_PASS}@127.0.0.1:5432/bubuild?schema=public"
echo ""
echo "Next steps:"
echo "  1. Clone repo to $APP_DIR (as $APP_USER)"
echo "  2. cp deploy/.env.production.example .env && edit values"
echo "  3. bash deploy/deploy-app.sh"
echo "  4. sudo cp deploy/nginx.conf /etc/nginx/sites-available/bubuild"
echo "  5. sudo ln -sf /etc/nginx/sites-available/bubuild /etc/nginx/sites-enabled/"
echo "  6. sudo certbot --nginx -d YOUR_DOMAIN"
echo "============================================"
