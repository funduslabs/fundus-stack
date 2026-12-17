import type { WriteRelationshipsInput } from "@fundusstack/authz";
import type { TenantTransaction } from "../interfaces/TenantTransaction.ts";
import { outboxTransactionOf } from "../services/outboxTransactionOf.ts";
import { platformOutbox } from "../constants/platformOutbox.ts";

/**
 * Queues SpiceDB relationship changes in the outbox, in the transaction of
 * the data change they belong to (ADR G-0011 §7.4.10). The outbox
 * dispatcher writes them to SpiceDB after the commit. An empty list
 * queues nothing.
 */
export async function enqueueRelationshipWrite(
  transaction: TenantTransaction,
  input: WriteRelationshipsInput,
): Promise<void> {
  await platformOutbox.enqueueRelationshipWrite(outboxTransactionOf(transaction), {
    updates: input.updates,
  });
}
