import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `listServiceAccountRoles` (GET /organization/service-accounts/{id}/relationships/roles).
 */
export const listServiceAccountRolesPathSchema = z.object({
  id: idSchema,
});
