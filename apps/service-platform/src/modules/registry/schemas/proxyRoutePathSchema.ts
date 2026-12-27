import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of the operations on one proxy route (/proxy-routes/{id}).
 */
export const proxyRoutePathSchema = z.object({
  id: idSchema,
});
