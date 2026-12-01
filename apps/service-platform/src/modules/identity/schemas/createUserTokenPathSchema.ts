import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `createUserToken` (POST /organization/users/{id}/tokens).
 */
export const createUserTokenPathSchema = z.object({
  id: idSchema,
});
