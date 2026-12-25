import { useProductRegistry } from "../../../clients/useProductRegistry.ts";
import type { IRegisteredProduct } from "../../../interfaces/IRegisteredProduct.ts";
import { SCHEMA_REFUSED_REASON } from "../constants/SCHEMA_REFUSED_REASON.ts";

/**
 * The products that are off on this replica because of the manifest it read
 * last (`registeredOutcomeOf`): it could not be reached and there is no
 * earlier one, or it does not fit, as while the platform and the product are
 * raised to a new version together. Another replica may have read another
 * one. Not among them is a product whose fragment SpiceDB refused: its
 * manifest fits, so only another refresh can tell more.
 *
 * @returns The products as registered now.
 */
export function listUnusedProducts(): readonly IRegisteredProduct[] {
  return useProductRegistry().products.filter(
    (product) => product.status !== "available" && product.reason !== SCHEMA_REFUSED_REASON,
  );
}
