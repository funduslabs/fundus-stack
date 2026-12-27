import { z } from "zod";

/**
 * Query parameters of `getProxyRoute` (GET /proxy-routes/{id}).
 */
export const getProxyRouteQuerySchema = z.object({
  "fields[proxy-routes]": z.string().optional(),
});
