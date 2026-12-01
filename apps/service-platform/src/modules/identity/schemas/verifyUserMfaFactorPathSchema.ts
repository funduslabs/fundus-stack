import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `verifyUserMfaFactor` (POST /organization/users/{id}/mfa/{mfaId}/verify).
 */
export const verifyUserMfaFactorPathSchema = z.object({
  id: idSchema,
  mfaId: idSchema,
});
