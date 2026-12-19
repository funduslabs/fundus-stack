import { z } from "zod";
import { identityProvidersSchema } from "./identityProvidersSchema.ts";

/**
 * The OpenAPI component `IdentityProvidersDocument`.
 */
export const identityProvidersDocumentSchema = z.object({
  data: identityProvidersSchema,
  included: z.array(z.record(z.string(), z.unknown())).optional(),
});
