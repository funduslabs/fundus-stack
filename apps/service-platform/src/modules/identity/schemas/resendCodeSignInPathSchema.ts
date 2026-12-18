import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `resendCodeSignIn` (POST /auth/sign-ins/{id}/resend-code).
 */
export const resendCodeSignInPathSchema = z.object({
  id: idSchema,
});
