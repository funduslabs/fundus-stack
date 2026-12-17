import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `revokeUserApplication` (DELETE /organization/users/{id}/applications/{applicationId}).
 */
export const revokeUserApplicationPathSchema = z.object({
  id: idSchema,
  applicationId: idSchema,
});
