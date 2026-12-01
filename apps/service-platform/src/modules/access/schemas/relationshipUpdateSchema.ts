import { z } from "zod";
import { relationshipSchema } from "./relationshipSchema.ts";

/**
 * The OpenAPI component `RelationshipUpdate`.
 */
export const relationshipUpdateSchema = z.object({
  operation: z.enum(["touch", "create", "delete"]),
  relationship: relationshipSchema,
});
