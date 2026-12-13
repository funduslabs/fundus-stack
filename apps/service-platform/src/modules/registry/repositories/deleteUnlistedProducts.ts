import { notInArray } from "drizzle-orm";
import type { RegistryTransaction } from "../interfaces/RegistryTransaction.ts";
import { registryProduct } from "../tables/registryProduct.ts";

/**
 * Deletes what the registry stored about products no longer listed in
 * `fundus.config.yaml`, so they release their event prefix (ADR G-0016
 * §6.1.3); the products enabled for tenants stay.
 */
export async function deleteUnlistedProducts(
  transaction: RegistryTransaction,
  slugs: readonly string[],
): Promise<void> {
  await transaction.database
    .delete(registryProduct)
    .where(slugs.length === 0 ? undefined : notInArray(registryProduct.slug, [...slugs]));
}
