import { z } from "zod";

/**
 * Header parameters of `createProxyRoute` (POST /proxy-routes).
 */
export const createProxyRouteHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
