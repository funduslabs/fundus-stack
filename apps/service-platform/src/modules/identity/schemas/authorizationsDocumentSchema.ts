import { z } from "zod";
import { authorizationsSchema } from "./authorizationsSchema.ts";

/**
 * The OpenAPI component `AuthorizationsDocument`.
 */
export const authorizationsDocumentSchema = z.object({
  data: authorizationsSchema,
  included: z.array(z.record(z.string(), z.unknown())).optional(),
});
