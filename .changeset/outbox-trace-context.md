---
"@fundusstack/events-server": minor
---

Carry the trace context through the outbox (policy § 10.7). `OutboxTransaction.traceparent` makes every event
`emitEvent` creates carry the span of the state change. With `telemetry`, the dispatcher handles every message and
`startPollingWorker` runs every round and every `whenIdle` in a span of its own; an event's span continues the event's
trace and links to it. `EventDelivery.trace` is the span of the message: `platformEventTarget` sends it as
`traceparent`, with the event's own in the body. `runRound` and `whenIdle` get the trace context of their span. The
package depends on `@fundusstack/server` now.
