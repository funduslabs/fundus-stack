import type { z } from "zod";
import type { proxyRoutePathSchema } from "../schemas/proxyRoutePathSchema.ts";
import type { proxyRoutesUpdateDocumentSchema } from "../schemas/proxyRoutesUpdateDocumentSchema.ts";
import type { updateProxyRouteHeadersSchema } from "../schemas/updateProxyRouteHeadersSchema.ts";

/**
 * What `updateProxyRouteHandler` reads from the request.
 */
export interface IUpdateProxyRouteRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof proxyRoutePathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof updateProxyRouteHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof proxyRoutesUpdateDocumentSchema>;
}
