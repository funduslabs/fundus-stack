import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `listUserSessions` (GET /organization/users/{id}/sessions).
 */
export const listUserSessionsPathSchema = z.object({
  id: idSchema,
});
