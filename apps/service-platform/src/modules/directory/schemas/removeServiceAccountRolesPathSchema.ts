import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `removeServiceAccountRoles` (DELETE /organization/service-accounts/{id}/relationships/roles).
 */
export const removeServiceAccountRolesPathSchema = z.object({
  id: idSchema,
});
