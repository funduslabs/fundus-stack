import type { InferSelectModel } from "drizzle-orm";
import type { registryProduct } from "../tables/registryProduct.ts";

/**
 * A row of `registry_product`.
 */
export type StoredProduct = InferSelectModel<typeof registryProduct>;
