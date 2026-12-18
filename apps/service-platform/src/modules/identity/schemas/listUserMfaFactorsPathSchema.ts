import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `listUserMfaFactors` (GET /organization/users/{userId}/mfa-factors).
 */
export const listUserMfaFactorsPathSchema = z.object({
  userId: idSchema,
});
