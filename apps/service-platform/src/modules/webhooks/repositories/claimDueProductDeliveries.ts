import { randomUUID } from "node:crypto";
import { sql } from "drizzle-orm";
import { withWebhookWorkerTransaction } from "../../../shared/database/index.ts";
import { activeTenantCondition } from "../../tenancy/index.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { ClaimDeliveriesInput } from "../interfaces/ClaimDeliveriesInput.ts";
import type { ClaimedProductDelivery } from "../interfaces/ClaimedProductDelivery.ts";

/**
 * Claims due deliveries to products of every tenant for this replica's
 * worker, like `claimDueDeliveries`: due, not held by another replica
 * (`FOR UPDATE SKIP LOCKED`, then a lease of twice
 * `durations.webhookTimeout`), longest due first, only of tenants that are
 * `active`. Each claim gets a new
 * token, so a replica whose lease ran out cannot record over the claim of
 * another.
 */
export async function claimDueProductDeliveries(
  context: ApplicationContext,
  input: ClaimDeliveriesInput,
): Promise<ClaimedProductDelivery[]> {
  const leaseMs = context.config.durations.webhookTimeout * 2;
  const claimToken = randomUUID();
  return withWebhookWorkerTransaction(context, async (database) => {
    const rows = await database.execute<ClaimedProductDelivery>(sql`
      update platform.webhooks_product_delivery
      set locked_until = now() + ${leaseMs} * interval '1 millisecond', claim_token = ${claimToken}
      where (tenant_id, id) in (
        select tenant_id, id from platform.webhooks_product_delivery
        where next_attempt_at <= now() and (locked_until is null or locked_until < now())
          and ${activeTenantCondition("webhooks_product_delivery.tenant_id")}
        order by next_attempt_at
        limit ${input.limit}
        for update skip locked
      )
      returning tenant_id as "tenantId", id, claim_token as "claimToken"`);
    return [...rows];
  });
}
