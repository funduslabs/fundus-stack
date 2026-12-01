import { z } from "zod";
import { tenantsSchema } from "./tenantsSchema.ts";

/**
 * The OpenAPI component `TenantsDocument`.
 */
export const tenantsDocumentSchema = z.object({
  data: tenantsSchema,
  included: z.array(z.record(z.string(), z.unknown())).optional(),
});
