import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `revokeUserSessions` (DELETE /organization/users/{id}/sessions).
 */
export const revokeUserSessionsPathSchema = z.object({
  id: idSchema,
});
