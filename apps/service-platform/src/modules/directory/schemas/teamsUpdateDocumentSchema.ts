import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";
import { toOneSchema } from "../../../shared/schemas/toOneSchema.ts";

/**
 * The OpenAPI component `TeamsUpdateDocument`.
 */
export const teamsUpdateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("teams"),
    id: idSchema,
    attributes: z.object({
      name: z.string().min(1).max(120).optional(),
      description: z.string().max(500).optional(),
      /**
       * Locked while `managedBy` is set (409 `managed_externally`).
       */
      externalId: z.string().max(255).nullable().optional(),
      /**
       * Only `null`: releases the team from its connector.
       */
      managedBy: z.null().optional(),
    }),
    relationships: z
      .object({
        parent: toOneSchema.optional(),
      })
      .optional(),
  }),
});
