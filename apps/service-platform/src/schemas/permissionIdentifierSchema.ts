import { z } from "zod";
import { assignmentMetaSchema } from "./assignmentMetaSchema.ts";
import { permissionIdSchema } from "./permissionIdSchema.ts";

/**
 * The OpenAPI component `PermissionIdentifier`.
 */
export const permissionIdentifierSchema = z.object({
  type: z.literal("permissions"),
  id: permissionIdSchema,
  meta: assignmentMetaSchema.optional(),
});
