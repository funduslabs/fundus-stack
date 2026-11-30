import { and, eq, sql } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { DeliveryAttemptRecord } from "../interfaces/DeliveryAttemptRecord.ts";
import { webhooksDelivery } from "../tables/webhooksDelivery.ts";

/**
 * Records one attempt of a delivery: counts it, keeps its outcome, sets
 * when the next one is due and releases the worker's claim.
 */
export async function recordDeliveryAttempt(
  transaction: TenantTransaction,
  input: DeliveryAttemptRecord,
): Promise<void> {
  const now = new Date();
  await transaction.database
    .update(webhooksDelivery)
    .set({
      status: input.status,
      attempts: sql`${webhooksDelivery.attempts} + 1`,
      responseStatus: input.responseStatus,
      lastError: input.error,
      lastAttemptAt: now,
      nextAttemptAt: input.nextAttemptAt,
      lockedUntil: null,
      ...(input.status === "succeeded" ? { deliveredAt: now } : {}),
    })
    .where(
      and(eq(webhooksDelivery.tenantId, transaction.tenantId), eq(webhooksDelivery.id, input.deliveryId)),
    );
}
