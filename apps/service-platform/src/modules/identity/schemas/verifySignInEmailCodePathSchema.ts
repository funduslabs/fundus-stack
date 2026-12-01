import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `verifySignInEmailCode` (POST /auth/sign-ins/{id}/verify-email-code).
 */
export const verifySignInEmailCodePathSchema = z.object({
  id: idSchema,
});
