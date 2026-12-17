import type { z } from "zod";
import type { gatewayRoutePathSchema } from "../schemas/gatewayRoutePathSchema.ts";
import type { getGatewayRouteQuerySchema } from "../schemas/getGatewayRouteQuerySchema.ts";

/**
 * What `getGatewayRouteHandler` reads from the request.
 */
export interface GetGatewayRouteRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof gatewayRoutePathSchema>;
  /** The validated query parameters. */
  readonly query: z.output<typeof getGatewayRouteQuerySchema>;
}
