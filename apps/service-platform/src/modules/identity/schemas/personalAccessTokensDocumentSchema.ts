import { z } from "zod";
import { personalAccessTokensSchema } from "./personalAccessTokensSchema.ts";

/**
 * The OpenAPI component `PersonalAccessTokensDocument`.
 */
export const personalAccessTokensDocumentSchema = z.object({
  data: personalAccessTokensSchema,
  included: z.array(z.record(z.string(), z.unknown())).optional(),
});
