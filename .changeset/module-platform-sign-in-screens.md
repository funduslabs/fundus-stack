---
"@funduslabs/module-platform": minor
"@funduslabs/service-platform": patch
---

`module-platform` gets the screens the platform sends browsers to (ADR G-0012 §3.3, §7.5; ADR 0014): `/sign-in` on the `LoginScreen` steps (email code, authenticator code or first enrolment with recovery codes, back to a same-origin `returnTo`; with a session it continues at once unless `prompt=login`), the OAuth consent screen `/consent`, accepting an invitation at `/invitations/accept`, and "My applications" (`/account/applications`) to list and revoke authorised applications. Any console address without a session shows the sign-in and returns to it. English and German.

`service-platform` tests them end to end in Chromium (Playwright): an MCP client's authorization code flow with PKCE through sign-in (code from Mailpit) and consent to the code exchange, a second run that skips the sign-in, denial, MFA, invitation with enrolment, and revocation.

`service-platform` closes the server prerequisites of ADR 0014 §6.2–6.4 for these screens: `verify-email-code` runs the hash check for every address, so its timing does not reveal whether an address can sign in; enrolling again during a sign-in (after a reload) replaces the pending authenticator app (`mfa_factor.deleted`), so the user can add another app later; the host page sets a `fundus_browser` cookie before the first sign-in request, and the idempotency scope of public operations includes it, so a retried answer goes back only to the browser that sent it; `verify-email-code`, `enroll-mfa` and `verify-mfa` keep no response for an `Idempotency-Key` (a retry is `409`), and sign-in answers carry `Cache-Control: no-store`. `authorize` sends a session older than `max_age` to the sign-in with `prompt=login` and repeats the request without `max_age` afterwards (the ID token's `auth_time` tells the client when the user signed in), so `max_age=0` does not loop; `prompt=consent` is kept.
