import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `revokeUserSession` (DELETE /organization/users/{id}/sessions/{sessionId}).
 */
export const revokeUserSessionPathSchema = z.object({
  id: idSchema,
  sessionId: idSchema,
});
