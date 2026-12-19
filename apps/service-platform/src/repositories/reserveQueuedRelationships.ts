import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { outboxTransactionOf } from "../services/outboxTransactionOf.ts";

/**
 * Keeps the relationship changes the transaction queued from the outbox
 * dispatcher for a while, so `applyQueuedRelationships` right after the
 * commit writes them itself instead of waiting for a dispatcher that
 * claimed them in a batch and is still busy with older messages. Services
 * call it at the end of a transaction whose answer depends on its
 * relationships being written; the dispatcher takes what is left once the
 * reservation ends.
 *
 * @param transaction - The tenant transaction whose queued relationship changes are reserved.
 */
export async function reserveQueuedRelationships(transaction: ITenantTransaction): Promise<void> {
  await transaction.outbox.reserveQueuedRelationships(outboxTransactionOf(transaction));
}
