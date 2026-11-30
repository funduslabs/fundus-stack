import { createId } from "@fundusstack/core";
import type { WriteRelationshipsInput } from "../clients/spicedb/interfaces/WriteRelationshipsInput.ts";
import type { TenantTransaction } from "../database/interfaces/TenantTransaction.ts";
import { insertOutboxMessage } from "./repositories/insertOutboxMessage.ts";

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
  if (input.updates.length === 0) return;
  await insertOutboxMessage(transaction, {
    id: createId("obx"),
    payload: { kind: "relationshipWrite", updates: input.updates },
  });
}
