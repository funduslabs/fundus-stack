#!/usr/bin/env bash
# Keeps one open issue per problem of the release workflows:
#   scripts/reportIssue.sh open <title> <file>   opens it, or updates the open one
#   scripts/reportIssue.sh close <title>         closes it, when there is one
# The file holds the text. An open issue whose text changes gets a comment
# too, so its assignees hear of it. The assignees are the owners in
# .github/CODEOWNERS. Needs GH_TOKEN with write access to issues.
set -euo pipefail

usage="usage: reportIssue.sh open <title> <file> | close <title>"
action=${1:?$usage}
title=${2:?$usage}
run="$GITHUB_SERVER_URL/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID"
export GH_REPO=$GITHUB_REPOSITORY

# Only our own issues: anyone can open one with the same title.
number=$(gh issue list --app github-actions --state open --limit 100 --json number,title |
  jq -r --arg title "$title" '[.[] | select(.title == $title) | .number] | first // empty')

if [ "$action" = close ]; then
  if [ -n "$number" ]; then gh issue close "$number" --comment "Solved: $run"; fi
  exit 0
fi

text=$(cat "${3:?$usage}")
body=$(mktemp)
trap 'rm -f "$body"' EXIT
printf '%s\n\nLast run: %s\n' "$text" "$run" > "$body"

if [ -z "$number" ]; then
  owners=$(grep -v '^#' .github/CODEOWNERS | grep -oE '@[A-Za-z0-9-]+' | tr -d '@' | sort -u | paste -sd, -)
  gh issue create --title "$title" --body-file "$body" --assignee "$owners"
  exit 0
fi
before=$(gh issue view "$number" --json body --jq .body | tr -d '\r' | sed '/^Last run: /,$d')
gh issue edit "$number" --body-file "$body"
if [ "$before" != "$(sed '/^Last run: /,$d' "$body")" ]; then
  gh issue comment "$number" --body "It happened again: $run"
fi
