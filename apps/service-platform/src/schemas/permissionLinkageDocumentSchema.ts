import { z } from "zod";
import { permissionIdentifierSchema } from "./permissionIdentifierSchema.ts";

/**
 * The OpenAPI component `PermissionLinkageDocument`.
 */
export const permissionLinkageDocumentSchema = z.object({
  data: z.array(permissionIdentifierSchema),
});
