import type { z } from "zod";
import type { deleteGatewayRouteHeadersSchema } from "../schemas/deleteGatewayRouteHeadersSchema.ts";
import type { gatewayRoutePathSchema } from "../schemas/gatewayRoutePathSchema.ts";

/**
 * What `deleteGatewayRouteHandler` reads from the request.
 */
export interface DeleteGatewayRouteRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof gatewayRoutePathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof deleteGatewayRouteHeadersSchema>;
}
