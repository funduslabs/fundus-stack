---
"@fundusstack/core": minor
---

`EventEnvelope` has an optional `traceparent`: the W3C `traceparent` of the span that published the event (policy
§ 10.7 (3)), only between the services of the installation. `eventEnvelopeSchema` accepts it. Breaking for receivers: an
internal subscriber that parses deliveries with `eventEnvelopeSchema` needs this version, since deliveries to internal
subscribers now carry the member.
