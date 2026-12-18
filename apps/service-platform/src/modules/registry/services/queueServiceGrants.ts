import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { toServiceGrantRelationship } from "./toServiceGrantRelationship.ts";
import { useProductRegistry } from "../../../clients/useProductRegistry.ts";

/**
 * Queues in the outbox, in the caller's transaction, the permissions of
 * services for the service account of every installed product in the
 * transaction's tenant (`toServiceGrantRelationship`): for a new tenant, and
 * at every start for those that exist.
 */
export async function queueServiceGrants(
  context: ApplicationContext,
  transaction: TenantTransaction,
): Promise<void> {
  const { tenantId } = transaction;
  const updates = useProductRegistry().products.map((product) => ({
    operation: "touch" as const,
    relationship: toServiceGrantRelationship({ tenantId, product: product.slug }),
  }));
  if (updates.length > 0) await enqueueRelationshipWrite(transaction, { updates });
}
