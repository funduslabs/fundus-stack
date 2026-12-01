import { z } from "zod";
import { serviceAccountsSchema } from "./serviceAccountsSchema.ts";

/**
 * The OpenAPI component `ServiceAccountsDocument`.
 */
export const serviceAccountsDocumentSchema = z.object({
  data: serviceAccountsSchema,
  included: z.array(z.record(z.string(), z.unknown())).optional(),
});
