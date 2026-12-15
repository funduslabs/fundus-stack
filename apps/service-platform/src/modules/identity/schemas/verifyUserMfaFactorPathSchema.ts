import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `verifyUserMfaFactor` (POST /auth/mfa-factors/{id}/verify).
 */
export const verifyUserMfaFactorPathSchema = z.object({
  id: idSchema,
});
