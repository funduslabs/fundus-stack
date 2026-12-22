import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { outboxTransactionOf } from "../services/outboxTransactionOf.ts";

/**
 * Holds the relationship queue of the transaction's tenant until the
 * transaction ends, as queuing a change does. Whoever queues changes
 * derived from rows calls it before reading them: a change of those rows
 * that is not committed yet then queues its relationships afterwards.
 *
 * @param transaction - The tenant transaction that holds the queue.
 */
export async function lockQueuedRelationships(transaction: ITenantTransaction): Promise<void> {
  await transaction.outbox.lockQueuedRelationships(outboxTransactionOf(transaction));
}
