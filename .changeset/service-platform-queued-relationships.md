---
"@fundusstack/service-platform": patch
---

Relationship changes are no longer lost, and no longer delay the start, when SpiceDB refuses the schema for a while. Those a migration queued, such as `platform.manage_secrets` for the Admin role, failed until the schema was written: after 10 attempts they were given up, and admins who are not owners did not hold a permission their role showed. They now wait for the schema without using up attempts and are applied at once when it is written.

Every start also repairs the permissions of roles whose changes were given up before, as the roles hold them now. A permission that was taken from a role in the meantime does not come back.
