---
"@fundusstack/testing": minor
---

The fake platform serves the service accounts of the platform API (create, read, delete, give permissions, create and revoke client secrets), lets such an account sign in with its secret, and serves the organisation's certificate authority. `serviceAccountsOf` and `certificateAuthorityOf` read them in steps.
