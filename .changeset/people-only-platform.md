---
"@fundusstack/service-platform": minor
---

Permissions a product's manifest marks `isPeopleOnly` are for people only (FUN-272): a role grants them only to the users among its assignees, giving one directly to a service account or team is `422` `people_only_permission`, and a service account that is an owner or a team member does not hold them either. The catalogue shows `isPeopleOnly`. When a permission becomes people-only, the platform deletes the grants to service accounts and teams before it writes the schema, and the stored direct assignments at the next start (`platform.permission.unassigned`).
