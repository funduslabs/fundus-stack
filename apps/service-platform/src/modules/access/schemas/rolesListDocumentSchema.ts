import { z } from "zod";
import { listLinksSchema } from "../../../schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../schemas/listMetaSchema.ts";
import { rolesSchema } from "./rolesSchema.ts";

/**
 * The OpenAPI component `RolesListDocument`.
 */
export const rolesListDocumentSchema = z.object({
  data: z.array(rolesSchema),
  included: z.array(z.record(z.string(), z.unknown())).optional(),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});
