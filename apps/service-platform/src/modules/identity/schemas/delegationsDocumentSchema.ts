import { z } from "zod";
import { delegationsSchema } from "./delegationsSchema.ts";

/**
 * The OpenAPI component `DelegationsDocument`.
 */
export const delegationsDocumentSchema = z.object({
  data: delegationsSchema,
  included: z.array(z.record(z.string(), z.unknown())).optional(),
});
