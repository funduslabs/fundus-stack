import { z } from "zod";
import { listLinksSchema } from "../../../schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../schemas/listMetaSchema.ts";
import { customerModulesSchema } from "./customerModulesSchema.ts";

/**
 * The OpenAPI component `CustomerModulesListDocument`.
 */
export const customerModulesListDocumentSchema = z.object({
  data: z.array(customerModulesSchema),
  included: z.array(z.record(z.string(), z.unknown())).optional(),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});
