import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `testIdentityProvider` (POST /identity-providers/{id}/test).
 */
export const testIdentityProviderPathSchema = z.object({
  id: idSchema,
});
