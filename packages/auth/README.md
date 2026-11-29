# @fundusstack/auth

Authentication and authorization contracts shared by every Fundus product, so
that single sign-on, roles and permissions work the same everywhere.

- `Principal`, `Session`: who is signed in, for which tenant
- `AuthMethod`: the login methods a product offers (password, magic link, OIDC, SAML).
  The same list drives the backend and the shared `LoginScreen` in `@fundusstack/ui`.
- `definePolicy()`: RBAC with `resource:action` permissions and wildcards.
  **Deprecated:** authorisation is SpiceDB behind the platform's
  authorisation API (ADR G-0011, ADR 0003); do not use it in new code.
- `AuthProvider`, `requireSession()`: the interface products program against

The concrete identity backend (session store, OIDC/SAML client) is still an
open decision, see [ADR 0003](../../docs/decisions/0003-shared-auth-and-ui.md).
