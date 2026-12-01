# 0003: Shared auth and UI

- Status: accepted, amended by [ADR G-0011](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0011-reference-architecture.md) and [ADR 0014](./0014-passwordless-authmethod-and-loginscreen.md)
- Date: 2026-11-27

## Context

Every product needs login, SSO and roles. Corporates expect SSO with their
IdP (Microsoft Entra ID, Okta, ADFS), consistent roles, and one recognisable
login experience. Building this per product would be slow and inconsistent.

## Decision

- `@funduslabs/auth` defines the contracts (`Principal`, `Session`, `AuthMethod`,
  RBAC via `definePolicy`, `AuthProvider`). Products program only against these.
- `@funduslabs/ui` ships the single `LoginScreen`, configured by product name,
  logo, labels and the same `AuthMethod` list the backend uses.
- Visual design and branding (customer corporate design) come later; the component is intentionally unstyled until then.
  Superseded for the UI part by [ADR 0007](./0007-design-system.md): `@funduslabs/ui` is now the design system.

## Amended by ADR G-0011

- Login lives in `service-platform` only. It is an OIDC provider of its own
  (passwordless since G-0012: a one-time email code and authenticator-app
  MFA; tenant-owned users) and signs users in through OIDC.
  Products never sign users in; they accept only the short-lived JWT the
  platform attaches when it proxies a request.
- `AuthProvider` is the platform's extension point for further login
  methods (connectors registered as OIDC issuers). Products do not implement it.
- `definePolicy` (RBAC) is replaced by SpiceDB behind the platform's
  authorisation API (`@funduslabs/authz`).
- The identity engine (Better Auth or panva `node-oidc-provider`) is chosen by
  a spike and recorded in its own ADR: [0011](./0011-oauth-and-oidc-on-own-code.md)
  chose neither and builds OAuth 2.1 and OIDC on our own code. The options
  below are superseded.

## Amended by ADR 0014

- `AuthMethod` is `email-code` or an SSO connector (`oidc`, `saml`);
  `password` and `magic-link` are gone, and MFA is a server-decided step,
  not a method.
- `AuthProvider` loses `signInWithPassword`; `Session` gains `mfa` and
  `authenticatedAt`.
- The `LoginScreen` is a controlled step machine (email, email code, MFA,
  MFA enrolment, recovery codes) driven by the platform's `/auth/sign-ins`.

## Open (superseded)

The concrete `AuthProvider` implementation (`@funduslabs/auth-server`) is not
chosen yet. Options: build on an existing TypeScript auth library (e.g.
Better Auth with its SSO/organisation plugins), integrate an external IdP
broker (Keycloak, Zitadel), or a thin OIDC/SAML layer of our own. Decide
with the first product that needs a running backend.
