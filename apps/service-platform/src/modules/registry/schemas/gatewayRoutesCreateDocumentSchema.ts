import { z } from "zod";
import { gatewayRouteTargetSchema } from "./gatewayRouteTargetSchema.ts";

/**
 * The OpenAPI component `GatewayRoutesCreateDocument`.
 */
export const gatewayRoutesCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("gateway-routes"),
    attributes: z.object({
      target: gatewayRouteTargetSchema,
      url: z.url().max(2048),
      /** A public authority when left out. */
      certificateAuthority: z.string().min(1).max(65536).optional(),
      /** Off when left out. */
      isEnabled: z.boolean().optional(),
    }),
  }),
});
