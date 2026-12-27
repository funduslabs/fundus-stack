import type { z } from "zod";
import type { proxyRoutePathSchema } from "../schemas/proxyRoutePathSchema.ts";
import type { getProxyRouteQuerySchema } from "../schemas/getProxyRouteQuerySchema.ts";

/**
 * What `getProxyRouteHandler` reads from the request.
 */
export interface IGetProxyRouteRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof proxyRoutePathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof getProxyRouteQuerySchema>;
}
