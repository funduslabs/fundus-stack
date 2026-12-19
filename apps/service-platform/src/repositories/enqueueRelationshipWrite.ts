import type { IEnqueueRelationshipWriteArgs } from "../interfaces/IEnqueueRelationshipWriteArgs.ts";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { outboxTransactionOf } from "../services/outboxTransactionOf.ts";

/**
 * Queues SpiceDB relationship changes in the outbox, in the transaction of
 * the data change they belong to. The outbox dispatcher writes them to
 * SpiceDB after the commit and stores the ZedToken with the resource, if
 * one is given (`storeZedToken`). An empty list queues nothing.
 *
 * @param transaction - The tenant transaction of the data change.
 * @param input - The relationship updates to queue and the resource they belong to.
 */
export async function enqueueRelationshipWrite(
  transaction: ITenantTransaction,
  input: IEnqueueRelationshipWriteArgs,
): Promise<void> {
  const { resource } = input;
  await transaction.outbox.enqueueRelationshipWrite(outboxTransactionOf(transaction), {
    updates: input.updates,
    ...(resource === undefined ? {} : { resource: `${resource.type}:${resource.id}` }),
  });
}
