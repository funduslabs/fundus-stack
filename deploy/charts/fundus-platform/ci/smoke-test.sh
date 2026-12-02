#!/bin/sh
# Checks an evaluation install of the chart (CI runs it on kind after
# `helm install -f ci/evaluation-values.yaml`): `helm test` passes, every
# platform replica is ready, the platform is ready and serves /metrics, and
# an operator's sign-in code arrives in Mailpit. Arguments: the release
# name (default `fundus`); KUBECTL_NAMESPACE sets the namespace.
set -eu

release=${1:-fundus}
namespace=${KUBECTL_NAMESPACE:-default}
platform="$release-fundus-platform"
operator="operator@example.com"
base="http://localhost:3000"
metrics="http://localhost:9464"
mailpit="http://localhost:8025"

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

replicas=$(kubectl --namespace "$namespace" get deployment "$platform" -o jsonpath='{.spec.replicas}')
ready=$(kubectl --namespace "$namespace" get deployment "$platform" -o jsonpath='{.status.readyReplicas}')
if [ "$replicas" -lt 2 ] || [ "$ready" != "$replicas" ]; then
  echo "$ready of $replicas platform replicas are ready; expected at least 2." >&2
  exit 1
fi

kubectl --namespace "$namespace" port-forward "service/$platform" 3000:3000 > /dev/null &
forwards=$!
kubectl --namespace "$namespace" port-forward "service/$platform-metrics" 9464:9464 > /dev/null &
forwards="$forwards $!"
kubectl --namespace "$namespace" port-forward "deployment/$platform-mailpit" 8025:8025 > /dev/null &
forwards="$forwards $!"
# shellcheck disable=SC2086
trap 'kill $forwards 2> /dev/null || true' EXIT

echo "Waiting for $base/health/ready"
retry 60 curl -sf "$base/health/ready" || { echo "The platform did not become ready." >&2; exit 1; }
curl -sf "$base/version"
echo
retry 30 curl -sf "$metrics/metrics" || { echo "No metrics on $metrics/metrics." >&2; exit 1; }

codes() {
  curl -sf "$mailpit/api/v1/search?query=to:$operator%20subject:%22Your%20sign-in%20code%22" |
    sed -n 's/.*"messages_count":\([0-9]*\).*/\1/p'
}
retry 30 curl -sf "$mailpit/livez" || { echo "Mailpit is not reachable." >&2; exit 1; }
before=$(codes)

echo "Starting a sign-in for $operator"
curl -sf -o /dev/null -H "content-type: application/vnd.api+json" "$base/api/platform/v1/auth/sign-ins" \
  -d "{\"data\":{\"type\":\"sign-ins\",\"attributes\":{\"email\":\"$operator\",\"principalType\":\"operator\"}}}"

# A new code, not one of an earlier run.
has_new_code() {
  [ "$(codes)" -gt "$before" ]
}
retry 30 has_new_code || { echo "No sign-in code arrived in Mailpit." >&2; exit 1; }
echo "The sign-in code arrived in Mailpit."
