import { z } from "zod";
import { rolesSchema } from "./rolesSchema.ts";

/**
 * The OpenAPI component `RolesDocument`.
 */
export const rolesDocumentSchema = z.object({
  data: rolesSchema,
  included: z.array(z.record(z.string(), z.unknown())).optional(),
});
