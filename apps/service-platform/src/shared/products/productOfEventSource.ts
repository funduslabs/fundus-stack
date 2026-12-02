import type { RegisteredProduct } from "./interfaces/RegisteredProduct.ts";
import type { RegistryContext } from "./interfaces/RegistryContext.ts";

/**
 * The configured product that emitted an event, by its authoritative
 * `source` `fundus-<slug>` (ADR G-0014 §4), or `undefined` for the
 * platform's own events (`fundus-platform`).
 */
export function productOfEventSource(
  context: RegistryContext,
  source: string,
): RegisteredProduct | undefined {
  return context.registry.products.find((product) => source === `fundus-${product.slug}`);
}
