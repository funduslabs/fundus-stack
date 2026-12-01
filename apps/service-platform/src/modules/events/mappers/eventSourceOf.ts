/**
 * The `source` of a product's events: `fundus-<slug>`.
 */
export function eventSourceOf(product: string): string {
  return `fundus-${product}`;
}
