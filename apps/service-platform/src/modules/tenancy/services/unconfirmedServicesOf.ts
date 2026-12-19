import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { listDeletionConfirmations } from "../repositories/listDeletionConfirmations.ts";
import { useProductRegistry } from "../../../clients/useProductRegistry.ts";

/**
 * The services that have not confirmed the deletion of the transaction's
 * tenant yet, by slug: every installed service, and every one that was
 * installed when the final deletion started, so removing a service from the
 * configuration waives nothing.
 *
 * @param transaction - The transaction of the tenant being deleted.
 * @returns The slugs of the services, sorted.
 */
export async function unconfirmedServicesOf(transaction: ITenantTransaction): Promise<string[]> {
  const rows = await listDeletionConfirmations(transaction);
  const confirmed = new Set(rows.filter((row) => row.confirmedAt !== null).map((row) => row.service));
  const required = new Set([
    ...useProductRegistry().products.map((product) => product.slug),
    ...rows.map((row) => row.service),
  ]);
  return [...required].filter((service) => !confirmed.has(service)).toSorted();
}
