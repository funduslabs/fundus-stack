import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `listTeamPermissions` (GET /organization/teams/{id}/relationships/permissions).
 */
export const listTeamPermissionsPathSchema = z.object({
  id: idSchema,
});
