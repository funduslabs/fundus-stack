#!/usr/bin/env bash
# Starts an image of app-platform on its own and checks how it serves the
# build: scripts/smokeTestAppImage.sh <image>
set -euo pipefail

image=${1:?usage: smokeTestAppImage.sh <image>}
container=$(docker run -d --cap-drop ALL --security-opt no-new-privileges --read-only \
  --tmpfs /data --tmpfs /config -p 127.0.0.1::8080 "$image")
trap 'docker rm -f "$container" > /dev/null' EXIT
url="http://$(docker port "$container" 8080/tcp)"

fail() {
  echo "$1" >&2
  docker logs "$container" >&2
  exit 1
}

# The status line and headers of a path, without carriage returns.
headers() {
  curl -sS -D - -o /dev/null "$url$1" | tr -d '\r'
}

# expect <path> <status> [header line]
expect() {
  local answer
  answer=$(headers "$1")
  head -n 1 <<< "$answer" | grep -q " $2" || fail "$1: expected status $2, got: $answer"
  if [ -n "${3:-}" ]; then
    grep -qixF "$3" <<< "$answer" || fail "$1: expected '$3', got: $answer"
  fi
}

curl -sS --retry 20 --retry-delay 1 --retry-all-errors -o /dev/null "$url/" || fail "the image does not answer"
page=$(curl -sSf "$url/")
grep -qF '__FUNDUS_CSP_NONCE__' <<< "$page" || fail "the page has no nonce placeholder"

for path in / /index.html /notes/releases/v1.2 /static/reports; do
  expect "$path" 200 "Cache-Control: no-store"
done
expect / 200 "X-Content-Type-Options: nosniff"

script=$(grep -o '/static/js/[^"]*\.js' <<< "$page" | head -n 1)
expect "$script" 200 "Cache-Control: public, max-age=31536000, immutable"
expect /static/js/none.js 404
echo "app-platform serves its build."
