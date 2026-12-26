#!/usr/bin/env bash
# Publishes every public package whose version is not on npm yet, as the last
# step of a release (.github/workflows/release.yml). pnpm skips the versions
# npm already has, so a failed run can be run again. In CI npm trusts the
# workflow itself (04 Continuous integration § 4.8 (4)): there is no token.
# `--tag latest` is explicit, because npm refuses to choose it for a version
# lower than an earlier one, as the first 0.x version of a package with an
# older, higher version is.
set -euo pipefail

pnpm build
pnpm --recursive publish --no-git-checks --access public --tag latest
