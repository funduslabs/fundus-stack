import { randomUUID } from "node:crypto";
import { sql } from "drizzle-orm";
import { withWebhookWorkerTransaction } from "../../../shared/database/index.ts";
import { activeTenantCondition } from "../../tenancy/index.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { ClaimDeliveriesInput } from "../interfaces/ClaimDeliveriesInput.ts";
import type { ClaimedDelivery } from "../interfaces/ClaimedDelivery.ts";

/**
 * Claims due deliveries of every tenant, to tenant subscriptions and to
 * internal subscribers alike, for this replica's worker: due
 * (`next_attempt_at`), not held by another replica (`FOR UPDATE SKIP
 * LOCKED`, then a lease of twice `durations.webhookTimeout`), longest due
 * first. Only tenants that are `active` have deliveries claimed: those of a
 * tenant that is suspended wait until an operator reactivates it. The one
 * exception is `platform.tenant.purge_due`: its tenant is being deleted, and
 * the services have to learn of it to confirm the deletion. A replica
 * that dies leaves its deliveries to the others once the lease ends. Each
 * claim gets a new token, so a replica whose lease ran out cannot record
 * over the claim of another.
 */
export async function claimDueDeliveries(
  context: ApplicationContext,
  input: ClaimDeliveriesInput,
): Promise<ClaimedDelivery[]> {
  const leaseMs = context.config.durations.webhookTimeout * 2;
  const claimToken = randomUUID();
  return withWebhookWorkerTransaction(context, async (database) => {
    const rows = await database.execute<ClaimedDelivery & Record<string, unknown>>(sql`
      update platform.webhooks_delivery
      set locked_until = now() + ${leaseMs} * interval '1 millisecond', claim_token = ${claimToken}
      where (tenant_id, id) in (
        select tenant_id, id from platform.webhooks_delivery
        where next_attempt_at <= now() and (locked_until is null or locked_until < now())
          and (event_type = 'platform.tenant.purge_due'
            or ${activeTenantCondition("webhooks_delivery.tenant_id")})
        order by next_attempt_at
        limit ${input.limit}
        for update skip locked
      )
      returning tenant_id as "tenantId", id, claim_token as "claimToken"`);
    return [...rows];
  });
}
