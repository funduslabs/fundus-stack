import { z } from "zod";
import { recoveryCodeSetsSchema } from "./recoveryCodeSetsSchema.ts";

/**
 * The OpenAPI component `RecoveryCodeSetsDocument`.
 */
export const recoveryCodeSetsDocumentSchema = z.object({
  data: recoveryCodeSetsSchema,
  included: z.array(z.record(z.string(), z.unknown())).optional(),
});
