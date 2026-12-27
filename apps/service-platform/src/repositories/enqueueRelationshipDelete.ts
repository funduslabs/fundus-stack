import type { IRelationshipDeletion } from "@fundusstack/server-sdk/spicedb";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { outboxTransactionOf } from "../services/outboxTransactionOf.ts";

/**
 * Queues the deletion of the SpiceDB relationships a filter selects in the
 * outbox, in the transaction of the data change it belongs to.
 *
 * @param transaction - The tenant transaction of the data change.
 * @param input - The filter that selects the relationships to delete.
 */
export async function enqueueRelationshipDelete(
  transaction: ITenantTransaction,
  input: IRelationshipDeletion,
): Promise<void> {
  await transaction.outbox.enqueueRelationshipDelete(outboxTransactionOf(transaction), {
    filter: input.filter,
  });
}
