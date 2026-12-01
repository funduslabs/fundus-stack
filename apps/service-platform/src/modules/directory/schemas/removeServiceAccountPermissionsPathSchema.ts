import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `removeServiceAccountPermissions` (DELETE /organization/service-accounts/{id}/relationships/permissions).
 */
export const removeServiceAccountPermissionsPathSchema = z.object({
  id: idSchema,
});
