import type { RegisteredProduct } from "../interfaces/RegisteredProduct.ts";
import type { RegistryContext } from "../interfaces/RegistryContext.ts";

/**
 * The configured product whose events an event type or event type pattern
 * names (`mcp-gateway.server.approved`, `mcp-gateway.*`), by the slug it
 * starts with, or `undefined` for the platform's own event types and `*`.
 */
export function productOfEventType(
  context: RegistryContext,
  eventType: string,
): RegisteredProduct | undefined {
  return context.registry.products.find((product) => eventType.startsWith(`${product.slug}.`));
}
