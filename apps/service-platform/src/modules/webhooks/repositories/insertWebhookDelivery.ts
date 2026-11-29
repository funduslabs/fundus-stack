import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { NewWebhookDelivery } from "../interfaces/NewWebhookDelivery.ts";
import type { WebhookDelivery } from "../interfaces/WebhookDelivery.ts";
import { webhooksDelivery } from "../tables/webhooksDelivery.ts";

/**
 * Schedules the delivery of an event to a subscription in the
 * transaction's tenant. Returns `undefined` when it is scheduled already,
 * so working off an event again schedules nothing twice.
 */
export async function insertWebhookDelivery(
  transaction: TenantTransaction,
  input: NewWebhookDelivery,
): Promise<WebhookDelivery | undefined> {
  const [delivery] = await transaction.database
    .insert(webhooksDelivery)
    .values({
      tenantId: transaction.tenantId,
      id: input.id,
      subscriptionId: input.subscriptionId,
      eventId: input.event.id,
      eventType: input.event.type,
      event: input.event,
    })
    .onConflictDoNothing()
    .returning();
  return delivery;
}
