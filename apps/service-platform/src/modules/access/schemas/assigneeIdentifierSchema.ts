import { z } from "zod";
import { assignmentMetaSchema } from "../../../shared/schemas/assignmentMetaSchema.ts";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * The OpenAPI component `AssigneeIdentifier`.
 */
export const assigneeIdentifierSchema = z.object({
  type: z.enum(["users", "teams", "service-accounts"]),
  id: idSchema,
  meta: assignmentMetaSchema.optional(),
});
