import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `removeServiceAccountRoles` (DELETE /organization/service-accounts/{id}/relationships/roles).
 */
export const removeServiceAccountRolesPathSchema = z.object({
  id: idSchema,
});
