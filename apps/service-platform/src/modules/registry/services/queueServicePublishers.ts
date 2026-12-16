import type { TenantTransaction } from "../../../shared/database/index.ts";
import { enqueueRelationshipWrite } from "../../../shared/outbox/index.ts";
import type { RegistryContext } from "../../../shared/products/index.ts";
import { toEventPublisherRelationship } from "../mappers/toEventPublisherRelationship.ts";

/**
 * Queues in the outbox, in the caller's transaction, that every service of
 * the installation may deliver events in the transaction's tenant, also one
 * whose product the tenant has not enabled: it still reports what it deletes
 * of the tenant.
 */
export async function queueServicePublishers(
  context: RegistryContext,
  transaction: TenantTransaction,
): Promise<void> {
  const { tenantId } = transaction;
  await enqueueRelationshipWrite(transaction, {
    updates: context.registry.products.map((product) => ({
      operation: "touch" as const,
      relationship: toEventPublisherRelationship({ tenantId, serviceAccountId: product.slug }),
    })),
  });
}
