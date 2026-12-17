import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `getUserMfaFactor` (GET /auth/mfa-factors/{id}).
 */
export const getUserMfaFactorPathSchema = z.object({
  id: idSchema,
});
