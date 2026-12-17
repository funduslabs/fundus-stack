import { z } from "zod";

/**
 * Header parameters of `deleteGatewayRoute` (DELETE /gateway-routes/{id}).
 */
export const deleteGatewayRouteHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
