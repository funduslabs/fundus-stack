import { z } from "zod";
import { signInsSchema } from "./signInsSchema.ts";

/**
 * The OpenAPI component `SignInsDocument`.
 */
export const signInsDocumentSchema = z.object({
  data: signInsSchema,
  included: z.array(z.record(z.string(), z.unknown())).optional(),
});
