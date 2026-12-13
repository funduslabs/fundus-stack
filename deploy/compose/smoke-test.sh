#!/bin/sh
# Checks a running compose setup (CI runs it after `docker compose up`):
# every platform replica is healthy, products' networks hold only what they
# may reach, the platform is ready through the proxy, and an operator's
# sign-in code arrives in Mailpit. Honours FUNDUS_PORT and MAILPIT_PORT.
set -eu

base="http://localhost:${FUNDUS_PORT:-3000}"
# The operators have an address of their own; the proxy answers on every host.
operator_host="operator.localhost:${FUNDUS_PORT:-3000}"
mailpit="http://localhost:${MAILPIT_PORT:-8025}"
operator="operator@example.com"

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

echo "Starting a sign-in for $operator"
curl -sf -o /dev/null -H "Host: $operator_host" -H "content-type: application/vnd.api+json" "$base/api/platform/v1/auth/sign-ins" \
  -d "{\"data\":{\"type\":\"sign-ins\",\"attributes\":{\"email\":\"$operator\",\"principalType\":\"operator\"}}}"

has_code() {
  curl -sf "$mailpit/api/v1/search?query=to:$operator%20subject:%22Your%20sign-in%20code%22" |
    grep -q '"messages_count":[1-9]'
}
retry 30 has_code || { echo "No sign-in code arrived in Mailpit." >&2; exit 1; }
echo "The sign-in code arrived in Mailpit."
