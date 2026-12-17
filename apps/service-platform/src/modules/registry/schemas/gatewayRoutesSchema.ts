import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { gatewayRoutesAttributesSchema } from "./gatewayRoutesAttributesSchema.ts";

/**
 * The OpenAPI component `GatewayRoutes`.
 */
export const gatewayRoutesSchema = z.object({
  type: z.literal("gateway-routes"),
  id: idSchema,
  attributes: gatewayRoutesAttributesSchema,
  links: z
    .object({
      self: z.string().optional(),
    })
    .optional(),
});
