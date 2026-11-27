# 0003: Shared auth and UI

- Status: accepted (identity backend still open)
- Date: 2026-11-27

## Context

Every product needs login, SSO and roles. Corporates expect SSO with their
IdP (Microsoft Entra ID, Okta, ADFS), consistent roles, and one recognisable
login experience. Building this per product would be slow and inconsistent.

## Decision

- `@fundusstack/auth` defines the contracts (`Principal`, `Session`, `AuthMethod`,
  RBAC via `definePolicy`, `AuthProvider`). Products program only against these.
- `@fundusstack/ui` ships the single `LoginScreen`, configured by product name,
  logo, labels and the same `AuthMethod` list the backend uses.
- Visual design and branding (customer corporate design) come later; the component is intentionally unstyled until then.
  Superseded for the UI part by [ADR 0007](./0007-design-system.md): `@fundusstack/ui` is now the design system.

## Open

The concrete `AuthProvider` implementation (`@fundusstack/auth-server`) is not
chosen yet. Options: build on an existing TypeScript auth library (e.g.
Better Auth with its SSO/organisation plugins), integrate an external IdP
broker (Keycloak, Zitadel), or a thin OIDC/SAML layer of our own. Decide
with the first product that needs a running backend.
