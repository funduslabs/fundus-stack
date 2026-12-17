import { z } from "zod";
import { listLinksSchema } from "../../../schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../schemas/listMetaSchema.ts";
import { tenantProductsSchema } from "./tenantProductsSchema.ts";

/**
 * The OpenAPI component `TenantProductsListDocument`.
 */
export const tenantProductsListDocumentSchema = z.object({
  data: z.array(tenantProductsSchema),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});
