#!/usr/bin/env bash
# Brings main back into next after a release or a hotfix: scripts/mergeBack.sh
# Moves next forward when nothing was merged into it since, and makes a merge
# commit otherwise. Runs in a clone with the whole history and the name and
# email of the committer set; TOKEN pushes. Writes `conflict` to the outputs
# of the step: true when files conflict, and nothing is pushed then.
set -euo pipefail

remote="https://x-access-token:$TOKEN@github.com/$GITHUB_REPOSITORY.git"

if [ -z "$(git ls-remote --heads origin next)" ]; then
  echo "There is no branch next yet."
  exit 0
fi

# next can move while this runs, and the push is refused then.
for attempt in 1 2 3; do
  git fetch --quiet origin main next
  git checkout --quiet -B next origin/next
  if git merge-base --is-ancestor origin/main next; then
    echo "next already contains main."
    exit 0
  fi
  if ! git merge -m "Merge branch 'main' into next" origin/main; then
    git merge --abort
    echo "conflict=true" >> "$GITHUB_OUTPUT"
    echo "::warning::main and next conflict."
    exit 0
  fi
  if git push "$remote" next:next; then exit 0; fi
  echo "The push of attempt $attempt failed."
done
echo "Could not push next." >&2
exit 1
