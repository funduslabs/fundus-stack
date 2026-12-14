---
"@funduslabs/platform-sdk": patch
---

`DELETE /organization/users/{id}` erases every trace of the user's address: the invitations are pseudonymised, authenticator apps, recovery codes and sign-ins are deleted, and sessions and token names lose their personal data. The platform also deletes sessions and sign-ins 30 days after they expired (`platform.durations.sessionRetention`).
