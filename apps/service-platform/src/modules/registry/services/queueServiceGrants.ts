import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { toServiceGrantRelationship } from "./toServiceGrantRelationship.ts";
import { useProductRegistry } from "../../../clients/useProductRegistry.ts";

/**
 * Queues in the outbox, in the caller's transaction, the permissions of
 * services for the service account of every installed product in the
 * transaction's tenant (`toServiceGrantRelationship`): for a new tenant, and
 * at every start for those that exist.
 *
 * @param transaction - The caller's transaction of the tenant, which writes to the outbox.
 */
export async function queueServiceGrants(transaction: ITenantTransaction): Promise<void> {
  const { tenantId } = transaction;
  const updates = useProductRegistry().products.map((product) => ({
    operation: "touch" as const,
    relationship: toServiceGrantRelationship({ tenantId, product: product.slug }),
  }));
  if (updates.length > 0) await enqueueRelationshipWrite(transaction, { updates });
}
