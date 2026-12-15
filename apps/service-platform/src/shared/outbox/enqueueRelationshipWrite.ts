import type { WriteRelationshipsInput } from "@fundusstack/authz";
import type { TenantTransaction } from "../database/interfaces/TenantTransaction.ts";
import { outboxTransactionOf } from "./outboxTransactionOf.ts";
import { platformOutbox } from "./platformOutbox.ts";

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
