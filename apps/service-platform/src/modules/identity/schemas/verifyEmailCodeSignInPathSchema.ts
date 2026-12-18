import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `verifyEmailCodeSignIn` (POST /auth/sign-ins/{id}/verify-email-code).
 */
export const verifyEmailCodeSignInPathSchema = z.object({
  id: idSchema,
});
