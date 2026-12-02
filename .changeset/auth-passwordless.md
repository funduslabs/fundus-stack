---
"@funduslabs/auth": major
---

Passwordless sign-in (ADR 0014). `AuthMethod` is now `email-code` (with an optional `breakGlassOnly` hint), `oidc` or `saml`; `password` and `magic-link` are removed, and `hasPasswordLogin` is replaced by `emailCodeMethod()` (new type `EmailCodeMethod`). `AuthProvider` loses `signInWithPassword` and is transitional until `@funduslabs/identity`. `Session` is for tenant users only (`principal.kind: "user"`) and gains the required fields `mfa` and `authenticatedAt`. Breaking for code that uses `password`, `magic-link`, `hasPasswordLogin` or `signInWithPassword`, or constructs a `Session`.
