import type { DeleteRelationshipsInput } from "@fundusstack/authz";
import type { TenantTransaction } from "../database/interfaces/TenantTransaction.ts";
import { outboxTransactionOf } from "./outboxTransactionOf.ts";
import { platformOutbox } from "./platformOutbox.ts";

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
