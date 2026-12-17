import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `revokeDelegation` (DELETE /auth/delegations/{id}).
 */
export const revokeDelegationPathSchema = z.object({
  id: idSchema,
});
