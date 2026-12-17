import type { z } from "zod";
import type { gatewayRoutePathSchema } from "../schemas/gatewayRoutePathSchema.ts";
import type { gatewayRoutesUpdateDocumentSchema } from "../schemas/gatewayRoutesUpdateDocumentSchema.ts";
import type { updateGatewayRouteHeadersSchema } from "../schemas/updateGatewayRouteHeadersSchema.ts";

/**
 * What `updateGatewayRouteHandler` reads from the request.
 */
export interface UpdateGatewayRouteRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof gatewayRoutePathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof updateGatewayRouteHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof gatewayRoutesUpdateDocumentSchema>;
}
