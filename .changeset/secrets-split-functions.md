---
"@fundusstack/secrets": patch
---

Split the long and complex functions of the OAuth client, the secret provider client, transit key management and the secret helpers, and replace the type assertions with zod schemas, type guards and `Reflect.get`. No change to behaviour or the public API.
