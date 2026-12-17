---
"@fundusstack/server": minor
---

Add `runInSpan(telemetry, input, work)`: runs work outside a request in a span of its own (policy § 10.7 (4)), such as a
round of a background job, the handling of an event or a delivery. With `traceparent` the span continues that trace and
links to it; a service that receives an event calls it with the event's `traceparent`. The work gets the span's
`TraceContext` for its logs and the `traceparent` of its calls; a rejection or a failed `IResult` marks the span failed.
