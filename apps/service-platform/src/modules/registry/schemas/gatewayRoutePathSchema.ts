import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of the operations on one gateway route (/gateway-routes/{id}).
 */
export const gatewayRoutePathSchema = z.object({
  id: idSchema,
});
