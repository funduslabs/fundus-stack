import { namespaceOf } from "@fundusstack/manifest";
import type { IPlatformConfig } from "../interfaces/IPlatformConfig.ts";
import type { IProductRegistry } from "../interfaces/IProductRegistry.ts";

/**
 * The registry at start: every configured product, unreachable until its
 * manifest has been read.
 */
export function createProductRegistry(config: IPlatformConfig): IProductRegistry {
  return {
    products: config.products.map((product) => ({
      slug: product.slug,
      namespace: namespaceOf(product.slug),
      config: product,
      status: "unreachable" as const,
    })),
  };
}
