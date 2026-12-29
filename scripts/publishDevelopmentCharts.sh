#!/usr/bin/env bash
# Publishes and signs charts of deploy/charts/ for the development cluster:
#
#   scripts/publishDevelopmentCharts.sh <folder> <chart> [<chart> ...]
#
# Writes <folder>/<chart>.yaml with the version and the digest of each, the pin
# that fundus-cloud builds its umbrella chart of development from. The version
# is that of the chart with the pre-release `dev.t<hash>` of deploy/charts/, so
# the same version is the same content, and one that this workflow published
# already is not built again. Runs in a job of deploy-development.yml with
# `packages: write` and `id-token: write`, logged in with Docker and Helm.
set -euo pipefail

folder=${1:?usage: publishDevelopmentCharts.sh <folder> <chart> ...}
shift
registry=ghcr.io/funduslabs/charts
hash=$(git rev-parse HEAD:deploy/charts)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir -p "$folder"

# The digest of a chart, when this workflow signed it on any branch.
signed_digest() {
  cosign verify "$1" --certificate-oidc-issuer https://token.actions.githubusercontent.com \
    --certificate-identity-regexp "^$GITHUB_SERVER_URL/$GITHUB_REPOSITORY/\.github/workflows/deploy-development\.yml@refs/heads/" \
    --output json 2> /dev/null | jq -er '.[0].critical.image."docker-manifest-digest"'
}

for name in "$@"; do
  chart=deploy/charts/$name
  version=$(sed -n 's/^version: //p' "$chart/Chart.yaml")-dev.t${hash:0:20}
  if digest=$(signed_digest "$registry/$name:$version"); then
    echo "The chart $name did not change: $version."
  else
    helm dependency build "$chart"
    helm package "$chart" --version "$version" --destination "$work"
    # ghcr.io sometimes answers the tag with "not found" right after the upload.
    for attempt in 1 2 3; do
      if helm push "$work/$name-$version.tgz" "oci://$registry" 2>&1 | tee "$work/push.log"; then break; fi
      if [ "$attempt" = 3 ]; then exit 1; fi
      sleep $((attempt * 5))
    done
    digest=$(sed -n 's/^Digest: \(sha256:[0-9a-f]\{64\}\)$/\1/p' "$work/push.log")
    scripts/signArtifact.sh "$registry/$name" "${digest:?helm push named no digest}"
  fi
  printf 'version: %s\ndigest: %s\n' "$version" "$digest" > "$folder/$name.yaml"
done
