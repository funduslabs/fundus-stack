---
"@fundusstack/service-platform": patch
---

Security: a service that acts for another service or for a service account (a JWT from token exchange, with `act`) is no longer taken for that account. Until now it could resolve the secrets bound to the account and end their bindings, deliver events in its name and, for a service of the installation, manage its gateway routes and confirm deletions; each is now `403`. A service that acts for a service account with the right `use` can bind a secret to itself, which was refused.
