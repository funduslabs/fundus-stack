import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `addServiceAccountRoles` (POST /organization/service-accounts/{id}/relationships/roles).
 */
export const addServiceAccountRolesPathSchema = z.object({
  id: idSchema,
});
