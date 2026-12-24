import { z } from "zod";
import { demoTenantsSchema } from "./demoTenantsSchema.ts";

/**
 * The OpenAPI component `DemoTenantsDocument`.
 */
export const demoTenantsDocumentSchema = z.object({
  data: demoTenantsSchema,
});
