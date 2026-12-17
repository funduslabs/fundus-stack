import { z } from "zod";

/**
 * Query parameters of `getGatewayRoute` (GET /gateway-routes/{id}).
 */
export const getGatewayRouteQuerySchema = z.object({
  "fields[gateway-routes]": z.string().optional(),
});
