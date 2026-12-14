---
"@funduslabs/ui": minor
"@funduslabs/app-platform": patch
---

**Breaking:** the sign-in methods of the `LoginScreen` are types of this
package, and `@funduslabs/auth` is no longer published. Its published version
1.0.1 stays available.

- `IAuthMethod`, `IEmailCodeMethod` and `ISsoMethod` replace `AuthMethod`,
  `EmailCodeMethod` and `SsoMethod` of `@funduslabs/auth`; import them from
  `@funduslabs/ui`.
- Single sign-on is OIDC only: the `saml` method is gone.
- `breakGlassOnly` of the `email-code` method is `isBreakGlassOnly`.
- `isSsoMethod`, `ssoMethods` and `emailCodeMethod` are not exported any more.
- The role-based `definePolicy`, the transitional `AuthProvider` and
  `requireSession`, and `Principal` and `Session` are deleted without a
  replacement here: authorisation is a SpiceDB check behind the platform's
  authorisation API, and sessions belong to `service-platform`.
