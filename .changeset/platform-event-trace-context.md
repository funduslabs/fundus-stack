---
"@fundusstack/service-platform": minor
---

One trace follows a request over the outbox to the services of the installation (policy § 10.7, `FUN-138`). Every event
carries the `traceparent` of the span that published it: the request's for the platform's own events, and for a
service's event the new optional attribute `traceparent` of `POST /events`, else the span of that request. The outbox
handles every message, the delivery worker makes every attempt and every background job runs every round in a span of
its own; the span of an event continues its trace and links to it, and events emitted there carry that span. A delivery
to an internal subscriber carries the event's `traceparent` in the body and the span of the attempt as `traceparent`
header. Deliveries to tenant subscriptions and the realtime channel carry neither `traceparent` nor `tracestate`.
