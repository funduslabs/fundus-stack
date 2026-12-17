import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { enqueueRelationshipWrite } from "../../../shared/outbox/enqueueRelationshipWrite.ts";
import { toServiceGrantRelationship } from "../mappers/toServiceGrantRelationship.ts";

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
  const updates = context.registry.products.map((product) => ({
    operation: "touch" as const,
    relationship: toServiceGrantRelationship({ tenantId, product: product.slug }),
  }));
  if (updates.length > 0) await enqueueRelationshipWrite(transaction, { updates });
}
