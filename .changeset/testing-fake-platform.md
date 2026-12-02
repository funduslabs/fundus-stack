---
"@funduslabs/testing": minor
---

Add the fake platform for product features: `startFakePlatform` plays the platform as a product sees it (JWKS, product JWTs with the claims of ADR G-0012 §4, the client credentials grant, `/authz/*` on a real SpiceDB with the base schema and the product's fragment, `POST /events` recorded for `Then` steps, `GET /organization/licenses`, and the proxy for `/api/<slug>/…` with license and permission checks). `defineFakePlatformSteps` registers the generic steps (`"alice" calls GET "/me" on "notes"`, `the platform received the event …`, `SpiceDB has the relationship …`).
