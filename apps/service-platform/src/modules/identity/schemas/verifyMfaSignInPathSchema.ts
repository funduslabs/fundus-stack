import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `verifyMfaSignIn` (POST /auth/sign-ins/{id}/verify-mfa).
 */
export const verifyMfaSignInPathSchema = z.object({
  id: idSchema,
});
