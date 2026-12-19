import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipDelete } from "../../../repositories/enqueueRelationshipDelete.ts";
import type { IEndDelegationArgs } from "../interfaces/IEndDelegationArgs.ts";

/**
 * Queues the deletion of every relationship of a deleted delegation and
 * emits `platform.delegation.revoked` with the reason.
 *
 * @param transaction - The tenant transaction the deletion is queued and the event emitted in.
 * @param input - The deleted delegation, the reason of the event and its actor.
 */
export async function endDelegation(
  transaction: ITenantTransaction,
  input: IEndDelegationArgs,
): Promise<void> {
  const { delegation } = input;
  await enqueueRelationshipDelete(transaction, {
    filter: { resourceType: "delegation", resourceId: delegation.id },
  });
  await emitEvent(transaction, {
    type: "platform.delegation.revoked",
    actor: input.actor,
    data: { delegationId: delegation.id, service: delegation.service, reason: input.reason },
  });
}
