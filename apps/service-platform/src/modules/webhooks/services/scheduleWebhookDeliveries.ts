import { createId } from "@funduslabs/core";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { EventConsumer } from "../../../shared/outbox/index.ts";
import { insertWebhookDelivery } from "../repositories/insertWebhookDelivery.ts";
import { listActiveWebhookSubscriptions } from "../repositories/listActiveWebhookSubscriptions.ts";
import { matchesEventType } from "../../../shared/matchesEventType.ts";
import { productSlugOfEventSource } from "../../../shared/products/index.ts";
import { hasLicensedAccess } from "../../registry/index.ts";

/**
 * Outbox consumer of every event: schedules one delivery per active
 * subscription of the event's tenant whose event types match, due at
 * once. Events of a product (by their `source`, also of a product no
 * longer configured) whose license gives the tenant no access
 * (`hasLicensedAccess`) are delivered to no subscription. The delivery worker (`startWebhookDeliveryWorker`) attempts them
 * beside the outbox, so a slow or failing endpoint holds back neither the
 * outbox nor other endpoints.
 */
export const scheduleWebhookDeliveries: EventConsumer = async (context, event) => {
  const product = productSlugOfEventSource(event.source);
  if (product !== undefined && !(await hasLicensedAccess(context, { tenantId: event.tenantId, product }))) {
    return;
  }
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
