import { z } from "zod";
import { serviceAccountCredentialsSchema } from "./serviceAccountCredentialsSchema.ts";

/**
 * The OpenAPI component `ServiceAccountCredentialsDocument`.
 */
export const serviceAccountCredentialsDocumentSchema = z.object({
  data: serviceAccountCredentialsSchema,
  included: z.array(z.record(z.string(), z.unknown())).optional(),
});
