---
"@fundusstack/module-sdk": minor
---

Add `SecretField`, the field for a reference `secret://<folder>/<NAME>` to a secret of the platform: a chip with the source and status that links to the secret and, with `onChange`, a picker that searches and browses the secrets the user may use, offers the ones chosen last and creates a new secret where the user may write. The package now depends on `@fundusstack/ui`, `@fundusstack/platform-sdk` and `@fundusstack/secrets`.
