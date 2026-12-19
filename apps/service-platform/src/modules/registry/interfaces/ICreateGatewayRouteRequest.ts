import type { z } from "zod";
import type { createGatewayRouteHeadersSchema } from "../schemas/createGatewayRouteHeadersSchema.ts";
import type { gatewayRoutesCreateDocumentSchema } from "../schemas/gatewayRoutesCreateDocumentSchema.ts";

/**
 * What `createGatewayRouteHandler` reads from the request.
 */
export interface ICreateGatewayRouteRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof createGatewayRouteHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof gatewayRoutesCreateDocumentSchema>;
}
