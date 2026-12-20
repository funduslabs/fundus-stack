---
"@fundusstack/service-platform": patch
---

The built-in `admin` role of every organization created before `platform.manage_identity_providers` existed gets it (migration `0044_sso_proofs_amr_admin_permission`): in the database and, queued in the outbox, in SpiceDB. Admin roles that hold it already are left alone.
