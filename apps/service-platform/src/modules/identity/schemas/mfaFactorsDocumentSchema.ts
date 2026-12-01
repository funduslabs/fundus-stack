import { z } from "zod";
import { mfaFactorsSchema } from "./mfaFactorsSchema.ts";

/**
 * The OpenAPI component `MfaFactorsDocument`.
 */
export const mfaFactorsDocumentSchema = z.object({
  data: mfaFactorsSchema,
  included: z.array(z.record(z.string(), z.unknown())).optional(),
});
