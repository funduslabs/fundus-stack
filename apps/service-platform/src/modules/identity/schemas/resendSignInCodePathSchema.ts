import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `resendSignInCode` (POST /auth/sign-ins/{id}/resend-code).
 */
export const resendSignInCodePathSchema = z.object({
  id: idSchema,
});
