import type { IRelationshipUpdate } from "@fundusstack/server-sdk/spicedb";
import { and, eq, sql } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { outboxMessage } from "../../../tables/outboxMessage.ts";

/**
 * The relationship updates of the transaction's tenant that the outbox gave
 * up (`dead`), in queue order.
 *
 * @param transaction - The transaction of the tenant whose outbox is read.
 * @returns The updates, empty when none were given up.
 */
export async function listDeadRelationshipUpdates(
  transaction: ITenantTransaction,
): Promise<IRelationshipUpdate[]> {
  const rows = await transaction.database
    .select({ payload: outboxMessage.payload })
    .from(outboxMessage)
    .where(
      and(
        eq(outboxMessage.tenantId, transaction.tenantId),
        eq(outboxMessage.status, "dead"),
        eq(sql`${outboxMessage.payload}->>'kind'`, "relationshipWrite"),
      ),
    )
    .orderBy(outboxMessage.position);
  return rows.flatMap(({ payload }) => (payload.kind === "relationshipWrite" ? payload.updates : []));
}
