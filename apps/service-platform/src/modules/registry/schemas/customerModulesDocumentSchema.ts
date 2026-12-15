import { z } from "zod";
import { customerModulesSchema } from "./customerModulesSchema.ts";

/**
 * The OpenAPI component `CustomerModulesDocument`.
 */
export const customerModulesDocumentSchema = z.object({
  data: customerModulesSchema,
  included: z.array(z.record(z.string(), z.unknown())).optional(),
});
