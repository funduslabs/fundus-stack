#!/usr/bin/env bash
# Starts a release, or starts it again after a fix: pnpm release:start
# Builds the branch release/<version> from the newest next with one new commit,
# which raises the version, and opens its pull request to main or updates the
# open one. CI runs every test there, and the merge publishes (release.yml).
# Only an owner of the organisation may push these branches. Needs `gh`,
# signed in, and a checkout without changes.
set -euo pipefail

fail() {
  echo "$1" >&2
  exit 1
}

cd "$(git rev-parse --show-toplevel)"
[ -z "$(git status --porcelain)" ] || fail "The checkout has changes: commit or remove them first."
gh auth status > /dev/null || fail "Sign in with \`gh auth login\` first."

git fetch --quiet origin main next
git merge-base --is-ancestor origin/main origin/next ||
  fail "main has commits that next does not have: bring main back into next first."
changesets=$(git ls-tree --name-only origin/next .changeset/ | sed -n '/README\.md$/d; /\.md$/p')
[ -n "$changesets" ] || fail "No changeset is waiting, so there is nothing to release."

git switch --quiet --detach origin/next
pnpm install --frozen-lockfile
pnpm changeset:version
version=$(jq -r .version apps/service-platform/package.json)
branch="release/$version"

# No Git hooks: the pull request runs every check.
export HUSKY=0
git switch --quiet --force-create "$branch"
git add --all
git commit --quiet --message "chore(release): version $version"
# An earlier attempt at the same version is replaced.
git push --force origin "HEAD:refs/heads/$branch"

body=$(mktemp)
trap 'rm -f "$body"' EXIT
{
  echo "Merging this pull request releases $version to production. CI runs every test on it first."
  echo
  echo "When a test fails, merge the fix into \`next\` and run \`pnpm release:start\` again."
  echo
  # GitHub takes at most 65,536 characters.
  node scripts/releaseNotes.ts | jq --raw-input --slurp --raw-output '.[:60000]'
} > "$body"

number=$(gh pr list --base main --head "$branch" --state open --json number --jq '.[0].number // empty')
if [ -n "$number" ]; then
  gh pr edit "$number" --body-file "$body"
else
  gh pr create --base main --head "$branch" --title "chore(release): version $version" --body-file "$body"
fi
