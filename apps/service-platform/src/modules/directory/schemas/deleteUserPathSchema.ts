import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `deleteUser` (DELETE /organization/users/{id}).
 */
export const deleteUserPathSchema = z.object({
  id: idSchema,
});
