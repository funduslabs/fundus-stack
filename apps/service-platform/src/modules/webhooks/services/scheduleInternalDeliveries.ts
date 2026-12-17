import { createUuidV7 } from "@fundusstack/core";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import { matchesEventType } from "../../../shared/matchesEventType.ts";
import type { EventConsumer } from "../../../shared/outbox/interfaces/EventConsumer.ts";
import { insertWebhookDelivery } from "../repositories/insertWebhookDelivery.ts";

/**
 * Outbox consumer of every event: schedules one delivery per internal
 * subscriber (`platform.internalSubscribers`) whose event types match, due
 * at once. Internal subscribers get the events of every tenant by event type
 * alone: whether a product is enabled for the tenant does not matter. The
 * delivery worker (`startWebhookDeliveryWorker`) attempts them beside the
 * outbox.
 */
export const scheduleInternalDeliveries: EventConsumer = async (context, event) => {
  const subscribers = context.config.internalSubscribers.filter((subscriber) =>
    matchesEventType(subscriber.eventTypes, event.type),
  );
  if (subscribers.length === 0) return;
  await withTenantTransaction(context, {
    tenantId: event.tenantId,
    work: async (transaction) => {
      for (const subscriber of subscribers) {
        await insertWebhookDelivery(transaction, { id: createUuidV7(), subscriber: subscriber.name, event });
      }
    },
  });
};
