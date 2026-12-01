import { sql } from "drizzle-orm";
import { withWebhookWorkerTransaction } from "../../../shared/database/index.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { ClaimDeliveriesInput } from "../interfaces/ClaimDeliveriesInput.ts";
import type { ClaimedDelivery } from "../interfaces/ClaimedDelivery.ts";

/**
 * Claims due deliveries of every tenant for this replica's worker: due
 * (`next_attempt_at`), not held by another replica (`FOR UPDATE SKIP
 * LOCKED`, then a lease of twice `durations.webhookTimeout`), longest due
 * first. A replica that dies leaves its deliveries to the others once the
 * lease ends.
 */
export async function claimDueDeliveries(
  context: ApplicationContext,
  input: ClaimDeliveriesInput,
): Promise<ClaimedDelivery[]> {
  const leaseMs = context.config.durations.webhookTimeout * 2;
  return withWebhookWorkerTransaction(context, async (database) => {
    const rows = await database.execute<ClaimedDelivery>(sql`
      update platform.webhooks_delivery
      set locked_until = now() + ${leaseMs} * interval '1 millisecond'
      where (tenant_id, id) in (
        select tenant_id, id from platform.webhooks_delivery
        where next_attempt_at <= now() and (locked_until is null or locked_until < now())
        order by next_attempt_at
        limit ${input.limit}
        for update skip locked
      )
      returning tenant_id as "tenantId", id`);
    return [...rows];
  });
}
