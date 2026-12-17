import { z } from "zod";
import { listLinksSchema } from "../../../shared/schemas/listLinksSchema.ts";
import { roleIdentifierSchema } from "./roleIdentifierSchema.ts";

/**
 * The OpenAPI component `RoleLinkageListDocument`.
 */
export const roleLinkageListDocumentSchema = z.object({
  data: z.array(roleIdentifierSchema),
  links: listLinksSchema.optional(),
});
