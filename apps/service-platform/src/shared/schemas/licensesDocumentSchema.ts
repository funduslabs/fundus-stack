import { z } from "zod";
import { licensesSchema } from "./licensesSchema.ts";

/**
 * The OpenAPI component `LicensesDocument`.
 */
export const licensesDocumentSchema = z.object({
  data: licensesSchema,
  included: z.array(z.record(z.string(), z.unknown())).optional(),
});
