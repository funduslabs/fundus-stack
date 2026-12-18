import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `resetUserMfaFactor` (POST /organization/users/{userId}/mfa-factors/{id}/reset).
 */
export const resetUserMfaFactorPathSchema = z.object({
  userId: idSchema,
  id: idSchema,
});
