import type { EventEnvelope } from "@fundusstack/core";

/**
 * The event as it leaves the installation, for a tenant subscription or the
 * realtime channel: without the `traceparent` of the span that published
 * it, which reveals the installation's internals (policy § 10.7 (2)).
 */
export function withoutTraceContext(event: EventEnvelope): EventEnvelope {
  const { traceparent: _traceparent, ...outside } = event;
  return outside;
}
