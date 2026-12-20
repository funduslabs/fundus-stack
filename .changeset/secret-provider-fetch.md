---
"@fundusstack/secrets": minor
---

`createSecretProviderClient` takes a `fetch` (`ISecretProviderFetch`) to send its request with instead of the
global one. In an installation with mutual TLS between its services, pass `createMtlsFetch(identity).fetch` of
`@fundusstack/mtls`, so the provider sees the service's client certificate instead of refusing the request with
`403`.
