import { z } from "zod";
import { relationshipUpdateSchema } from "./relationshipUpdateSchema.ts";

/**
 * The OpenAPI component `RelationshipsPatch`.
 */
export const relationshipsPatchSchema = z.object({
  updates: z.array(relationshipUpdateSchema).min(1).max(1000),
});
