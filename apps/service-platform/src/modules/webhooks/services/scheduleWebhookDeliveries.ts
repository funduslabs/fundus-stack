import { createId } from "@fundusstack/core";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { EventConsumer } from "../../../shared/outbox/index.ts";
import { insertWebhookDelivery } from "../repositories/insertWebhookDelivery.ts";
import { listActiveWebhookSubscriptions } from "../repositories/listActiveWebhookSubscriptions.ts";
import { matchesEventType } from "../../../shared/matchesEventType.ts";

/**
 * Outbox consumer of every event: schedules one delivery per active
 * subscription of the event's tenant whose event types match, due at
 * once. The delivery worker (`startWebhookDeliveryWorker`) attempts them
 * beside the outbox, so a slow or failing endpoint holds back neither the
 * outbox nor other endpoints.
 */
export const scheduleWebhookDeliveries: EventConsumer = async (context, event) => {
  await withTenantTransaction(context, {
    tenantId: event.tenantId,
    work: async (transaction) => {
      const subscriptions = await listActiveWebhookSubscriptions(transaction);
      for (const subscription of subscriptions) {
        if (!matchesEventType(subscription.eventTypes, event.type)) continue;
        await insertWebhookDelivery(transaction, {
          id: createId("whd"),
          subscriptionId: subscription.id,
          event,
        });
      }
    },
  });
};
