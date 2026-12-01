import { z } from "zod";

/**
 * Query parameters of `getTenant` (GET /tenants/{id}).
 */
export const getTenantQuerySchema = z.object({
  "fields[tenants]": z.string().optional(),
});
