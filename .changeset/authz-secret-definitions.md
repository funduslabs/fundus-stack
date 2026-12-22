---
"@fundusstack/authz": minor
---

The base schema of `composeSchema` has the definitions of the platform's secret store, `secrets/folder` and `secrets/secret`, with `view`, `reveal`, `write`, `manage` and `use`, inherited from folder to folder.

Breaking: the catalogue passed to `composeSchema` must contain `platform.manage_secrets`, and no product may have the namespace `secrets`.
