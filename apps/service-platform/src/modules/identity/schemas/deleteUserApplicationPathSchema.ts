import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `deleteUserApplication` (DELETE /organization/users/{userId}/authorized-applications/{id}).
 */
export const deleteUserApplicationPathSchema = z.object({
  userId: idSchema,
  id: idSchema,
});
