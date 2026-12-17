import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `getUser` (GET /organization/users/{id}).
 */
export const getUserPathSchema = z.object({
  id: idSchema,
});
