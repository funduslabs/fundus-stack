---
"@fundusstack/app-platform": minor
---

The sign-in offers the organization's identity providers from `GET /auth/sign-in-methods`: a button per provider
starts a single sign-on and returns to the requested page, and a failed one (`error=sso_failed`) is reported without
a reason. With single sign-on enforced, the providers lead and the email code is only offered for emergency
(break-glass) accounts.
