import { createUuidV7 } from "@fundusstack/core";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { EventConsumer } from "../../../shared/outbox/interfaces/EventConsumer.ts";
import { insertWebhookDelivery } from "../repositories/insertWebhookDelivery.ts";
import { isOperatorEvent } from "../../../shared/outbox/isOperatorEvent.ts";
import { platformSlug } from "../../../shared/outbox/platformSlug.ts";
import { serviceOfEventType } from "../../../shared/outbox/serviceOfEventType.ts";
import { listActiveWebhookSubscriptions } from "../repositories/listActiveWebhookSubscriptions.ts";
import { isCustomerServiceSlug } from "../../../shared/isCustomerServiceSlug.ts";
import { matchesEventType } from "../../../shared/matchesEventType.ts";
import { isProductEnabled } from "../../../services/isProductEnabled.ts";

/**
 * Outbox consumer of every event: schedules one delivery per active
 * subscription of the event's tenant whose event types match, due at
 * once. Events about the work of operators (`isOperatorEvent`) go to no
 * subscription of a tenant, whatever its event types. Events of a product (by the slug their type starts with, also of
 * a product no longer configured) that is not enabled for the tenant
 * (`isProductEnabled`) are delivered to no subscription; those of the
 * platform and of the tenant's customer services are not of a product. The delivery worker (`startWebhookDeliveryWorker`) attempts them
 * beside the outbox, so a slow or failing endpoint holds back neither the
 * outbox nor other endpoints.
 */
export const scheduleWebhookDeliveries: EventConsumer = async (context, event) => {
  if (isOperatorEvent(event)) return;
  const producer = serviceOfEventType(event.type);
  if (
    producer !== platformSlug &&
    !isCustomerServiceSlug(producer) &&
    !(await isProductEnabled(context, { tenantId: event.tenantId, product: producer }))
  ) {
    return;
  }
  await withTenantTransaction(context, {
    tenantId: event.tenantId,
    work: async (transaction) => {
      const subscriptions = await listActiveWebhookSubscriptions(transaction);
      for (const subscription of subscriptions) {
        if (!matchesEventType(subscription.eventTypes, event.type)) continue;
        await insertWebhookDelivery(transaction, {
          id: createUuidV7(),
          subscriptionId: subscription.id,
          event,
        });
      }
    },
  });
};
