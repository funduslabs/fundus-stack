import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `revokeDelegation` (DELETE /auth/delegations/{id}).
 */
export const revokeDelegationPathSchema = z.object({
  id: idSchema,
});
