import { z } from "zod";
import { listLinksSchema } from "../../../shared/schemas/listLinksSchema.ts";
import { relationshipSchema } from "./relationshipSchema.ts";

/**
 * The OpenAPI component `RelationshipsList`.
 */
export const relationshipsListSchema = z.object({
  relationships: z.array(relationshipSchema),
  links: listLinksSchema,
});
