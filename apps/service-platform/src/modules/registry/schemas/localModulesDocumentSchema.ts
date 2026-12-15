import { z } from "zod";
import { localModulesSchema } from "./localModulesSchema.ts";

/**
 * The OpenAPI component `LocalModulesDocument`.
 */
export const localModulesDocumentSchema = z.object({
  data: localModulesSchema,
  included: z.array(z.record(z.string(), z.unknown())).optional(),
});
