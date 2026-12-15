import { and, eq, inArray, sql } from "drizzle-orm";
import type { TenantTransaction } from "../database/interfaces/TenantTransaction.ts";
import { outboxMessage } from "./tables/outboxMessage.ts";

/**
 * Whether the outbox of the transaction's tenant still holds SpiceDB
 * relationship changes that are not worked off. Only looks: unlike
 * `applyQueuedRelationships` it never waits and never writes, so an outbox
 * consumer can call it without waiting for messages of its own batch.
 */
export async function hasOpenRelationships(transaction: TenantTransaction): Promise<boolean> {
  const rows = await transaction.database
    .select({ id: outboxMessage.id })
    .from(outboxMessage)
    .where(
      and(
        eq(outboxMessage.tenantId, transaction.tenantId),
        eq(outboxMessage.status, "pending"),
        inArray(sql`${outboxMessage.payload}->>'kind'`, ["relationshipWrite", "relationshipDelete"]),
      ),
    )
    .limit(1);
  return rows.length > 0;
}
