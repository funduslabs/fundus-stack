import { notInArray } from "drizzle-orm";
import type { DatabaseContext } from "../../../shared/database/index.ts";
import { registryProduct } from "../tables/registryProduct.ts";

/**
 * Deletes what the registry stored about products no longer listed in
 * `fundus.config.yaml`, so they release their event prefix (ADR G-0016
 * §6.1.3); their licenses stay.
 */
export async function deleteUnlistedProducts(
  context: DatabaseContext,
  slugs: readonly string[],
): Promise<void> {
  await context.database
    .delete(registryProduct)
    .where(slugs.length === 0 ? undefined : notInArray(registryProduct.slug, [...slugs]));
}
