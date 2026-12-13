import { z } from "zod";
import { productsSchema } from "./productsSchema.ts";

/**
 * The OpenAPI component `ProductsDocument`.
 */
export const productsDocumentSchema = z.object({
  data: productsSchema,
});
