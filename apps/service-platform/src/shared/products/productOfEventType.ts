import type { RegisteredProduct } from "./interfaces/RegisteredProduct.ts";
import type { RegistryContext } from "./interfaces/RegistryContext.ts";

/**
 * The configured product whose event prefix an event type or event type
 * pattern is in (`note.notebook_created`, `note.*`), or `undefined` for
 * the platform's own event types and `*`. Accepted prefixes come first;
 * the namespace of a product whose manifest is not known yet stands in
 * for its prefix only when no accepted manifest claims that prefix.
 */
export function productOfEventType(
  context: RegistryContext,
  eventType: string,
): RegisteredProduct | undefined {
  const products = context.registry.products;
  return (
    products.find(
      (product) => product.manifest !== undefined && eventType.startsWith(`${product.manifest.eventPrefix}.`),
    ) ??
    products.find(
      (product) => product.manifest === undefined && eventType.startsWith(`${product.namespace}.`),
    )
  );
}
