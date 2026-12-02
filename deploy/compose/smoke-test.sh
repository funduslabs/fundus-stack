#!/bin/sh
# Checks a running compose setup (CI runs it after `docker compose up`):
# the platform is ready through the proxy, and an operator's sign-in code
# arrives in Mailpit. Honours FUNDUS_PORT and MAILPIT_PORT.
set -eu

base="http://localhost:${FUNDUS_PORT:-3000}"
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

echo "Waiting for $base/health/ready"
retry 180 curl -sf "$base/health/ready" || { echo "The platform did not become ready." >&2; exit 1; }
curl -sf "$base/version"
echo

echo "Starting a sign-in for $operator"
curl -sf -o /dev/null -H "content-type: application/vnd.api+json" "$base/api/platform/v1/auth/sign-ins" \
  -d "{\"data\":{\"type\":\"sign-ins\",\"attributes\":{\"email\":\"$operator\",\"principalType\":\"operator\"}}}"

has_code() {
  curl -sf "$mailpit/api/v1/search?query=to:$operator%20subject:%22Your%20sign-in%20code%22" |
    grep -q '"messages_count":[1-9]'
}
retry 30 has_code || { echo "No sign-in code arrived in Mailpit." >&2; exit 1; }
echo "The sign-in code arrived in Mailpit."
