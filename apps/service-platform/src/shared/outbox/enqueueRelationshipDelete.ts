import { createId } from "@fundusstack/core";
import type { DeleteRelationshipsInput } from "../clients/spicedb/interfaces/DeleteRelationshipsInput.ts";
import type { TenantTransaction } from "../database/interfaces/TenantTransaction.ts";
import { insertOutboxMessage } from "./repositories/insertOutboxMessage.ts";

/**
 * Queues the deletion of the SpiceDB relationships a filter selects in the
 * outbox, in the transaction of the data change it belongs to.
 */
export async function enqueueRelationshipDelete(
  transaction: TenantTransaction,
  input: DeleteRelationshipsInput,
): Promise<void> {
  await insertOutboxMessage(transaction, {
    id: createId("obx"),
    payload: { kind: "relationshipDelete", filter: input.filter },
  });
}
