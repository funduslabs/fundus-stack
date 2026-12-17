import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of the operations on one gateway route (/gateway-routes/{id}).
 */
export const gatewayRoutePathSchema = z.object({
  id: idSchema,
});
