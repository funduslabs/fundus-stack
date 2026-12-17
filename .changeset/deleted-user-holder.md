---
"@fundusstack/service-platform": patch
---

A deleted user counts as missing for roles, permissions and team members: giving or taking away roles and
permissions, or listing them, answers `404`, and adding the user to a team is `422`, as for an unknown user.
