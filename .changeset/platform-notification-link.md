---
"@fundusstack/service-platform": minor
---

A notification links to the page it is about. The platform fills the `link` of the manifest's template from the event's
`data`, each value percent-encoded as one segment, and returns it as the read-only attribute `link`
(`/notes/notebooks/one`) of `GET /auth/notifications`. A notification has no `link` when its template names none or
the event lacks one of its fields.
