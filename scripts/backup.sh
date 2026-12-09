#!/usr/bin/env bash
# Nightly Postgres backup with 7-day retention.
set -euo pipefail                      # stop on errors, unset vars, failed pipes

BACKUP_DIR="${BACKUP_DIR:-/var/backups/quicklink}"
DB_URL="${DATABASE_URL:?DATABASE_URL is not set}"
KEEP_DAYS=7
STAMP="$(date +%Y-%m-%d_%H%M)"
FILE="$BACKUP_DIR/quicklink_$STAMP.sql.gz"

mkdir -p "$BACKUP_DIR"
echo "[$(date -Is)] starting backup -> $FILE"

pg_dump "$DB_URL" | gzip > "$FILE"

# delete backups older than KEEP_DAYS
find "$BACKUP_DIR" -name 'quicklink_*.sql.gz' -mtime +"$KEEP_DAYS" -print -delete

SIZE="$(du -h "$FILE" | cut -f1)"
echo "[$(date -Is)] done, size=$SIZE"
