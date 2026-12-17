import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `decideAuthorization` (POST /auth/authorizations/{id}/decision).
 */
export const decideAuthorizationPathSchema = z.object({
  id: idSchema,
});
