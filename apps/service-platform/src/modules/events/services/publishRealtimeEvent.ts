import { attempt, ok } from "@fundusstack/platform-sdk/core";
import type { IEventConsumer } from "../../../interfaces/IEventConsumer.ts";
import { isOperatorEvent } from "../../../services/isOperatorEvent.ts";
import { withoutTraceContext } from "../../../services/withoutTraceContext.ts";
import { useRealtimeHub } from "../../../clients/useRealtimeHub.ts";

/**
 * Outbox consumer of every event: publishes events with an `audience` to
 * every replica through Valkey, where open event streams
 * pick them up, without their `traceparent` (`withoutTraceContext`). Events about the work of operators (`isOperatorEvent`) reach
 * no stream, even when a product gave them an audience. The realtime channel may lose events, so a failure is
 * logged and does not hold back the outbox.
 *
 * @param context - The context of the consumer, used for logging.
 * @param event - The event taken from the outbox.
 * @returns Always `ok`, also when publishing failed.
 */
export const publishRealtimeEvent: IEventConsumer = async (context, event) => {
  if (event.audience === undefined || event.audience.length === 0 || isOperatorEvent(event)) {
    return ok(undefined);
  }
  const published = await attempt(() => useRealtimeHub().publish(withoutTraceContext(event)));
  if (!published.isOk) {
    context.logger.warn("realtime event not published", { eventId: event.id, error: published.error });
  }
  return ok(undefined);
};
