import type { DeleteRelationshipsInput } from "@fundusstack/authz";
import type { TenantTransaction } from "../interfaces/TenantTransaction.ts";
import { outboxTransactionOf } from "../services/outboxTransactionOf.ts";
import { platformOutbox } from "../constants/platformOutbox.ts";

/**
 * Queues the deletion of the SpiceDB relationships a filter selects in the
 * outbox, in the transaction of the data change it belongs to.
 */
export async function enqueueRelationshipDelete(
  transaction: TenantTransaction,
  input: DeleteRelationshipsInput,
): Promise<void> {
  await platformOutbox.enqueueRelationshipDelete(outboxTransactionOf(transaction), { filter: input.filter });
}
