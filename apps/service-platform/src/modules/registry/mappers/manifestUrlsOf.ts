import type { ProductConfig } from "../../../shared/products/index.ts";

/**
 * Where a product's manifest may be, in the order to ask:
 * `<origin>/.well-known/fundus-manifest`, then, until every product serves
 * it there, the earlier `<origin>/fundus-manifest.json`.
 */
export function manifestUrlsOf(product: ProductConfig): readonly [string, string] {
  const origin = product.origin.replace(/\/+$/u, "");
  return [`${origin}/.well-known/fundus-manifest`, `${origin}/fundus-manifest.json`];
}
