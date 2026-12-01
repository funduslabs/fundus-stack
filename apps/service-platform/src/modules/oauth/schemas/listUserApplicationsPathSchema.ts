import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `listUserApplications` (GET /organization/users/{id}/applications).
 */
export const listUserApplicationsPathSchema = z.object({
  id: idSchema,
});
