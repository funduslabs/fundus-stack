import type { IRegisteredProduct } from "../interfaces/IRegisteredProduct.ts";
import { useProductRegistry } from "../clients/useProductRegistry.ts";

/**
 * The configured product with this slug, or `undefined`.
 *
 * @param slug - The slug of the product, e.g. `notes`.
 * @returns The product of the registry, or `undefined` when none has the slug.
 */
export function findRegisteredProduct(slug: string): IRegisteredProduct | undefined {
  return useProductRegistry().products.find((product) => product.slug === slug);
}
