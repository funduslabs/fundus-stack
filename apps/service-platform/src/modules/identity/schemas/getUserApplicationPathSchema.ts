import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `getUserApplication` (GET /organization/users/{id}/applications/{applicationId}).
 */
export const getUserApplicationPathSchema = z.object({
  id: idSchema,
  applicationId: idSchema,
});
