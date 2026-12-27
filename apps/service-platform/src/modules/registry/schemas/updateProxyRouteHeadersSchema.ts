import { z } from "zod";

/**
 * Header parameters of `updateProxyRoute` (PATCH /proxy-routes/{id}).
 */
export const updateProxyRouteHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
