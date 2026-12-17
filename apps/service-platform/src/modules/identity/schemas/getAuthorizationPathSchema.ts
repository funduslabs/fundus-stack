import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `getAuthorization` (GET /auth/authorizations/{id}).
 */
export const getAuthorizationPathSchema = z.object({
  id: idSchema,
});
