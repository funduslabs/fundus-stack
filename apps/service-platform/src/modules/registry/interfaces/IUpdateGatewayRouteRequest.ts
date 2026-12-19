import type { z } from "zod";
import type { gatewayRoutePathSchema } from "../schemas/gatewayRoutePathSchema.ts";
import type { gatewayRoutesUpdateDocumentSchema } from "../schemas/gatewayRoutesUpdateDocumentSchema.ts";
import type { updateGatewayRouteHeadersSchema } from "../schemas/updateGatewayRouteHeadersSchema.ts";

/**
 * What `updateGatewayRouteHandler` reads from the request.
 */
export interface IUpdateGatewayRouteRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof gatewayRoutePathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof updateGatewayRouteHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof gatewayRoutesUpdateDocumentSchema>;
}
