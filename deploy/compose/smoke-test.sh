#!/bin/sh
# Checks a running compose setup (CI runs it after `docker compose up`):
# every platform replica is healthy, products' networks hold only what they
# may reach, the platform is ready through the proxy, the tenant of `setup`
# answers at its address and serves the sign-in page, its owner's invitation
# arrived in Mailpit, the server command sends it again, the owner reset invites the owner again and
# the operator reset refuses an address that is no operator. Honours
# FUNDUS_PORT and MAILPIT_PORT.
set -eu

base="http://localhost:${FUNDUS_PORT:-3000}"
mailpit="http://localhost:${MAILPIT_PORT:-8025}"
owner="owner@example.com"

# Polls a command once a second until it succeeds or the seconds run out.
retry() {
  seconds=$1
  shift
  while ! "$@" > /dev/null 2>&1; do
    seconds=$((seconds - 1))
    if [ "$seconds" -le 0 ]; then return 1; fi
    sleep 1
  done
}

# Every replica answers /health/ready (the image's health check).
all_healthy() {
  ids=$(docker compose ps --quiet platform)
  [ -n "$ids" ] || return 1
  for id in $ids; do
    [ "$(docker inspect --format '{{.State.Health.Status}}' "$id")" = healthy ] || return 1
  done
}
echo "Waiting for every platform replica to be healthy"
retry 180 all_healthy || { echo "Not every platform replica became healthy." >&2; exit 1; }

# Products join fundus_fundus and fundus_database: Mailpit, Valkey and
# SpiceDB must not be in them.
for network in fundus_fundus fundus_database; do
  members=$(docker network inspect --format '{{range .Containers}}{{.Name}} {{end}}' "$network")
  case "$members" in
    *mailpit* | *valkey* | *spicedb*)
      echo "$network holds more than it may: $members" >&2
      exit 1
      ;;
  esac
done

echo "Waiting for $base/health/ready"
retry 180 curl -sf "$base/health/ready" || { echo "The platform did not become ready." >&2; exit 1; }
curl -sf "$base/version"
echo

# `401` asks for a credential; an address without a tenant answers `404`.
status=$(curl -s -o /dev/null -w '%{http_code}' "$base/api/platform/v1/auth/me")
if [ "$status" != 401 ]; then
  echo "The tenant of the setup section does not answer at $base: $status." >&2
  exit 1
fi

# The sign-in page: the build of app-platform from its own image, through the
# gateway, with its Content Security Policy and the nonce filled in.
page=$(curl -sf -D - "$base/sign-in") || { echo "No sign-in page at $base/sign-in." >&2; exit 1; }
echo "$page" | grep -qi '^content-security-policy: .*nonce-' || { echo "The sign-in page has no Content Security Policy." >&2; exit 1; }
if echo "$page" | grep -q '__FUNDUS_CSP_NONCE__'; then
  echo "The sign-in page still holds the nonce placeholder." >&2
  exit 1
fi
echo "The sign-in page is served through the gateway."

invitations() {
  curl -sf "$mailpit/api/v1/search?query=to:$owner%20subject:%22You%20are%20invited%22" |
    sed -n 's/.*"messages_count":\([0-9]*\).*/\1/p'
}
has_invitations() {
  [ "$(invitations)" -ge "$1" ]
}
retry 30 has_invitations 1 || { echo "No owner invitation arrived in Mailpit." >&2; exit 1; }
before=$(invitations)
echo "The owner invitation arrived in Mailpit."

docker compose exec -T platform node .output/commands/index.mjs send-owner-invitation
retry 30 has_invitations $((before + 1)) || { echo "The invitation was not sent again." >&2; exit 1; }
echo "The command sent the invitation again."

# The owner has not accepted yet, so the reset invites the address again.
before=$(invitations)
docker compose exec -T platform node .output/commands/index.mjs reset-owner-access "$owner"
retry 30 has_invitations $((before + 1)) || { echo "The owner reset sent no invitation." >&2; exit 1; }
echo "The owner reset invited the owner again."

# The installation has no operators, so the operator reset refuses every address.
if docker compose exec -T platform node .output/commands/index.mjs reset-operator-access "$owner"; then
  echo "The operator reset accepted an address that is no operator." >&2
  exit 1
fi
echo "The operator reset refused an address that is no operator."
