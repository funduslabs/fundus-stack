import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { outboxMessage } from "../tables/outboxMessage.ts";

/**
 * Whether the outbox of the transaction's tenant still holds messages that
 * are not worked off: events whose reactions may write rows, and
 * relationship changes for SpiceDB.
 *
 * @param transaction - The tenant transaction whose outbox is looked at.
 * @returns `true` when at least one message is pending.
 */
export async function hasPendingMessages(transaction: ITenantTransaction): Promise<boolean> {
  const rows = await transaction.database
    .select({ id: outboxMessage.id })
    .from(outboxMessage)
    .where(and(eq(outboxMessage.tenantId, transaction.tenantId), eq(outboxMessage.status, "pending")))
    .limit(1);
  return rows.length > 0;
}
