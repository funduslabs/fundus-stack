import type { RegisteredProduct } from "../interfaces/RegisteredProduct.ts";
import type { RegistryContext } from "../interfaces/RegistryContext.ts";

/**
 * The configured product with this slug, or `undefined`.
 */
export function findRegisteredProduct(context: RegistryContext, slug: string): RegisteredProduct | undefined {
  return context.registry.products.find((product) => product.slug === slug);
}
