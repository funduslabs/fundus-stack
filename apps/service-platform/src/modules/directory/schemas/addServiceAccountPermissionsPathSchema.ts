import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `addServiceAccountPermissions` (POST /organization/service-accounts/{id}/relationships/permissions).
 */
export const addServiceAccountPermissionsPathSchema = z.object({
  id: idSchema,
});
