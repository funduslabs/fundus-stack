import { z } from "zod";

/**
 * Query parameters of `getDemoTenant` (GET /demo-tenants/{id}).
 */
export const getDemoTenantQuerySchema = z.object({
  "fields[demo-tenants]": z.string().optional(),
});
