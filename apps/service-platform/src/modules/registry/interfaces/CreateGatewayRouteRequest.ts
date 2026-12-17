import type { z } from "zod";
import type { createGatewayRouteHeadersSchema } from "../schemas/createGatewayRouteHeadersSchema.ts";
import type { gatewayRoutesCreateDocumentSchema } from "../schemas/gatewayRoutesCreateDocumentSchema.ts";

/**
 * What `createGatewayRouteHandler` reads from the request.
 */
export interface CreateGatewayRouteRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof createGatewayRouteHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof gatewayRoutesCreateDocumentSchema>;
}
