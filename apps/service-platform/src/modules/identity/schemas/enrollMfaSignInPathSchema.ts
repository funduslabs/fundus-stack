import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `enrollMfaSignIn` (POST /auth/sign-ins/{id}/enroll-mfa).
 */
export const enrollMfaSignInPathSchema = z.object({
  id: idSchema,
});
