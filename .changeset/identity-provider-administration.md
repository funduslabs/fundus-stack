---
"@fundusstack/app-platform": minor
---

Admins with `platform.manage_identity_providers` manage the organization's OIDC identity providers under
Organization › Identity providers: list, add, edit, enable, disable and delete them, and copy the redirect URI to
register at the provider. The client secret is write-only: it is typed when a provider is added, replaced only
when the "Replace secret" field is filled, and never shown again.
