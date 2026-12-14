import { z } from "zod";

/**
 * The OpenAPI component `RelationshipUpdatesDocument`.
 */
export const relationshipUpdatesDocumentSchema = z.object({
  data: z.object({
    type: z.literal("relationship-updates"),
    id: z.string(),
  }),
});
