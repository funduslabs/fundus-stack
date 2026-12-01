import type { ProductConfig } from "../../../shared/products/index.ts";

/**
 * Where a product's manifest is: `<origin>/fundus-manifest.json`.
 */
export function manifestUrlOf(product: ProductConfig): string {
  return `${product.origin.replace(/\/+$/u, "")}/fundus-manifest.json`;
}
