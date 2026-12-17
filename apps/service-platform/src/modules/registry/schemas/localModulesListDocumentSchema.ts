import { z } from "zod";
import { listLinksSchema } from "../../../schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../schemas/listMetaSchema.ts";
import { localModulesSchema } from "./localModulesSchema.ts";

/**
 * The OpenAPI component `LocalModulesListDocument`.
 */
export const localModulesListDocumentSchema = z.object({
  data: z.array(localModulesSchema),
  included: z.array(z.record(z.string(), z.unknown())).optional(),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});
