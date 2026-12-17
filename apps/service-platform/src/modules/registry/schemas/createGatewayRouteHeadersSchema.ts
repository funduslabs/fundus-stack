import { z } from "zod";

/**
 * Header parameters of `createGatewayRoute` (POST /gateway-routes).
 */
export const createGatewayRouteHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
