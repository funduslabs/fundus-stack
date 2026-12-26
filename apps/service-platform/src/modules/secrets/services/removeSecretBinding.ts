import type { IActor } from "@fundusstack/platform-sdk/core";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipDelete } from "../../../repositories/enqueueRelationshipDelete.ts";
import type { ISecretBinding } from "../interfaces/ISecretBinding.ts";
import { deleteSecretBindingRow } from "../repositories/deleteSecretBindingRow.ts";
import { bindingEventDataOf } from "./bindingEventDataOf.ts";

/**
 * Deletes a binding with its relationships and emits
 * `platform.secret_binding.deleted`; nothing when another request was first.
 *
 * @param transaction - The transaction of the tenant.
 * @param binding - The binding.
 * @param actor - Who ended it.
 */
export async function removeSecretBinding(
  transaction: ITenantTransaction,
  binding: ISecretBinding,
  actor: IActor,
): Promise<void> {
  if (!(await deleteSecretBindingRow(transaction, { bindingId: binding.id }))) return;
  await enqueueRelationshipDelete(transaction, {
    filter: { resourceType: "secrets/binding", resourceId: binding.id },
  });
  await emitEvent(transaction, {
    type: "platform.secret_binding.deleted",
    actor,
    data: bindingEventDataOf(binding),
  });
}
