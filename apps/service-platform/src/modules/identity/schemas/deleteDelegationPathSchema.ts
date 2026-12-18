import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `deleteDelegation` (DELETE /auth/delegations/{id}).
 */
export const deleteDelegationPathSchema = z.object({
  id: idSchema,
});
