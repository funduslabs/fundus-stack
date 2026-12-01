import { z } from "zod";
import { applicationsSchema } from "./applicationsSchema.ts";

/**
 * The OpenAPI component `ApplicationsDocument`.
 */
export const applicationsDocumentSchema = z.object({
  data: applicationsSchema,
  included: z.array(z.record(z.string(), z.unknown())).optional(),
});
