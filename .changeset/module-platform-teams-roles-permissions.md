---
"@funduslabs/module-platform": minor
---

Organisation screens for teams, roles and permissions (`/organization/teams`, `/roles`, `/permissions`): teams as a tree with subteams, members and the roles and permissions given to them (with or without subteams), built-in and custom roles with their permission set and assignees, and the permission catalogue of the platform and the products with who holds each. Refusals of the API (no escalation, missing license, a change made meanwhile) are shown in English and German. Access events now check access at once and load the page again only when the user's own access changed.
