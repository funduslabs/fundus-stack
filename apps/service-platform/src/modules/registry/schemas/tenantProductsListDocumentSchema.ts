import { z } from "zod";
import { listLinksSchema } from "../../../shared/schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../shared/schemas/listMetaSchema.ts";
import { tenantProductsSchema } from "./tenantProductsSchema.ts";

/**
 * The OpenAPI component `TenantProductsListDocument`.
 */
export const tenantProductsListDocumentSchema = z.object({
  data: z.array(tenantProductsSchema),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});
