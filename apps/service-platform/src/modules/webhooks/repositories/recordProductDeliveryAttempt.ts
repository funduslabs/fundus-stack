import { and, eq, sql } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { ProductAttemptRecord } from "../interfaces/ProductAttemptRecord.ts";
import { webhooksProductDelivery } from "../tables/webhooksProductDelivery.ts";

/**
 * Records one attempt of a delivery to a product: counts it, keeps its
 * outcome, sets when the next one is due and releases the worker's claim.
 * Nothing changes when another claim holds the delivery by now; returns
 * whether the attempt was recorded.
 */
export async function recordProductDeliveryAttempt(
  transaction: TenantTransaction,
  input: ProductAttemptRecord,
): Promise<boolean> {
  const now = new Date();
  const rows = await transaction.database
    .update(webhooksProductDelivery)
    .set({
      status: input.status,
      attempts: sql`${webhooksProductDelivery.attempts} + 1`,
      responseStatus: input.responseStatus,
      lastError: input.error,
      lastAttemptAt: now,
      nextAttemptAt: input.nextAttemptAt,
      lockedUntil: null,
      claimToken: null,
      ...(input.status === "succeeded" ? { deliveredAt: now } : {}),
    })
    .where(
      and(
        eq(webhooksProductDelivery.tenantId, transaction.tenantId),
        eq(webhooksProductDelivery.id, input.deliveryId),
        eq(webhooksProductDelivery.claimToken, input.claimToken),
      ),
    )
    .returning({ id: webhooksProductDelivery.id });
  return rows.length > 0;
}
