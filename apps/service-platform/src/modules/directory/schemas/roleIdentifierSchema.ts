import { z } from "zod";
import { assignmentMetaSchema } from "../../../shared/schemas/assignmentMetaSchema.ts";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * The OpenAPI component `RoleIdentifier`.
 */
export const roleIdentifierSchema = z.object({
  type: z.literal("roles"),
  id: idSchema,
  meta: assignmentMetaSchema.optional(),
});
