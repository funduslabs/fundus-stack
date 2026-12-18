import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `listUserApplications` (GET /organization/users/{userId}/authorized-applications).
 */
export const listUserApplicationsPathSchema = z.object({
  userId: idSchema,
});
