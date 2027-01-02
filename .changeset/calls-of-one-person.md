---
"@fundusstack/server-sdk": patch
---

`assign` of `/pseudonymization` takes the subject lock shared for a person who has a pseudonym already, so the calls of one person no longer wait for each other. An erasure still waits for running assignments and keeps later ones out. Do not `assign` and then `forget` or `reidentify` the same person in one transaction.
