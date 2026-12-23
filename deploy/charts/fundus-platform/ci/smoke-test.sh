#!/bin/sh
# Checks an evaluation install of the chart (CI runs it on kind after
# `helm install -f ci/evaluation-values.yaml`): `helm test` passes, every
# deployable runs at least two ready replicas, the platform is ready through
# the gateway and serves /metrics, the tenant of `setup` answers at its
# address and serves the sign-in page through the gateway, its owner's
# invitation arrived in Mailpit through the SMTP mail service, also when that
# starts after the platform (CI installs it with no replicas; the script then
# scales it up), the server command sends it again, the owner accepts it and
# signs in with an email code, and Valkey refuses unauthenticated clients and
# keeps the ACL user `example` (ci/evaluation-values.yaml) to its prefix.
# Arguments: the release name (default `fundus`); KUBECTL_NAMESPACE sets the
# namespace.
set -eu

release=${1:-fundus}
namespace=${KUBECTL_NAMESPACE:-default}
platform="$release-service-platform"
gateway="$release-service-gateway"
bundled="$release-fundus-platform"
smtp_mail="$release-service-smtp-mail"
owner="owner@example.com"
base="http://localhost:3000"
api="$base/api/platform/v1"
metrics="http://localhost:9464"
mailpit="http://localhost:8025"
jars=$(mktemp -d)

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

helm test "$release" --namespace "$namespace"

for deployment in "$platform" "$gateway" "$release-app-platform"; do
  replicas=$(kubectl --namespace "$namespace" get deployment "$deployment" -o jsonpath='{.spec.replicas}')
  ready=$(kubectl --namespace "$namespace" get deployment "$deployment" -o jsonpath='{.status.readyReplicas}')
  if [ "$replicas" -lt 2 ] || [ "$ready" != "$replicas" ]; then
    echo "$ready of $replicas replicas of $deployment are ready; expected at least 2." >&2
    exit 1
  fi
done

# Valkey has no default user, and the product's ACL user touches only its
# own keys (the password stays in the container's environment).
valkey() {
  kubectl --namespace "$namespace" exec "deployment/$bundled-valkey" -- sh -c "$1"
}
valkey "valkey-cli get example:smoke" | grep -q NOAUTH || { echo "Valkey answers without a password." >&2; exit 1; }
as_example="REDISCLI_AUTH=\"\$VALKEY_PASSWORD_0\" valkey-cli --user example"
valkey "$as_example set example:smoke 1" | grep -q OK ||
  { echo "The product's ACL user cannot write its own keys." >&2; exit 1; }
valkey "$as_example get smoke" | grep -q NOPERM ||
  { echo "The product's ACL user reaches keys outside its prefix." >&2; exit 1; }
echo "Valkey: no default user; the product's ACL user is limited to its prefix."

# Every request from outside passes the gateway, as through the Ingress.
kubectl --namespace "$namespace" port-forward "service/$gateway" 3000:3000 > /dev/null &
forwards=$!
kubectl --namespace "$namespace" port-forward "service/$platform-metrics" 9464:9464 > /dev/null &
forwards="$forwards $!"
kubectl --namespace "$namespace" port-forward "deployment/$bundled-mailpit" 8025:8025 > /dev/null &
forwards="$forwards $!"
# shellcheck disable=SC2086
trap 'kill $forwards 2> /dev/null || true; rm -rf "$jars"' EXIT

echo "Waiting for $base/health/ready"
retry 60 curl -sf "$base/health/ready" || { echo "The platform did not become ready." >&2; exit 1; }
curl -sf "$base/version"
echo
retry 30 curl -sf "$metrics/metrics" || { echo "No metrics on $metrics/metrics." >&2; exit 1; }

# `401` asks for a credential; an address without a tenant answers `404`.
status=$(curl -s -o /dev/null -w '%{http_code}' "$base/api/platform/v1/auth/me")
if [ "$status" != 401 ]; then
  echo "The tenant of the setup section does not answer at $base: $status." >&2
  exit 1
fi

# The sign-in page through the gateway, with its Content Security Policy and
# the nonce filled in.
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
retry 30 curl -sf "$mailpit/livez" || { echo "Mailpit is not reachable." >&2; exit 1; }
# An install without a running mail service: the invitation waits in the
# queue of the platform until the mail service starts.
if [ "$(kubectl --namespace "$namespace" get deployment "$smtp_mail" -o jsonpath='{.spec.replicas}')" = 0 ]; then
  sleep 5
  if [ "$(invitations)" -ne 0 ]; then
    echo "An invitation arrived without a mail service." >&2
    exit 1
  fi
  echo "Starting the mail service after the platform"
  kubectl --namespace "$namespace" scale "deployment/$smtp_mail" --replicas=2
  kubectl --namespace "$namespace" rollout status "deployment/$smtp_mail" --timeout=3m
fi
retry 180 has_invitations 1 || { echo "No owner invitation arrived in Mailpit." >&2; exit 1; }
before=$(invitations)
echo "The owner invitation arrived in Mailpit."

# After an upgrade the owner has accepted the invitation of the first run, and
# the command says so.
accepted=false
if output=$(kubectl --namespace "$namespace" exec "deployment/$platform" -- \
  node .output/commands/index.mjs send-owner-invitation 2>&1); then
  echo "$output"
  retry 30 has_invitations $((before + 1)) || { echo "The invitation was not sent again." >&2; exit 1; }
  echo "The command sent the invitation again."
elif echo "$output" | grep -q "its owner accepted it"; then
  accepted=true
  echo "The owner accepted the invitation in an earlier run."
else
  echo "$output" >&2
  exit 1
fi

# The text of the newest mail to the owner whose subject holds $1.
latest_mail() {
  id=$(curl -sf "$mailpit/api/v1/search?query=to:$owner%20subject:%22$1%22&limit=1" |
    sed -n 's/.*"messages":\[{[^}]*"ID":"\([^"]*\)".*/\1/p')
  [ -n "$id" ] && curl -sf "$mailpit/api/v1/message/$id" | sed -n 's/.*"Text":"\([^"]*\)".*/\1/p'
}

# The owner accepts the newest invitation, as the link in the mail does, and
# is signed in by it, through the gateway.
if [ "$accepted" = false ]; then
  token=$(latest_mail "You%20are%20invited" | sed -n 's/.*#token=\([A-Za-z0-9_-]*\).*/\1/p')
  [ -n "$token" ] || { echo "The invitation holds no token." >&2; exit 1; }
  status=$(curl -s -o /dev/null -w '%{http_code}' -c "$jars/accepted" -H "Origin: $base" \
    -H 'content-type: application/vnd.api+json' "$api/auth/invitation-acceptances" \
    -d "{\"data\":{\"type\":\"invitation-acceptances\",\"attributes\":{\"token\":\"$token\",\"displayName\":\"Olivia Owner\"}}}")
  [ "$status" = 201 ] || { echo "Accepting the invitation answered $status." >&2; exit 1; }
  status=$(curl -s -o /dev/null -w '%{http_code}' -b "$jars/accepted" "$api/auth/me")
  [ "$status" = 200 ] || { echo "The owner is not signed in after accepting: $status." >&2; exit 1; }
  echo "The owner accepted the invitation and is signed in."
fi

# A sign-in with an email code from Mailpit, through the gateway.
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
retry 60 has_codes $((before + 1)) || { echo "No sign-in code arrived in Mailpit." >&2; exit 1; }
code=$(latest_mail "Your%20sign-in%20code" | sed -n 's/.*code is:[^0-9]*\([0-9]\{6\}\).*/\1/p')
status=$(curl -s -o /dev/null -w '%{http_code}' -b "$jars/signed-in" -c "$jars/signed-in" -H "Origin: $base" \
  -H 'content-type: application/vnd.api+json' "$api/auth/sign-ins/$sign_in_id/verify-email-code" \
  -d "{\"data\":{\"type\":\"sign-in-codes\",\"attributes\":{\"code\":\"$code\"}}}")
[ "$status" = 200 ] || { echo "Verifying the sign-in code answered $status." >&2; exit 1; }
me=$(curl -sf -b "$jars/signed-in" "$api/auth/me") || { echo "The owner is not signed in by the code." >&2; exit 1; }
echo "$me" | grep -q "$owner" || { echo "Signed in as someone else: $me" >&2; exit 1; }
echo "The owner signed in with an email code through the gateway."
