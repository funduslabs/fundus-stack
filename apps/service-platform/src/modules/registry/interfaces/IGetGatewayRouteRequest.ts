import type { z } from "zod";
import type { gatewayRoutePathSchema } from "../schemas/gatewayRoutePathSchema.ts";
import type { getGatewayRouteQuerySchema } from "../schemas/getGatewayRouteQuerySchema.ts";

/**
 * What `getGatewayRouteHandler` reads from the request.
 */
export interface IGetGatewayRouteRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof gatewayRoutePathSchema>;
  /** The validated query parameters. */
  readonly query: z.infer<typeof getGatewayRouteQuerySchema>;
}
