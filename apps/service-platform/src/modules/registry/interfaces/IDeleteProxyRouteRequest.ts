import type { z } from "zod";
import type { deleteProxyRouteHeadersSchema } from "../schemas/deleteProxyRouteHeadersSchema.ts";
import type { proxyRoutePathSchema } from "../schemas/proxyRoutePathSchema.ts";

/**
 * What `deleteProxyRouteHandler` reads from the request.
 */
export interface IDeleteProxyRouteRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof proxyRoutePathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof deleteProxyRouteHeadersSchema>;
}
