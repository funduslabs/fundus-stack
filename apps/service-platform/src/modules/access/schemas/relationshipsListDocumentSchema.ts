import { z } from "zod";
import { listLinksSchema } from "../../../shared/schemas/listLinksSchema.ts";
import { relationshipSchema } from "./relationshipSchema.ts";

/**
 * The OpenAPI component `RelationshipsListDocument`.
 */
export const relationshipsListDocumentSchema = z.object({
  data: z.array(
    z.object({
      type: z.literal("relationships"),
      id: z.string(),
      attributes: relationshipSchema.partial().optional(),
    }),
  ),
  links: listLinksSchema,
});
