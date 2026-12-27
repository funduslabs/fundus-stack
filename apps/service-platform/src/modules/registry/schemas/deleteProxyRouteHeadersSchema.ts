import { z } from "zod";

/**
 * Header parameters of `deleteProxyRoute` (DELETE /proxy-routes/{id}).
 */
export const deleteProxyRouteHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
