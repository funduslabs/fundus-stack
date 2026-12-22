---
"@fundusstack/platform-sdk": minor
---

Services use the secrets bound to them. `createSecretClient` resolves `secret://` references and declared names in batches and caches them in process memory: 60 seconds, and up to 15 minutes while the platform or a source is out of service; `handleEvent` drops what an event makes invalid. `createSecretBinder` binds the secrets an object references for the user who saves it, and ends the bindings it no longer needs. The platform client has the resource `secretBindings`.
