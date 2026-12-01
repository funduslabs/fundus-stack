import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `updateUser` (PATCH /organization/users/{id}).
 */
export const updateUserPathSchema = z.object({
  id: idSchema,
});
