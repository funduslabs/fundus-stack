import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `getSignIn` (GET /auth/sign-ins/{id}).
 */
export const getSignInPathSchema = z.object({
  id: idSchema,
});
