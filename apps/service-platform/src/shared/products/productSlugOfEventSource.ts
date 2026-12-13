import { eventSource } from "../outbox/index.ts";

/**
 * The slug of the product that emitted an event, by its authoritative
 * `source` `fundus-<slug>` (ADR G-0014 §4), whether or not the product is
 * still configured, or `undefined` for the platform's own events. Any
 * other source counts as a product, so its events need the product to be enabled.
 */
export function productSlugOfEventSource(source: string): string | undefined {
  if (source === eventSource) return undefined;
  return source.startsWith("fundus-") ? source.slice("fundus-".length) : source;
}
