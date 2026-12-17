import { z } from "zod";
import { listLinksSchema } from "./listLinksSchema.ts";
import { permissionIdentifierSchema } from "./permissionIdentifierSchema.ts";

/**
 * The OpenAPI component `PermissionLinkageListDocument`.
 */
export const permissionLinkageListDocumentSchema = z.object({
  data: z.array(permissionIdentifierSchema),
  links: listLinksSchema.optional(),
});
