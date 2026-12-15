import { namespaceOf } from "@fundusstack/manifest";
import type { PlatformConfig } from "../../config/interfaces/PlatformConfig.ts";
import type { ProductRegistry } from "./interfaces/ProductRegistry.ts";

/**
 * The registry at start: every configured product, unreachable until its
 * manifest has been read.
 */
export function createProductRegistry(config: PlatformConfig): ProductRegistry {
  return {
    products: config.products.map((product) => ({
      slug: product.slug,
      namespace: namespaceOf(product.slug),
      config: product,
      status: "unreachable" as const,
    })),
  };
}
