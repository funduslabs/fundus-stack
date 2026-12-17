import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `getSignIn` (GET /auth/sign-ins/{id}).
 */
export const getSignInPathSchema = z.object({
  id: idSchema,
});
