import type { EventConsumer } from "../../../shared/outbox/interfaces/EventConsumer.ts";
import { isOperatorEvent } from "../../../shared/outbox/isOperatorEvent.ts";
import { withoutTraceContext } from "../../../shared/outbox/withoutTraceContext.ts";

/**
 * Outbox consumer of every event: publishes events with an `audience` to
 * every replica through Valkey (ADR G-0011 §8.7), where open event streams
 * pick them up, without their `traceparent` (`withoutTraceContext`). Events about the work of operators (`isOperatorEvent`) reach
 * no stream, even when a product gave them an audience. The realtime channel may lose events, so a failure is
 * logged and does not hold back the outbox.
 */
export const publishRealtimeEvent: EventConsumer = async (context, event) => {
  if (event.audience === undefined || event.audience.length === 0 || isOperatorEvent(event)) return;
  await context.realtime.publish(withoutTraceContext(event)).catch((error: unknown) => {
    context.logger.warn("realtime event not published", { eventId: event.id, error });
  });
};
