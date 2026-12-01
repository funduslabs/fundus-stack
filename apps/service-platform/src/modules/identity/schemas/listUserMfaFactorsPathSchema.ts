import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `listUserMfaFactors` (GET /organization/users/{id}/mfa).
 */
export const listUserMfaFactorsPathSchema = z.object({
  id: idSchema,
});
