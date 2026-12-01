import { z } from "zod";
import { toOneSchema } from "../../../shared/schemas/toOneSchema.ts";

/**
 * The OpenAPI component `TeamsCreateDocument`.
 */
export const teamsCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("teams"),
    attributes: z.object({
      name: z.string().min(1).max(120),
      description: z.string().max(500).optional(),
      externalId: z.string().max(255).nullable().optional(),
    }),
    relationships: z
      .object({
        parent: toOneSchema.optional(),
      })
      .optional(),
  }),
});
