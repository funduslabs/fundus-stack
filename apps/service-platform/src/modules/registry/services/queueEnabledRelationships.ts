import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { enqueueRelationshipDelete } from "../../../repositories/enqueueRelationshipDelete.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { toEnabledRelationships } from "./toEnabledRelationships.ts";
import type { IQueueEnabledRelationshipsArgs } from "../interfaces/IQueueEnabledRelationshipsArgs.ts";

/**
 * Queues in the outbox, in the caller's transaction, what SpiceDB must
 * hold of the products of the transaction's tenant: the relationships of
 * every product of `enabled` are written, those of every product of
 * `disabled` are deleted. The caller holds `lockTenantProducts`, so the
 * queue follows the rows.
 *
 * @param transaction - The caller's transaction of the tenant, which writes to the outbox.
 * @param input - The slugs of the enabled products and of the disabled ones.
 */
export async function queueEnabledRelationships(
  transaction: ITenantTransaction,
  input: IQueueEnabledRelationshipsArgs,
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
