import type { IProductConfig } from "../../../interfaces/IProductConfig.ts";

/**
 * Where a product's manifest is: `<origin>/.well-known/fundus-manifest`.
 *
 * @param product - The configured product, whose origin may end in slashes.
 * @returns The URL of the manifest.
 */
export function manifestUrlOf(product: IProductConfig): string {
  return `${product.origin.replace(/\/+$/u, "")}/.well-known/fundus-manifest`;
}
