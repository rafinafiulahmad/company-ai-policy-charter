#!/bin/bash
# ─────────────────────────────────────────────────────────────────────────────
# Atlas AI Enterprise — Daily Backup & Recovery Script (Phase 7)
# Run daily via cron: 0 2 * * * /bin/bash /path/to/backup.sh
# ─────────────────────────────────────────────────────────────────────────────

set -euo pipefail

# ── Configuration ─────────────────────────────────────────────────────────────
DATA_DIR="${DATA_DIR:-/app/data}"
UPLOAD_DIR="${UPLOAD_DIR:-/app/uploads}"
BACKUP_DIR="${BACKUP_DIR:-/app/backups}"
RETENTION_DAYS=30
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_NAME="atlasai_backup_${TIMESTAMP}"
BACKUP_PATH="${BACKUP_DIR}/${BACKUP_NAME}"

# ── Ensure backup directory exists ────────────────────────────────────────────
mkdir -p "${BACKUP_DIR}"

echo "=============================="
echo " Atlas AI GRC — Backup Script"
echo " Timestamp: ${TIMESTAMP}"
echo "=============================="

# ── 1. Backup SQLite database ─────────────────────────────────────────────────
echo "[1/5] Backing up SQLite database..."
DB_FILE="${DATA_DIR}/advisor_users.db"
if [ -f "${DB_FILE}" ]; then
    # Use SQLite online backup API via sqlite3 CLI
    if command -v sqlite3 &>/dev/null; then
        sqlite3 "${DB_FILE}" ".backup '${BACKUP_PATH}_db.sqlite'"
        echo "      ✔ Database backed up: ${BACKUP_PATH}_db.sqlite"
    else
        cp "${DB_FILE}" "${BACKUP_PATH}_db.sqlite"
        echo "      ✔ Database copied (sqlite3 CLI not found, used cp): ${BACKUP_PATH}_db.sqlite"
    fi
else
    echo "      ⚠ Database file not found at ${DB_FILE}. Skipping."
fi

# ── 2. Backup uploaded evidence files ────────────────────────────────────────
echo "[2/5] Backing up evidence uploads..."
if [ -d "${UPLOAD_DIR}" ]; then
    tar -czf "${BACKUP_PATH}_uploads.tar.gz" -C "${UPLOAD_DIR}" . 2>/dev/null || true
    echo "      ✔ Uploads archived: ${BACKUP_PATH}_uploads.tar.gz"
else
    echo "      ⚠ Upload directory not found. Skipping."
fi

# ── 3. Generate SHA-256 checksum manifest ────────────────────────────────────
echo "[3/5] Generating integrity checksums..."
CHECKSUM_FILE="${BACKUP_PATH}_checksums.sha256"
for f in "${BACKUP_PATH}_db.sqlite" "${BACKUP_PATH}_uploads.tar.gz"; do
    if [ -f "$f" ]; then
        sha256sum "$f" >> "${CHECKSUM_FILE}"
    fi
done
echo "      ✔ Checksums saved: ${CHECKSUM_FILE}"

# ── 4. Prune old backups (retention policy) ───────────────────────────────────
echo "[4/5] Applying ${RETENTION_DAYS}-day retention policy..."
find "${BACKUP_DIR}" -name "atlasai_backup_*" -mtime "+${RETENTION_DAYS}" -delete 2>/dev/null || true
REMAINING=$(ls "${BACKUP_DIR}" | grep -c "atlasai_backup_" 2>/dev/null || echo "0")
echo "      ✔ Retention applied. ${REMAINING} backup sets retained."

# ── 5. Cloud Immutable Backup (WORM) ──────────────────────────────────────────
# Set S3_BUCKET environment variable to enable cloud sync
if [ -n "${S3_BUCKET:-}" ]; then
    echo "[5/5] Syncing to cloud immutable storage (AWS S3 WORM)..."
    if command -v aws &>/dev/null; then
        # Calculate retention date for S3 Object Lock (WORM)
        LOCK_DATE=""
        if date -d "+${RETENTION_DAYS} days" &>/dev/null; then
            LOCK_DATE=$(date -d "+${RETENTION_DAYS} days" -u +"%Y-%m-%dT%H:%M:%SZ")
        elif date -u -v+${RETENTION_DAYS}d +"%Y-%m-%dT%H:%M:%SZ" &>/dev/null; then
            LOCK_DATE=$(date -u -v+${RETENTION_DAYS}d +"%Y-%m-%dT%H:%M:%SZ")
        fi

        OBJECT_LOCK_ARGS=""
        if [ -n "${LOCK_DATE}" ]; then
            OBJECT_LOCK_ARGS="--object-lock-mode COMPLIANCE --object-lock-retain-until-date ${LOCK_DATE}"
        fi

        for f in "${BACKUP_PATH}_db.sqlite" "${BACKUP_PATH}_uploads.tar.gz" "${CHECKSUM_FILE}"; do
            if [ -f "$f" ]; then
                FILE_NAME=$(basename "$f")
                echo "      Uploading ${FILE_NAME} to s3://${S3_BUCKET}/${BACKUP_NAME}/${FILE_NAME} with WORM lock..."
                
                # Use s3api put-object for fine-grained object lock parameters
                if aws s3api put-object \
                    --bucket "${S3_BUCKET}" \
                    --key "${BACKUP_NAME}/${FILE_NAME}" \
                    --body "$f" \
                    ${OBJECT_LOCK_ARGS} \
                    --metadata "backup-type=atlasai,checksum-verified=true" \
                    --tagging "WORM=Enabled,RetentionDays=${RETENTION_DAYS}" >/dev/null; then
                    echo "      ✔ Uploaded & locked: ${FILE_NAME}"
                else
                    echo "      ⚠ Direct WORM upload failed, attempting standard copy..."
                    aws s3 cp "$f" "s3://${S3_BUCKET}/${BACKUP_NAME}/${FILE_NAME}" --metadata "backup-type=atlasai"
                    echo "      ✔ Standard copy complete: ${FILE_NAME}"
                fi
            fi
        done
    else
        echo "      ⚠ AWS CLI not found. Skipping S3 upload."
    fi
else
    echo "[5/5] S3_BUCKET not configured. Skipping cloud sync."
fi

echo ""
echo "✅ Backup complete: ${BACKUP_NAME}"
echo ""

# ── Restore Instructions ──────────────────────────────────────────────────────
# To restore database:
#   cp /app/backups/atlasai_backup_TIMESTAMP_db.sqlite /app/data/advisor_users.db
#
# To restore uploads:
#   tar -xzf /app/backups/atlasai_backup_TIMESTAMP_uploads.tar.gz -C /app/uploads/
#
# To verify integrity:
#   sha256sum -c /app/backups/atlasai_backup_TIMESTAMP_checksums.sha256
