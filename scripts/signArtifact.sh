#!/usr/bin/env bash
# Signs an image or a chart in a registry by its digest, keyless with the
# OIDC token of the running workflow, and attaches a SLSA build provenance
# signed the same way (04 Continuous integration § 4.8 (3)):
# scripts/signArtifact.sh <name> <digest>
# Runs in a GitHub Actions job with `id-token: write`, logged in to the
# registry. Skips what this workflow already signed on this commit, so a job
# run again signs nothing twice.
set -euo pipefail

name=${1:?usage: signArtifact.sh <name> <digest>}
digest=${2:?usage: signArtifact.sh <name> <digest>}
ref="$name@$digest"
issuer=https://token.actions.githubusercontent.com
# GITHUB_WORKFLOW_REF is <owner>/<repository>/<path>@<ref>.
identity="$GITHUB_SERVER_URL/$GITHUB_WORKFLOW_REF"
repository="$GITHUB_SERVER_URL/$GITHUB_REPOSITORY"
workflow_path=${GITHUB_WORKFLOW_REF#"$GITHUB_REPOSITORY/"}
workflow_path=${workflow_path%@*}
verify=(--certificate-identity "$identity" --certificate-oidc-issuer "$issuer"
  --certificate-github-workflow-sha "$GITHUB_SHA")

if cosign verify "${verify[@]}" "$ref" > /dev/null 2>&1; then
  echo "$ref is signed already."
else
  cosign sign --yes "$ref"
fi

if cosign verify-attestation --type slsaprovenance1 "${verify[@]}" "$ref" > /dev/null 2>&1; then
  echo "$ref has its provenance already."
else
  # The predicate GitHub's build provenance attestations carry
  # (buildType https://actions.github.io/buildtypes/workflow/v1).
  predicate=$(mktemp)
  trap 'rm -f "$predicate"' EXIT
  jq -n \
    --arg repository "$repository" \
    --arg ref "$GITHUB_REF" \
    --arg sha "$GITHUB_SHA" \
    --arg path "$workflow_path" \
    --arg event "$GITHUB_EVENT_NAME" \
    --arg repository_id "$GITHUB_REPOSITORY_ID" \
    --arg owner_id "$GITHUB_REPOSITORY_OWNER_ID" \
    --arg runner "$RUNNER_ENVIRONMENT" \
    --arg run "$repository/actions/runs/$GITHUB_RUN_ID/attempts/$GITHUB_RUN_ATTEMPT" \
    '{
      buildDefinition: {
        buildType: "https://actions.github.io/buildtypes/workflow/v1",
        externalParameters: { workflow: { ref: $ref, repository: $repository, path: $path } },
        internalParameters: {
          github: {
            event_name: $event,
            repository_id: $repository_id,
            repository_owner_id: $owner_id,
            runner_environment: $runner
          }
        },
        resolvedDependencies: [{ uri: "git+\($repository)@\($ref)", digest: { gitCommit: $sha } }]
      },
      runDetails: {
        builder: { id: "https://github.com/actions/runner/\($runner)" },
        metadata: { invocationId: $run }
      }
    }' > "$predicate"
  cosign attest --yes --type slsaprovenance1 --predicate "$predicate" "$ref"
fi
echo "Signed $ref with its provenance." >> "$GITHUB_STEP_SUMMARY"
