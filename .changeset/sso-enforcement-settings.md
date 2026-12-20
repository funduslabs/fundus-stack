---
"@fundusstack/app-platform": minor
---

Organization settings can enforce single sign-on and create accounts at the first single sign-on (just-in-time
provisioning). Before enforcing it, the page warns when no active user is an emergency (break-glass) account, and
the platform's refusals that would lock members out (`identity_provider_required`, `break_glass_user_required`)
show at the switch. Admins mark a user as an emergency account on the user's page, and the list of users shows a
badge for them.
