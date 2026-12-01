import type { RegisteredProduct } from "./interfaces/RegisteredProduct.ts";
import type { RegistryContext } from "./interfaces/RegistryContext.ts";

/**
 * The configured product whose namespace an event type or event type
 * pattern is in (`notes.notebook.created`, `notes.*`), or `undefined` for
 * the platform's own event types and `*`.
 */
export function productOfEventType(
  context: RegistryContext,
  eventType: string,
): RegisteredProduct | undefined {
  return context.registry.products.find((product) => eventType.startsWith(`${product.namespace}.`));
}
