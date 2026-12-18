import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `deleteUserSession` (DELETE /organization/users/{userId}/sessions/{id}).
 */
export const deleteUserSessionPathSchema = z.object({
  userId: idSchema,
  id: idSchema,
});
