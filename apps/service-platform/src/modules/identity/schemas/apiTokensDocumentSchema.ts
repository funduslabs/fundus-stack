import { z } from "zod";
import { apiTokensSchema } from "./apiTokensSchema.ts";

/**
 * The OpenAPI component `ApiTokensDocument`.
 */
export const apiTokensDocumentSchema = z.object({
  data: apiTokensSchema,
  included: z.array(z.record(z.string(), z.unknown())).optional(),
});
