import type { IRelationshipWrite } from "@fundusstack/authz";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { outboxTransactionOf } from "../services/outboxTransactionOf.ts";

/**
 * Queues SpiceDB relationship changes in the outbox, in the transaction of
 * the data change they belong to. The outbox dispatcher writes them to
 * SpiceDB after the commit. An empty list queues nothing.
 *
 * @param transaction - The tenant transaction of the data change.
 * @param input - The relationship updates to queue.
 */
export async function enqueueRelationshipWrite(
  transaction: ITenantTransaction,
  input: IRelationshipWrite,
): Promise<void> {
  await transaction.outbox.enqueueRelationshipWrite(outboxTransactionOf(transaction), {
    updates: input.updates,
  });
}
