import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `listTenantProducts` (GET /tenants/{tenantId}/products).
 */
export const listTenantProductsPathSchema = z.object({
  tenantId: idSchema,
});
