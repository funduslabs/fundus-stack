import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `deleteUserMfaFactor` (DELETE /organization/users/{id}/mfa/{mfaId}).
 */
export const deleteUserMfaFactorPathSchema = z.object({
  id: idSchema,
  mfaId: idSchema,
});
