---
"@funduslabs/testing": minor
---

The fake platform takes a manifest of version 1 (`@funduslabs/manifest`, ADR G-0016): `apiRoutes` with the longest prefix on segment boundaries, event types checked against the manifest only (the prefix may differ from the namespace), and `400` for request paths that are not in normalized form.
