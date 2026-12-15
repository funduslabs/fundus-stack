import { z } from "zod";

/**
 * Header parameters of `updateTenantProduct` (PATCH /tenants/{tenantId}/products/{id}).
 */
export const updateTenantProductHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
