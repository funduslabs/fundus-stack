import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `verifySignInMfa` (POST /auth/sign-ins/{id}/verify-mfa).
 */
export const verifySignInMfaPathSchema = z.object({
  id: idSchema,
});
