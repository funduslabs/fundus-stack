---
"@fundusstack/service-platform": minor
---

The hand-over of a demo fails clearly and can be repeated: `PATCH /demo-tenants/{id}` answers `503` `relationships_not_applied` while SpiceDB does not have the new access rights, and a repeated `handed_over` with the same owner applies what is left.
A request that does not arrive within `platform.durations.requestBody` is answered `408` `request_timeout`, simultaneous changes of the organization in a demo that is being filled no longer end in `500`, and the service warns at the start when `durations.requestBody` is 30 seconds or more while a service manages demos.
