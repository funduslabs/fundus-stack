import { createUuidV7, ok } from "@fundusstack/platform-sdk/core";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IEventConsumer } from "../../../interfaces/IEventConsumer.ts";
import { insertWebhookDelivery } from "../repositories/insertWebhookDelivery.ts";
import { isOperatorEvent } from "../../../services/isOperatorEvent.ts";
import { PLATFORM_SLUG } from "../../../constants/PLATFORM_SLUG.ts";
import { serviceOfEventType } from "../../../services/serviceOfEventType.ts";
import { listActiveWebhookSubscriptions } from "../repositories/listActiveWebhookSubscriptions.ts";
import { isCustomerServiceSlug } from "../../../services/isCustomerServiceSlug.ts";
import { matchesEventType } from "../../../services/matchesEventType.ts";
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
 *
 * @param context - The context of the consumer, used for the transaction.
 * @param event - The event taken from the outbox.
 * @returns Always `ok`.
 */
export const scheduleWebhookDeliveries: IEventConsumer = async (context, event) => {
  if (isOperatorEvent(event)) return ok(undefined);
  const producer = serviceOfEventType(event.type);
  if (
    producer !== PLATFORM_SLUG &&
    !isCustomerServiceSlug(producer) &&
    !(await isProductEnabled(context, { tenantId: event.tenantId, product: producer }))
  ) {
    return ok(undefined);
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
  return ok(undefined);
};
