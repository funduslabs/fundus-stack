---
"@fundusstack/service-platform": minor
"@fundusstack/platform-sdk": patch
---

Deleting a user no longer suspends the service accounts it owns: they pass to the longest-standing active owner of the organization and keep working (`platform.service_account.updated` with `changed: ["owner"]`). Deactivating a user still follows `settings.serviceAccounts.onOwnerDeactivated`.
