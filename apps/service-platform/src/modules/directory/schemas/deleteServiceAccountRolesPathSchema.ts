import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `deleteServiceAccountRoles` (DELETE /organization/service-accounts/{id}/relationships/roles).
 */
export const deleteServiceAccountRolesPathSchema = z.object({
  id: idSchema,
});
