import type { IEventEnvelope } from "@fundusstack/platform-sdk/core";

/**
 * The event as it leaves the installation, for a tenant subscription or the
 * realtime channel: without the `traceparent` of the span that published
 * it, which reveals the installation's internals (policy § 10.7 (2)).
 *
 * @param event - The envelope of the event.
 * @returns The envelope without `traceparent`.
 */
export function withoutTraceContext(event: IEventEnvelope): IEventEnvelope {
  const { traceparent: _traceparent, ...outside } = event;
  return outside;
}
