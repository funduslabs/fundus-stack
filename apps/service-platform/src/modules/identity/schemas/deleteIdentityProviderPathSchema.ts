import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `deleteIdentityProvider` (DELETE /identity-providers/{id}).
 */
export const deleteIdentityProviderPathSchema = z.object({
  id: idSchema,
});
