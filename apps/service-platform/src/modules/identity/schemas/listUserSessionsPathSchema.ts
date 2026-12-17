import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `listUserSessions` (GET /organization/users/{id}/sessions).
 */
export const listUserSessionsPathSchema = z.object({
  id: idSchema,
});
