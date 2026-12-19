---
"@fundusstack/secrets": patch
---

Types of validated data come from their schema (07 Code style § 7.7 (2)): `ITokenResponse`, `IFileKeyManagementConfig`, `ITransitKeyManagementConfig` and `IKeyRingConfig` are `z.infer` of their schemas. The types keep their shape.
