import { createUuidV7, ok } from "@fundusstack/platform-sdk/core";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import { matchesEventType } from "../../../services/matchesEventType.ts";
import type { IEventConsumer } from "../../../interfaces/IEventConsumer.ts";
import { insertWebhookDelivery } from "../repositories/insertWebhookDelivery.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Outbox consumer of every event: schedules one delivery per internal
 * subscriber (`platform.internalSubscribers`) whose event types match, due
 * at once. Internal subscribers get the events of every tenant by event type
 * alone: whether a product is enabled for the tenant does not matter. The
 * delivery worker (`startWebhookDeliveryWorker`) attempts them beside the
 * outbox.
 *
 * @param context - The context of the consumer, used for the transaction.
 * @param event - The event taken from the outbox.
 * @returns Always `ok`.
 */
export const scheduleInternalDeliveries: IEventConsumer = async (context, event) => {
  const subscribers = usePlatformConfig().internalSubscribers.filter((subscriber) =>
    matchesEventType(subscriber.eventTypes, event.type),
  );
  if (subscribers.length === 0) return ok(undefined);
  await withTenantTransaction(context, {
    tenantId: event.tenantId,
    work: async (transaction) => {
      for (const subscriber of subscribers) {
        await insertWebhookDelivery(transaction, { id: createUuidV7(), subscriber: subscriber.name, event });
      }
    },
  });
  return ok(undefined);
};
