import { randomUUID } from "node:crypto";
import { sql } from "drizzle-orm";
import { withWebhookWorkerTransaction } from "../../../repositories/withWebhookWorkerTransaction.ts";
import { activeTenantCondition } from "../../../repositories/activeTenantCondition.ts";
import type { IClaimDueDeliveriesArgs } from "../interfaces/IClaimDueDeliveriesArgs.ts";
import type { IClaimedDelivery } from "../interfaces/IClaimedDelivery.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Claims due deliveries of every tenant, to tenant subscriptions and to
 * internal subscribers alike, for this replica's worker: due
 * (`next_attempt_at`), not held by another replica (`FOR UPDATE SKIP
 * LOCKED`, then a lease of twice `durations.webhookTimeout`), longest due
 * first. Deliveries to internal subscribers are claimed whatever the state
 * of their tenant: the services of the installation have to learn of a
 * suspension, a deletion (`platform.tenant.purge_due`, which they confirm)
 * and the operators' own events, which belong to no tenant. Deliveries to
 * tenant subscriptions are claimed only while their tenant is `active`:
 * those of a tenant that is suspended wait until an operator reactivates
 * it. A replica
 * that dies leaves its deliveries to the others once the lease ends. Each
 * claim gets a new token, so a replica whose lease ran out cannot record
 * over the claim of another.
 *
 * @param input - The most deliveries to claim in this round.
 * @returns The claimed deliveries with their claim token.
 */
export async function claimDueDeliveries(input: IClaimDueDeliveriesArgs): Promise<IClaimedDelivery[]> {
  const leaseMs = usePlatformConfig().durations.webhookTimeout * 2;
  const claimToken = randomUUID();
  return withWebhookWorkerTransaction(async (database) => {
    const rows = await database.execute<IClaimedDelivery & Record<string, unknown>>(sql`
      update platform.webhooks_delivery
      set locked_until = now() + ${leaseMs} * interval '1 millisecond', claim_token = ${claimToken}
      where (tenant_id, id) in (
        select tenant_id, id from platform.webhooks_delivery
        where next_attempt_at <= now() and (locked_until is null or locked_until < now())
          and (subscriber is not null or ${activeTenantCondition("webhooks_delivery.tenant_id")})
        order by next_attempt_at
        limit ${input.limit}
        for update skip locked
      )
      returning tenant_id as "tenantId", id, claim_token as "claimToken"`);
    return [...rows];
  });
}
