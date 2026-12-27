import type { z } from "zod";
import type { createProxyRouteHeadersSchema } from "../schemas/createProxyRouteHeadersSchema.ts";
import type { proxyRoutesCreateDocumentSchema } from "../schemas/proxyRoutesCreateDocumentSchema.ts";

/**
 * What `createProxyRouteHandler` reads from the request.
 */
export interface ICreateProxyRouteRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof createProxyRouteHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof proxyRoutesCreateDocumentSchema>;
}
