import { z } from "zod";
import { licensesSchema } from "./licensesSchema.ts";
import { listLinksSchema } from "./listLinksSchema.ts";
import { listMetaSchema } from "./listMetaSchema.ts";

/**
 * The OpenAPI component `LicensesListDocument`.
 */
export const licensesListDocumentSchema = z.object({
  data: z.array(licensesSchema),
  included: z.array(z.record(z.string(), z.unknown())).optional(),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});
