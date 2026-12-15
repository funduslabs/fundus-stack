import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `getTenantProduct` and `updateTenantProduct`
 * (`/tenants/{tenantId}/products/{id}`).
 */
export const tenantProductPathSchema = z.object({
  tenantId: idSchema,
  /**
   * Product slug.
   */
  id: z.string(),
});
