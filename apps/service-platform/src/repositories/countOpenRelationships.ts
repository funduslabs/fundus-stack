import { and, count, eq, inArray, sql } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { outboxMessage } from "../tables/outboxMessage.ts";

/**
 * How many SpiceDB relationship changes the outbox of the transaction's
 * tenant still holds that are not worked off. Only looks, like
 * `hasOpenRelationships`.
 *
 * @param transaction - The tenant transaction whose outbox is counted.
 * @returns The number of pending relationship writes and deletes, `0` when there are none.
 */
export async function countOpenRelationships(transaction: ITenantTransaction): Promise<number> {
  const [row] = await transaction.database
    .select({ open: count() })
    .from(outboxMessage)
    .where(
      and(
        eq(outboxMessage.tenantId, transaction.tenantId),
        eq(outboxMessage.status, "pending"),
        inArray(sql`${outboxMessage.payload}->>'kind'`, ["relationshipWrite", "relationshipDelete"]),
      ),
    );
  return row?.open ?? 0;
}
