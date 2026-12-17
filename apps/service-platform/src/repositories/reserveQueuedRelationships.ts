import type { TenantTransaction } from "../interfaces/TenantTransaction.ts";
import { outboxTransactionOf } from "../services/outboxTransactionOf.ts";
import { platformOutbox } from "../constants/platformOutbox.ts";

/**
 * Keeps the relationship changes the transaction queued from the outbox
 * dispatcher for a while, so `applyQueuedRelationships` right after the
 * commit writes them itself instead of waiting for a dispatcher that
 * claimed them in a batch and is still busy with older messages. Services
 * call it at the end of a transaction whose answer depends on its
 * relationships being written; the dispatcher takes what is left once the
 * reservation ends.
 */
export async function reserveQueuedRelationships(transaction: TenantTransaction): Promise<void> {
  await platformOutbox.reserveQueuedRelationships(outboxTransactionOf(transaction));
}
