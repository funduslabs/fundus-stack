import { z } from "zod";

/**
 * Header parameters of `updateDemoTenant` (PATCH /demo-tenants/{id}).
 */
export const updateDemoTenantHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
