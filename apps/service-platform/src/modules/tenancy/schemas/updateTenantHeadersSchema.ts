import { z } from "zod";

/**
 * Header parameters of `updateTenant` (PATCH /tenants/{id}).
 */
export const updateTenantHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
