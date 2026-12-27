#!/usr/bin/env bash
# Moves next to a merge of main whose conflicts an owner resolved on a branch:
# scripts/pushMergeBack.sh <branch>
# The branch must hold next, main and nothing else but the merge, and CI must
# have passed on it. TOKEN pushes, GH_TOKEN reads the checks.
set -euo pipefail

branch=${1:?usage: pushMergeBack.sh <branch>}

fail() {
  echo "::error::$1"
  exit 1
}

git fetch --quiet origin main next "refs/heads/$branch:refs/remotes/origin/merge-back"
head=$(git rev-parse origin/merge-back)
for base in main next; do
  git merge-base --is-ancestor "origin/$base" "$head" || fail "The branch does not contain the newest commit of $base."
done
extra=$(git rev-list --no-merges "$head" ^origin/main ^origin/next)
[ -z "$extra" ] || fail "The branch has commits besides the merge: $extra"

# The newest run of the check counts.
result=$(gh api "repos/$GITHUB_REPOSITORY/commits/$head/check-runs?check_name=passed&filter=latest" \
  --jq '[.check_runs[] | select(.app.slug == "github-actions")] | sort_by(.started_at) | last | .conclusion')
[ "$result" = success ] || fail "CI has not passed on $head (check \"passed\": ${result:-none})."

git push "https://x-access-token:$TOKEN@github.com/$GITHUB_REPOSITORY.git" "$head:refs/heads/next"
