import { and, eq, sql } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { DeliveryAttemptRecord } from "../interfaces/DeliveryAttemptRecord.ts";
import { webhooksDelivery } from "../tables/webhooksDelivery.ts";

/**
 * Records one attempt of a delivery: counts it, keeps its outcome, sets
 * when the next one is due and releases the worker's claim. Nothing changes
 * when another claim holds the delivery by now; returns whether the attempt
 * was recorded.
 */
export async function recordDeliveryAttempt(
  transaction: TenantTransaction,
  input: DeliveryAttemptRecord,
): Promise<boolean> {
  const now = new Date();
  const rows = await transaction.database
    .update(webhooksDelivery)
    .set({
      status: input.status,
      attempts: sql`${webhooksDelivery.attempts} + 1`,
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
        eq(webhooksDelivery.tenantId, transaction.tenantId),
        eq(webhooksDelivery.id, input.deliveryId),
        eq(webhooksDelivery.claimToken, input.claimToken),
      ),
    )
    .returning({ id: webhooksDelivery.id });
  return rows.length > 0;
}
