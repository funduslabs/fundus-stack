import { z } from "zod";

/**
 * Query parameters of `getTenantProduct` (GET /tenants/{tenantId}/products/{id}).
 */
export const getTenantProductQuerySchema = z.object({
  "fields[products]": z.string().optional(),
});
