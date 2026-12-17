import { z } from "zod";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";
import { gatewayRouteTargetSchema } from "./gatewayRouteTargetSchema.ts";

/**
 * The OpenAPI component `GatewayRoutesAttributes`.
 */
export const gatewayRoutesAttributesSchema = z.object({
  /**
   * Read-only: set by the server, ignored in requests.
   */
  service: z.string().optional(),
  target: gatewayRouteTargetSchema.optional(),
  url: z.url().max(2048).optional(),
  certificateAuthority: z.string().min(1).max(65536).nullable().optional(),
  isEnabled: z.boolean().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  createdAt: timestampSchema.optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  updatedAt: timestampSchema.optional(),
});
