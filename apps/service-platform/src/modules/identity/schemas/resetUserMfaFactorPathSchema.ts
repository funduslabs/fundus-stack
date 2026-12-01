import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `resetUserMfaFactor` (POST /organization/users/{id}/mfa/{mfaId}/reset).
 */
export const resetUserMfaFactorPathSchema = z.object({
  id: idSchema,
  mfaId: idSchema,
});
