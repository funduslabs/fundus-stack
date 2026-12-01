import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `createUserMfaFactor` (POST /organization/users/{id}/mfa).
 */
export const createUserMfaFactorPathSchema = z.object({
  id: idSchema,
});
