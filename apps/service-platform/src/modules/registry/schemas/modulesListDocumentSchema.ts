import { z } from "zod";
import { listLinksSchema } from "../../../shared/schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../shared/schemas/listMetaSchema.ts";
import { modulesSchema } from "./modulesSchema.ts";

/**
 * The OpenAPI component `ModulesListDocument`.
 */
export const modulesListDocumentSchema = z.object({
  data: z.array(modulesSchema),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});
