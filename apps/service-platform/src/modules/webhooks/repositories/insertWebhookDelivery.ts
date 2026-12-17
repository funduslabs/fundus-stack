import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { NewWebhookDelivery } from "../interfaces/NewWebhookDelivery.ts";
import type { WebhookDelivery } from "../interfaces/WebhookDelivery.ts";
import { webhooksDelivery } from "../tables/webhooksDelivery.ts";

/**
 * Schedules the delivery of an event to a subscription or an internal
 * subscriber in the transaction's tenant, due at once. Returns `undefined` when the event
 * was scheduled for it already (not for redeliveries), so working off an
 * event again schedules nothing twice.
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
      subscriptionId: input.subscriptionId ?? null,
      subscriber: input.subscriber ?? null,
      eventId: input.event.id,
      eventType: input.event.type,
      event: input.event,
      redeliveryOf: input.redeliveryOf ?? null,
    })
    .onConflictDoNothing()
    .returning();
  return delivery;
}
