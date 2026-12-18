import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `getUserSession` (GET /organization/users/{userId}/sessions/{id}).
 */
export const getUserSessionPathSchema = z.object({
  userId: idSchema,
  id: idSchema,
});
