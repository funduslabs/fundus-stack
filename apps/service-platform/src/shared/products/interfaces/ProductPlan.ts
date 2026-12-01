import type { ProductConfig } from "./ProductConfig.ts";

/**
 * A plan of a product, as configured: id, name, trial days and limits.
 */
export type ProductPlan = ProductConfig["plans"][number];
