import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `getIdentityProvider` (GET /identity-providers/{id}).
 */
export const getIdentityProviderPathSchema = z.object({
  id: idSchema,
});
