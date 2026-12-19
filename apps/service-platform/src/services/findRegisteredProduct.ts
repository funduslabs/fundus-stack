import type { IRegisteredProduct } from "../interfaces/IRegisteredProduct.ts";
import { useProductRegistry } from "../clients/useProductRegistry.ts";

/**
 * The configured product with this slug, or `undefined`.
 */
export function findRegisteredProduct(slug: string): IRegisteredProduct | undefined {
  return useProductRegistry().products.find((product) => product.slug === slug);
}
