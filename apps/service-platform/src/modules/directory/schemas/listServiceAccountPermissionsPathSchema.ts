import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `listServiceAccountPermissions` (GET /organization/service-accounts/{id}/relationships/permissions).
 */
export const listServiceAccountPermissionsPathSchema = z.object({
  id: idSchema,
});
