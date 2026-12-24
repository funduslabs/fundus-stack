---
"@fundusstack/service-gateway": minor
---

At the address of a service (`platform.serviceAddresses`) the gateway forwards only the operations that are `public` in the
service's OpenAPI document and whose own `servers`, or those of their path, name `https://{serviceAddress}`, and `OPTIONS` on
their paths, without any credential; everything else is `404`. New settings: `durations.serviceDocumentRefresh` (`1m`) and
`durations.serviceDocumentMaxAge` (`15m`), after which a document that cannot be read no longer counts. The lookup of an
address no longer carries the headers of the client.
