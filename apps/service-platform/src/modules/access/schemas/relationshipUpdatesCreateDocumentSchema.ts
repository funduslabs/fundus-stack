import { z } from "zod";
import { relationshipUpdateSchema } from "./relationshipUpdateSchema.ts";

/**
 * The OpenAPI component `RelationshipUpdatesCreateDocument`.
 */
export const relationshipUpdatesCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("relationship-updates"),
    attributes: z.object({
      updates: z.array(relationshipUpdateSchema).min(1).max(1000),
    }),
  }),
});
