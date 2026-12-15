import { z } from "zod";
import { tenantProductsSchema } from "./tenantProductsSchema.ts";

/**
 * The OpenAPI component `TenantProductsDocument`.
 */
export const tenantProductsDocumentSchema = z.object({
  data: tenantProductsSchema,
});
