import type { IActor } from "@fundusstack/platform-sdk/core";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import type { ISecretFolderGrant } from "../interfaces/ISecretFolderGrant.ts";
import { grantEventDataOf } from "./grantEventDataOf.ts";
import { toGrantRelationship } from "./toGrantRelationship.ts";

/**
 * Queues the end of a right whose row is deleted in this transaction and
 * emits `platform.secret_folder.grant_deleted`.
 *
 * @param transaction - The transaction of the tenant.
 * @param grant - The deleted grant.
 * @param actor - Who took the right away.
 */
export async function removeGrant(
  transaction: ITenantTransaction,
  grant: ISecretFolderGrant,
  actor: IActor,
): Promise<void> {
  await enqueueRelationshipWrite(transaction, {
    updates: [{ operation: "delete", relationship: toGrantRelationship(grant) }],
  });
  await emitEvent(transaction, {
    type: "platform.secret_folder.grant_deleted",
    actor,
    data: grantEventDataOf(grant),
  });
}
