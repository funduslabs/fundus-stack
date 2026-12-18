import type { RegisteredProduct } from "../interfaces/RegisteredProduct.ts";
import type { RegistryContext } from "../interfaces/RegistryContext.ts";
import { useProductRegistry } from "../clients/useProductRegistry.ts";

/**
 * The configured product with this slug, or `undefined`.
 */
export function findRegisteredProduct(context: RegistryContext, slug: string): RegisteredProduct | undefined {
  return useProductRegistry().products.find((product) => product.slug === slug);
}
