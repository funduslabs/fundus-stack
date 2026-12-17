import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import { enqueueRelationshipDelete } from "../../../shared/outbox/enqueueRelationshipDelete.ts";
import type { EndDelegationInput } from "../interfaces/EndDelegationInput.ts";

/**
 * Queues the deletion of every relationship of a deleted delegation and
 * emits `platform.delegation.revoked` with the reason.
 */
export async function endDelegation(
  transaction: TenantTransaction,
  input: EndDelegationInput,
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
