import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `updateIdentityProvider` (PATCH /identity-providers/{id}).
 */
export const updateIdentityProviderPathSchema = z.object({
  id: idSchema,
});
