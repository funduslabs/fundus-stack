import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `getUserMfaFactor` (GET /auth/mfa-factors/{id}).
 */
export const getUserMfaFactorPathSchema = z.object({
  id: idSchema,
});
