#!/usr/bin/env bash
# Publishes every public package whose version is not on its registry yet.
# Packages still at 0.0.0 (added, never versioned) are left out, so pending
# changesets never block or leak a release. pnpm skips versions already on
# the registry, which makes this safe to run on every push to main.
set -euo pipefail

filters=$(pnpm -r ls --depth -1 --json |
  jq -r '.[] | select(.private != true and .version != "0.0.0") | "--filter=\(.name)"')

if [ -z "$filters" ]; then
  echo "No versioned packages to publish."
  exit 0
fi

pnpm build
# shellcheck disable=SC2086
pnpm -r $filters publish --no-git-checks
