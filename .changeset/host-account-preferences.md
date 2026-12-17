---
"@fundusstack/app-platform": minor
---

The language and theme follow the account: the profile page saves a new choice with `PATCH /auth/me`, and at sign-in
the console starts with what the account holds, in every browser. What a browser kept is only the fallback for a value
the account does not have; a choice that cannot be saved still applies in this browser and a toast says so.
