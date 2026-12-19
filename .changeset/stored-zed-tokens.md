---
"@fundusstack/service-platform": minor
---

Store the ZedToken of every relationship write with the platform's users, teams, service accounts and roles (migration 0041), and check one of them `at_least_as_fresh` that token, or the token of the tenant's last membership change, instead of with full consistency. Tenant-wide permissions, operators, delegations and lists stay fully consistent. The new counter `fundus_authz_checks_total{check,consistency}` shows the consistency of the checks.
