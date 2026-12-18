import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `deleteUserSessions` (DELETE /organization/users/{userId}/sessions).
 */
export const deleteUserSessionsPathSchema = z.object({
  userId: idSchema,
});
