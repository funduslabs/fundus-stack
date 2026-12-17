import { z } from "zod";
import { listLinksSchema } from "../../../schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../schemas/listMetaSchema.ts";
import { productsSchema } from "./productsSchema.ts";

/**
 * The OpenAPI component `ProductsListDocument`.
 */
export const productsListDocumentSchema = z.object({
  data: z.array(productsSchema),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});
