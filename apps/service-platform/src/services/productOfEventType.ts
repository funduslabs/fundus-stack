import type { IRegisteredProduct } from "../interfaces/IRegisteredProduct.ts";
import { useProductRegistry } from "../clients/useProductRegistry.ts";

/**
 * The configured product whose events an event type or event type pattern
 * names (`data-catalog.server.approved`, `data-catalog.*`), by the slug it
 * starts with, or `undefined` for the platform's own event types and `*`.
 *
 * @param eventType - The event type or pattern.
 * @returns The product, or `undefined`.
 */
export function productOfEventType(eventType: string): IRegisteredProduct | undefined {
  return useProductRegistry().products.find((product) => eventType.startsWith(`${product.slug}.`));
}
