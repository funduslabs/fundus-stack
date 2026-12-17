import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `getUserSession` (GET /organization/users/{id}/sessions/{sessionId}).
 */
export const getUserSessionPathSchema = z.object({
  id: idSchema,
  sessionId: idSchema,
});
