import { z } from "zod";
import { secretResolutionResultSchema } from "./secretResolutionResultSchema.ts";

/** The OpenAPI component `SecretResolutionDocument`: one result per entry, in the order of the request. */
export const secretResolutionDocumentSchema = z.object({
  meta: z.object({ secret: z.array(secretResolutionResultSchema) }),
});
