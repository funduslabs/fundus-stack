import type { TenantTransaction } from "../../../shared/database/index.ts";
import { enqueueRelationshipDelete, enqueueRelationshipWrite } from "../../../shared/outbox/index.ts";
import { toEnabledRelationships } from "../mappers/toEnabledRelationships.ts";
import type { QueueEnabledRelationshipsInput } from "../interfaces/QueueEnabledRelationshipsInput.ts";

/**
 * Queues in the outbox, in the caller's transaction, what SpiceDB must
 * hold of the products of the transaction's tenant: the relationships of
 * every product of `enabled` are written, those of every product of
 * `disabled` are deleted. The caller holds `lockTenantProducts`, so the
 * queue follows the rows.
 */
export async function queueEnabledRelationships(
  transaction: TenantTransaction,
  input: QueueEnabledRelationshipsInput,
): Promise<void> {
  const { tenantId } = transaction;
  const updates = input.enabled.flatMap((product) =>
    toEnabledRelationships({ tenantId, product }).map((relationship) => ({
      operation: "touch" as const,
      relationship,
    })),
  );
  if (updates.length > 0) await enqueueRelationshipWrite(transaction, { updates });
  for (const product of input.disabled) {
    for (const { resource, relation, subject } of toEnabledRelationships({ tenantId, product })) {
      await enqueueRelationshipDelete(transaction, {
        filter: {
          resourceType: resource.type,
          resourceId: resource.id,
          relation,
          subject: { type: subject.type, id: subject.id },
        },
      });
    }
  }
}
