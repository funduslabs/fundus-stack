---
"@fundusstack/service-platform": minor
---

`POST /organization/teams/{id}/move-members` moves direct members of a team to another, all or none. `GET /organization/teams` counts members, subteams, roles and permissions of each team and searches by name or member (`filter[nameOrMember]`), `GET /organization/roles` counts who holds each role, and the members of a team come with their roles and permissions for holders of `platform.view_access`. Moving a team below another one now needs everything the team inherits there: `403` `permission_not_held` otherwise.
