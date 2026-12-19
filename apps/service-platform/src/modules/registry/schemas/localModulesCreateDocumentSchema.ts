import { z } from "zod";
import { localModuleSlugSchema } from "./localModuleSlugSchema.ts";

/**
 * The OpenAPI component `LocalModulesCreateDocument`.
 */
export const localModulesCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("local-modules"),
    attributes: z.object({
      slug: localModuleSlugSchema,
      url: z.url().max(2048),
      isEnabled: z.boolean().optional(),
    }),
  }),
});
