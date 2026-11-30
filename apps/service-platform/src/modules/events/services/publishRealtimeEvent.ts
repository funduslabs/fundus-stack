import type { EventConsumer } from "../../../shared/outbox/index.ts";

/**
 * Outbox consumer of every event: publishes events with an `audience` to
 * every replica through Valkey (ADR G-0011 §8.7), where open event streams
 * pick them up. The realtime channel may lose events, so a failure is
 * logged and does not hold back the outbox.
 */
export const publishRealtimeEvent: EventConsumer = async (context, event) => {
  if (event.audience === undefined || event.audience.length === 0) return;
  await context.realtime.publish(event).catch((error: unknown) => {
    context.logger.warn("realtime event not published", {
      eventId: event.id,
      reason: error instanceof Error ? error.message : String(error),
    });
  });
};
