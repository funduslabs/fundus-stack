#!/bin/sh
# Checks a running compose setup started from empty volumes (CI runs it after
# `docker compose up`): every platform replica is healthy, only the gateway
# and Mailpit publish a port, products' networks hold only what they may
# reach and only the platform reaches the mail service, the platform is ready
# through the gateway, the tenant of `setup` answers at its address and serves
# the sign-in page, its owner's invitation arrived in Mailpit through the SMTP
# mail service, also when that starts after the platform (CI starts the setup
# with `--scale smtp-mail=0`; the script then starts it once the platform is
# up), the server command sends it again, the owner reset
# invites the owner again, the operator reset refuses an address that is no
# operator, and the owner accepts the invitation and signs in with an email
# code, both through the gateway. Honours FUNDUS_PORT and MAILPIT_PORT.
set -eu

base="http://localhost:${FUNDUS_PORT:-3000}"
api="$base/api/platform/v1"
mailpit="http://localhost:${MAILPIT_PORT:-8025}"
owner="owner@example.com"
jars=$(mktemp -d)
trap 'rm -rf "$jars"' EXIT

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

# Every published port points to the gateway (policy § 9.5 (1)), but Mailpit's.
for id in $(docker compose ps --quiet); do
  ports=$(docker inspect --format '{{range $port, $bindings := .NetworkSettings.Ports}}{{if $bindings}}{{$port}} {{end}}{{end}}' "$id")
  [ -n "$ports" ] || continue
  service=$(docker inspect --format '{{index .Config.Labels "com.docker.compose.service"}}' "$id")
  case "$service" in
    gateway | mailpit) ;;
    *)
      echo "$service publishes $ports; only the gateway and Mailpit may." >&2
      exit 1
      ;;
  esac
done

# Products join fundus_fundus and fundus_database: Mailpit, Valkey and
# SpiceDB must not be in them.
for network in fundus_fundus fundus_database; do
  members=$(docker network inspect --format '{{range .Containers}}{{.Name}} {{end}}' "$network")
  case "$members" in
    *mailpit* | *valkey* | *spicedb* | *smtp-mail*)
      echo "$network holds more than it may: $members" >&2
      exit 1
      ;;
  esac
done

# Only the platform reaches the mail service: fundus_mail holds the platform
# replicas and smtp-mail alone, and Mailpit is only on its way out.
for member in $(docker network inspect --format '{{range .Containers}}{{.Name}} {{end}}' fundus_mail); do
  case "$member" in
    fundus-platform-* | fundus-smtp-mail-*) ;;
    *)
      echo "fundus_mail holds $member; only the platform and the mail service may be in it." >&2
      exit 1
      ;;
  esac
done
members=$(docker network inspect --format '{{range .Containers}}{{.Name}} {{end}}' fundus_smtp)
case "$members" in
  *platform* | *gateway*)
    echo "fundus_smtp holds more than the mail service and Mailpit: $members" >&2
    exit 1
    ;;
esac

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
# A setup started without the mail service: the invitation waits in the
# queue of the platform until the mail service starts.
if [ -z "$(docker compose ps --quiet smtp-mail)" ]; then
  sleep 5
  if [ "$(invitations)" -ne 0 ]; then
    echo "An invitation arrived without a mail service." >&2
    exit 1
  fi
  echo "Starting the mail service after the platform"
  docker compose up -d --no-build smtp-mail
fi
retry 180 has_invitations 1 || { echo "No owner invitation arrived in Mailpit." >&2; exit 1; }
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

# The text of the newest mail to the owner whose subject holds $1.
latest_mail() {
  id=$(curl -sf "$mailpit/api/v1/search?query=to:$owner%20subject:%22$1%22&limit=1" |
    sed -n 's/.*"messages":\[{[^}]*"ID":"\([^"]*\)".*/\1/p')
  [ -n "$id" ] && curl -sf "$mailpit/api/v1/message/$id" | sed -n 's/.*"Text":"\([^"]*\)".*/\1/p'
}

# The owner accepts the newest invitation, as the link in the mail does, and
# is signed in by it: the session cookie authenticates at the gateway.
token=$(latest_mail "You%20are%20invited" | sed -n 's/.*#token=\([A-Za-z0-9_-]*\).*/\1/p')
[ -n "$token" ] || { echo "The invitation holds no token." >&2; exit 1; }
latest_mail "You%20are%20invited" | grep -q "$base/invitations/accept#token=" ||
  { echo "The invitation does not link to $base." >&2; exit 1; }
status=$(curl -s -o /dev/null -w '%{http_code}' -c "$jars/accepted" -H "Origin: $base" \
  -H 'content-type: application/vnd.api+json' "$api/auth/invitation-acceptances" \
  -d "{\"data\":{\"type\":\"invitation-acceptances\",\"attributes\":{\"token\":\"$token\",\"displayName\":\"Olivia Owner\"}}}")
[ "$status" = 201 ] || { echo "Accepting the invitation answered $status." >&2; exit 1; }
status=$(curl -s -o /dev/null -w '%{http_code}' -b "$jars/accepted" "$api/auth/me")
[ "$status" = 200 ] || { echo "The owner is not signed in after accepting: $status." >&2; exit 1; }
echo "The owner accepted the invitation and is signed in."

# A new sign-in with an email code from Mailpit, through the gateway.
codes() {
  curl -sf "$mailpit/api/v1/search?query=to:$owner%20subject:%22Your%20sign-in%20code%22" |
    sed -n 's/.*"messages_count":\([0-9]*\).*/\1/p'
}
has_codes() {
  [ "$(codes)" -ge "$1" ]
}
before=$(codes)
sign_in=$(curl -sf -c "$jars/signed-in" -H "Origin: $base" -H 'content-type: application/vnd.api+json' \
  "$api/auth/sign-ins" -d "{\"data\":{\"type\":\"sign-ins\",\"attributes\":{\"email\":\"$owner\"}}}") ||
  { echo "The sign-in was not started." >&2; exit 1; }
sign_in_id=$(echo "$sign_in" | sed -n 's/.*"data":{[^}]*"id":"\([^"]*\)".*/\1/p')
[ -n "$sign_in_id" ] || { echo "The sign-in has no id: $sign_in" >&2; exit 1; }
retry 30 has_codes $((before + 1)) || { echo "No sign-in code arrived in Mailpit." >&2; exit 1; }
code=$(latest_mail "Your%20sign-in%20code" | sed -n 's/.*code is:[^0-9]*\([0-9]\{6\}\).*/\1/p')
status=$(curl -s -o /dev/null -w '%{http_code}' -b "$jars/signed-in" -c "$jars/signed-in" -H "Origin: $base" \
  -H 'content-type: application/vnd.api+json' "$api/auth/sign-ins/$sign_in_id/verify-email-code" \
  -d "{\"data\":{\"type\":\"sign-in-codes\",\"attributes\":{\"code\":\"$code\"}}}")
[ "$status" = 200 ] || { echo "Verifying the sign-in code answered $status." >&2; exit 1; }
me=$(curl -sf -b "$jars/signed-in" "$api/auth/me") || { echo "The owner is not signed in by the code." >&2; exit 1; }
echo "$me" | grep -q "$owner" || { echo "Signed in as someone else: $me" >&2; exit 1; }
echo "The owner signed in with an email code through the gateway."
