import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `getDelegation` (GET /auth/delegations/{id}).
 */
export const getDelegationPathSchema = z.object({
  id: idSchema,
});
