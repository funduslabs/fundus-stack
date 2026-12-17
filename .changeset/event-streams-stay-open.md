---
"@fundusstack/service-gateway": minor
---

A stream of server-sent events (`text/event-stream`) has its own idle limit, `durations.eventStreamIdleTimeout`
(default `75s`, three heartbeats of `service-platform`'s event stream), instead of `durations.forwardIdleTimeout`. It
stays open through the silence between two events and is still closed when its service hangs and sends no keep-alive
comment any more. Every other streamed answer is still closed after `durations.forwardIdleTimeout` of silence, and
`durations.forwardTimeout` still limits the wait for status and headers. Keep `eventStreamIdleTimeout` above the
heartbeat of every service behind the gateway.
