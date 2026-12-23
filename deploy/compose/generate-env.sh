#!/bin/sh
# Writes .env next to this script with random secrets for the compose
# setup, and the certificates of mutual TLS (generate-certificates.sh). Refuses to overwrite an existing .env: its passwords are already
# in the PostgreSQL volume.
set -eu

cd "$(dirname "$0")"
if [ -e .env ]; then
  echo ".env exists; delete it (and the volume: docker compose down -v) to start over." >&2
  exit 1
fi

umask 077
cat > .env <<EOF
POSTGRES_PASSWORD=$(openssl rand -hex 24)
PLATFORM_DATABASE_OWNER_PASSWORD=$(openssl rand -hex 24)
PLATFORM_DATABASE_APP_PASSWORD=$(openssl rand -hex 24)
SPICEDB_DATABASE_PASSWORD=$(openssl rand -hex 24)
SPICEDB_PRESHARED_KEY=$(openssl rand -hex 24)
PLATFORM_MASTER_KEY=$(openssl rand -base64 32)
MAIL_SIGNING_SECRET=whsec_$(openssl rand -base64 32)
EOF
echo "Wrote $(pwd)/.env"
./generate-certificates.sh
