#!/usr/bin/env bash
# Daily Postgres backup — add to cron: 0 3 * * * /opt/bubuild/deploy/backup-db.sh
set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-/var/backups/bubuild}"
mkdir -p "$BACKUP_DIR"
STAMP="$(date +%F_%H%M)"
FILE="$BACKUP_DIR/bubuild-$STAMP.sql.gz"

pg_dump -U bubuild bubuild | gzip > "$FILE"
find "$BACKUP_DIR" -name 'bubuild-*.sql.gz' -mtime +14 -delete
echo "Backup saved: $FILE"
