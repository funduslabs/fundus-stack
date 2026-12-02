import type { RegisteredProduct } from "./interfaces/RegisteredProduct.ts";
import type { RegistryContext } from "./interfaces/RegistryContext.ts";

/**
 * The configured product whose event prefix an event type or event type
 * pattern is in (`note.notebook_created`, `note.*`), or `undefined` for
 * the platform's own event types and `*`. Until a product's manifest is
 * known, its namespace stands in for the prefix.
 */
export function productOfEventType(
  context: RegistryContext,
  eventType: string,
): RegisteredProduct | undefined {
  return context.registry.products.find((product) =>
    eventType.startsWith(`${product.manifest?.eventPrefix ?? product.namespace}.`),
  );
}
