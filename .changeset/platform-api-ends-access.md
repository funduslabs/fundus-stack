---
"@fundusstack/service-platform": minor
"@fundusstack/platform-sdk": patch
---

A `DELETE` that ends access accepts `If-Match` without requiring it (policy 08 § 8.10 (4), § 8.5 (7), `FUN-252` part
B): sign-out, revoking a session, delegation, service account credential or authorized application, and removing an
authenticator app. When sent, `If-Match` is compared with the `ETag` of the resource and a mismatch is `412`; the
operations declare `x-fundus-ends-access: true`. New single-resource reads with `ETag`: `getDelegation`,
`getUserMfaFactor`, `getServiceAccountCredential` and `getUserSession`. The OpenAPI export fails on a single-resource
`PATCH` or `DELETE` without a required `If-Match` and `412` that does not declare `x-fundus-ends-access`.

- `platform-sdk`: the generated types follow the API.
