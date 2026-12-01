import { z } from "zod";
import { permissionsSchema } from "./permissionsSchema.ts";

/**
 * The OpenAPI component `PermissionsDocument`.
 */
export const permissionsDocumentSchema = z.object({
  data: permissionsSchema,
  included: z.array(z.record(z.string(), z.unknown())).optional(),
});
