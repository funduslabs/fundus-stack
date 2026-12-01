import { z } from "zod";
import { listLinksSchema } from "../../../shared/schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../shared/schemas/listMetaSchema.ts";
import { tenantsSchema } from "../../../shared/schemas/tenantsSchema.ts";

/**
 * The OpenAPI component `TenantsListDocument`.
 */
export const tenantsListDocumentSchema = z.object({
  data: z.array(tenantsSchema),
  included: z.array(z.record(z.string(), z.unknown())).optional(),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});
