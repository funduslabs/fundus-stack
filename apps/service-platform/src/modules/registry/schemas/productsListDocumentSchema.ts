import { z } from "zod";
import { listLinksSchema } from "../../../shared/schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../shared/schemas/listMetaSchema.ts";
import { productsSchema } from "./productsSchema.ts";

/**
 * The OpenAPI component `ProductsListDocument`.
 */
export const productsListDocumentSchema = z.object({
  data: z.array(productsSchema),
  included: z.array(z.record(z.string(), z.unknown())).optional(),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.extend({ salesEmail: z.email().optional() }).optional(),
});
