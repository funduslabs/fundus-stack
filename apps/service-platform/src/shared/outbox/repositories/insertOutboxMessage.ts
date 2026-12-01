import type { TenantTransaction } from "../../database/interfaces/TenantTransaction.ts";
import type { OutboxMessageInput } from "../interfaces/OutboxMessageInput.ts";
import { outboxMessage } from "../tables/outboxMessage.ts";

/**
 * Writes an outbox message in the tenant transaction of the state change it
 * belongs to.
 */
export async function insertOutboxMessage(
  transaction: TenantTransaction,
  input: OutboxMessageInput,
): Promise<void> {
  await transaction.database
    .insert(outboxMessage)
    .values({ tenantId: transaction.tenantId, id: input.id, payload: input.payload });
}
