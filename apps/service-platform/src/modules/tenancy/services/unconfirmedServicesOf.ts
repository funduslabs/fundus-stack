import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { RegistryContext } from "../../../shared/products/interfaces/RegistryContext.ts";
import { listDeletionConfirmations } from "../repositories/listDeletionConfirmations.ts";

/**
 * The services that have not confirmed the deletion of the transaction's
 * tenant yet, by slug: every installed service, and every one that was
 * installed when the final deletion started, so removing a service from the
 * configuration waives nothing.
 */
export async function unconfirmedServicesOf(
  context: RegistryContext,
  transaction: TenantTransaction,
): Promise<string[]> {
  const rows = await listDeletionConfirmations(transaction);
  const confirmed = new Set(rows.filter((row) => row.confirmedAt !== null).map((row) => row.service));
  const required = new Set([
    ...context.registry.products.map((product) => product.slug),
    ...rows.map((row) => row.service),
  ]);
  return [...required].filter((service) => !confirmed.has(service)).toSorted();
}
