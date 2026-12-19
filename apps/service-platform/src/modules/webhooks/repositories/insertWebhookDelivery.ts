import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { INewWebhookDelivery } from "../interfaces/INewWebhookDelivery.ts";
import type { IWebhookDelivery } from "../interfaces/IWebhookDelivery.ts";
import { webhooksDelivery } from "../tables/webhooksDelivery.ts";

/**
 * Schedules the delivery of an event to a subscription or an internal
 * subscriber in the transaction's tenant, due at once. Returns `undefined` when the event
 * was scheduled for it already (not for redeliveries), so working off an
 * event again schedules nothing twice.
 *
 * @param transaction - The transaction of the event's tenant.
 * @param input - The id, the event and its subscription or internal subscriber.
 * @returns The scheduled delivery, or `undefined` when it was scheduled before.
 */
export async function insertWebhookDelivery(
  transaction: ITenantTransaction,
  input: INewWebhookDelivery,
): Promise<IWebhookDelivery | undefined> {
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
