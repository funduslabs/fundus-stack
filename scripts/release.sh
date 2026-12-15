#!/usr/bin/env bash
# Publishes every public package whose version is not on its registry yet.
# Packages still at 0.0.0 (added, never versioned) are left out, so pending
# changesets never block or leak a release. pnpm skips versions already on
# the registry, which makes this safe to run on every push to main.
# A package that a pending changeset names is left out too: its code is
# ahead of its version, which the version PR bumps first. This matters when a
# package is new on its registry, as every package was after the move to
# @fundusstack on npm.
set -euo pipefail

pending=$(awk 'FNR == 1 { n = 0 } /^---$/ { n++; next } n == 1' .changeset/*.md |
  sed -nE "s/^[\"']?(@[^\"':]+)[\"']?: *(patch|minor|major) *$/\1/p" | sort -u | jq -R . | jq -sc .)

filters=$(pnpm -r ls --depth -1 --json |
  jq -r --argjson pending "$pending" \
    '.[] | select(.private != true and .version != "0.0.0" and (.name | IN($pending[]) | not)) | "--filter=\(.name)"')

if [ -z "$filters" ]; then
  echo "No versioned packages to publish."
  exit 0
fi

pnpm build
# shellcheck disable=SC2086
pnpm -r $filters publish --no-git-checks
