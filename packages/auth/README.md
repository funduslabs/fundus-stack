# @funduslabs/auth

Authentication and authorization contracts shared by every Fundus product, so
that single sign-on, roles and permissions work the same everywhere.

- `Principal`, `Session`: who is signed in, for which tenant
- `AuthMethod`: the login methods the platform offers. The same list drives the
  backend and the shared `LoginScreen` in `@funduslabs/ui`. The platform stores
  no passwords (ADR G-0012): [ADR 0014](../../docs/decisions/0014-passwordless-authmethod-and-loginscreen.md)
  replaces `password` and `magic-link` with `email-code` next to the SSO
  methods (`oidc`, `saml`) in the next major release, and MFA is a step the
  server decides, not a method.
- `SsoMethod`, `isSsoMethod()`, `ssoMethods()`, `hasPasswordLogin()`: the SSO
  methods of a list of `AuthMethod`s and whether it offers a password login
- `definePolicy()`, `Policy`, `PolicyDefinition`, `Permission`, `Grant`: RBAC with `resource:action` permissions and wildcards.
  **Deprecated:** authorisation is SpiceDB behind the platform's
  authorisation API (ADR G-0011, ADR 0003); do not use it in new code.
- `AuthProvider`, `requireSession()`: sessions for the platform's login. Products
  never sign users in; `AuthProvider` is transitional and moves to
  `@funduslabs/identity` with the connector contract (ADR G-0011, ADR 0014)

Login lives in the platform (`service-platform`), which implements OIDC on its
own code ([ADR 0011](../../docs/decisions/0011-oauth-and-oidc-on-own-code.md));
products never sign users in ([ADR 0003](../../docs/decisions/0003-shared-auth-and-ui.md)).
