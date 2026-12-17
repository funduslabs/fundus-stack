import { z } from "zod";

/**
 * Header parameters of `updateGatewayRoute` (PATCH /gateway-routes/{id}).
 */
export const updateGatewayRouteHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
