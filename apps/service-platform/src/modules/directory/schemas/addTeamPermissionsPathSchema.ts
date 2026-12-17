import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `addTeamPermissions` (POST /organization/teams/{id}/relationships/permissions).
 */
export const addTeamPermissionsPathSchema = z.object({
  id: idSchema,
});
