import type { IProductConfig } from "../../../interfaces/IProductConfig.ts";

/** Where a product's manifest is: `<origin>/.well-known/fundus-manifest`. */
export function manifestUrlOf(product: IProductConfig): string {
  return `${product.origin.replace(/\/+$/u, "")}/.well-known/fundus-manifest`;
}
