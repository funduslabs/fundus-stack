import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `getUserApplication` (GET /organization/users/{userId}/authorized-applications/{id}).
 */
export const getUserApplicationPathSchema = z.object({
  userId: idSchema,
  id: idSchema,
});
