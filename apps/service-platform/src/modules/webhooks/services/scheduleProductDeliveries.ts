import { createUuidV7 } from "@fundusstack/core";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import { matchesEventType } from "../../../shared/matchesEventType.ts";
import type { EventConsumer } from "../../../shared/outbox/index.ts";
import { insertProductDelivery } from "../repositories/insertProductDelivery.ts";
import { productReceivesEvent } from "./productReceivesEvent.ts";

/**
 * Outbox consumer of every event: schedules one delivery per webhook
 * subscriber of a product (`platform.products[].webhooks`) whose event
 * types match, due at once, when the product may receive the event
 * (`productReceivesEvent`). The product delivery worker
 * (`startProductDeliveryWorker`) attempts them beside the outbox.
 */
export const scheduleProductDeliveries: EventConsumer = async (context, event) => {
  for (const product of context.config.products) {
    const webhooks = product.webhooks.filter((webhook) => matchesEventType(webhook.eventTypes, event.type));
    if (webhooks.length === 0) continue;
    if (!(await productReceivesEvent(context, { product: product.slug, event }))) continue;
    await withTenantTransaction(context, {
      tenantId: event.tenantId,
      work: async (transaction) => {
        for (const webhook of webhooks) {
          await insertProductDelivery(transaction, {
            id: createUuidV7(),
            product: product.slug,
            url: webhook.url,
            event,
          });
        }
      },
    });
  }
};
