import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `listUserSessions` (GET /organization/users/{userId}/sessions).
 */
export const listUserSessionsPathSchema = z.object({
  userId: idSchema,
});
