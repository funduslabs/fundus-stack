import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `enrollSignInMfa` (POST /auth/sign-ins/{id}/enroll-mfa).
 */
export const enrollSignInMfaPathSchema = z.object({
  id: idSchema,
});
