import type { RegisteredProduct } from "../interfaces/RegisteredProduct.ts";
import { useProductRegistry } from "../clients/useProductRegistry.ts";

/**
 * The configured product whose events an event type or event type pattern
 * names (`mcp-gateway.server.approved`, `mcp-gateway.*`), by the slug it
 * starts with, or `undefined` for the platform's own event types and `*`.
 */
export function productOfEventType(eventType: string): RegisteredProduct | undefined {
  return useProductRegistry().products.find((product) => eventType.startsWith(`${product.slug}.`));
}
