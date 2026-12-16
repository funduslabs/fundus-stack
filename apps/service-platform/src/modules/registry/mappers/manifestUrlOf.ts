import type { ProductConfig } from "../../../shared/products/index.ts";

/** Where a product's manifest is: `<origin>/.well-known/fundus-manifest`. */
export function manifestUrlOf(product: ProductConfig): string {
  return `${product.origin.replace(/\/+$/u, "")}/.well-known/fundus-manifest`;
}
