---
"@fundusstack/service-platform": minor
"@fundusstack/platform-sdk": minor
---

The owner of a demo is asked once whether they want a guided tour. `GET` and `PATCH /api/platform/v1/auth/me/tour-choice` read and
store the answer for the signed-in user, and `platform.tour_choice.updated` reports it without naming anybody.
