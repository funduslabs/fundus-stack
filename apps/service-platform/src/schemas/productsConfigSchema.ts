import { z } from "zod";
import { productConfigSchema } from "./productConfigSchema.ts";

/**
 * The products of the installation (ADR G-0011 §3.4): where each is
 * reached and its credential secret. Every product listed is installed;
 * which tenants have it enabled is data (`Product enablement`).
 */
export const productsConfigSchema = z
  .array(productConfigSchema)
  .default([])
  .refine(
    (products) => new Set(products.map((product) => product.slug)).size === products.length,
    "Every product slug may appear once.",
  );
