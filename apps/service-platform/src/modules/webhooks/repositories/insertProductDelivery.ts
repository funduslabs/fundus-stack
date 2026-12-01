import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { NewProductDelivery } from "../interfaces/NewProductDelivery.ts";
import { webhooksProductDelivery } from "../tables/webhooksProductDelivery.ts";

/**
 * Schedules the delivery of an event to a product's subscriber in the
 * transaction's tenant, due at once. An event (source and id) scheduled for
 * the subscriber already is skipped, so working off an event again schedules nothing twice.
 */
export async function insertProductDelivery(
  transaction: TenantTransaction,
  input: NewProductDelivery,
): Promise<void> {
  await transaction.database
    .insert(webhooksProductDelivery)
    .values({
      tenantId: transaction.tenantId,
      id: input.id,
      product: input.product,
      url: input.url,
      eventSource: input.event.source,
      eventId: input.event.id,
      eventType: input.event.type,
      event: input.event,
    })
    .onConflictDoNothing();
}
