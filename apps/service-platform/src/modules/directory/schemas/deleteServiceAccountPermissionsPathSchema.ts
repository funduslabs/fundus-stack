import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `deleteServiceAccountPermissions` (DELETE /organization/service-accounts/{id}/relationships/permissions).
 */
export const deleteServiceAccountPermissionsPathSchema = z.object({
  id: idSchema,
});
