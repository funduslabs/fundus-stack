import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `removeTeamPermissions` (DELETE /organization/teams/{id}/relationships/permissions).
 */
export const removeTeamPermissionsPathSchema = z.object({
  id: idSchema,
});
