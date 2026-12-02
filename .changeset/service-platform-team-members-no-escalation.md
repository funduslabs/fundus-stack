---
"@funduslabs/service-platform": patch
---

`addTeamMembers` enforces no escalation (ADR G-0012 §6.6): the caller must hold every permission the team confers on its members, its own roles and permissions and those of the teams above it given with `includeSubteams`, and be an owner when that includes the owner role (`403` `permission_not_held`).
