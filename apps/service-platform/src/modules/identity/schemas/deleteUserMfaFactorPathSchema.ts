import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `deleteUserMfaFactor` (DELETE /auth/mfa-factors/{id}).
 */
export const deleteUserMfaFactorPathSchema = z.object({
  id: idSchema,
});
