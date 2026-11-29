import { and, eq, sql } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { DeliveryAttempt } from "../interfaces/DeliveryAttempt.ts";
import { webhooksDelivery } from "../tables/webhooksDelivery.ts";

/**
 * Records one attempt of a delivery: counts it and keeps its outcome.
 */
export async function recordDeliveryAttempt(
  transaction: TenantTransaction,
  input: DeliveryAttempt,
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
      ...(input.status === "delivered" ? { deliveredAt: now } : {}),
    })
    .where(
      and(eq(webhooksDelivery.tenantId, transaction.tenantId), eq(webhooksDelivery.id, input.deliveryId)),
    );
}
