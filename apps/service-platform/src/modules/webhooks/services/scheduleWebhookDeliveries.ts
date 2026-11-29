import { createId } from "@fundusstack/core";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import { enqueueTask, type EventConsumer } from "../../../shared/outbox/index.ts";
import { insertWebhookDelivery } from "../repositories/insertWebhookDelivery.ts";
import { listActiveWebhookSubscriptions } from "../repositories/listActiveWebhookSubscriptions.ts";
import { matchesEventType } from "./matchesEventType.ts";
import { webhookDeliveryTask } from "./webhookDeliveryTask.ts";

/**
 * Outbox consumer of every event: schedules one delivery per active
 * subscription of the event's tenant whose event types match, each sent by
 * its own outbox task (`webhooks.deliver`), so one slow or failing endpoint
 * does not hold back the others' retries.
 */
export const scheduleWebhookDeliveries: EventConsumer = async (context, event) => {
  await withTenantTransaction(context, {
    tenantId: event.tenantId,
    work: async (transaction) => {
      const subscriptions = await listActiveWebhookSubscriptions(transaction);
      for (const subscription of subscriptions) {
        if (!matchesEventType(subscription.eventTypes, event.type)) continue;
        const delivery = await insertWebhookDelivery(transaction, {
          id: createId("whd"),
          subscriptionId: subscription.id,
          event,
        });
        if (delivery !== undefined) {
          await enqueueTask(transaction, { task: webhookDeliveryTask, input: { deliveryId: delivery.id } });
        }
      }
    },
  });
};
