import { z } from "zod";
import { listLinksSchema } from "../../../schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../schemas/listMetaSchema.ts";
import { demoTenantsSchema } from "./demoTenantsSchema.ts";

/**
 * The OpenAPI component `DemoTenantsListDocument`.
 */
export const demoTenantsListDocumentSchema = z.object({
  data: z.array(demoTenantsSchema),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});
