---
"@fundusstack/api-client": patch
"@fundusstack/approvals": patch
"@fundusstack/authz": patch
"@fundusstack/config": patch
"@fundusstack/module-sdk": patch
"@fundusstack/mtls": patch
"@fundusstack/platform-sdk": patch
"@fundusstack/pseudonymization": patch
"@fundusstack/secrets": patch
"@fundusstack/secrets-azure-key-vault": patch
"@fundusstack/secrets-vault": patch
"@fundusstack/static-server": patch
"@fundusstack/ui": patch
"@fundusstack/storybook": patch
---

Module-level values follow 07 Code style § 7.12: arrays and objects of literals are `as const`, sets of names are `as const` arrays, and objects created once and shared (the platform's JSON:API client, the key material of key rings and TLS identities, the address lists of OAuth checks, the MSW worker of stories) come from memoized `use<Name>` functions. `module-sdk` reads `CI` in a `config/` function. The public API is unchanged; `jsonApiAccept` is read-only by type instead of frozen.
