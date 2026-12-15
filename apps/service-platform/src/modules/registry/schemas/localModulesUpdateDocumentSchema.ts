import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * The OpenAPI component `LocalModulesUpdateDocument`: the slug never changes.
 */
export const localModulesUpdateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("local-modules"),
    id: idSchema,
    attributes: z.object({
      url: z.url().max(2048).optional(),
      enabled: z.boolean().optional(),
    }),
  }),
});
