import { z } from "zod";
import { listLinksSchema } from "../../../schemas/listLinksSchema.ts";
import { relationshipsAttributesSchema } from "./relationshipsAttributesSchema.ts";

/**
 * The OpenAPI component `RelationshipsListDocument`.
 */
export const relationshipsListDocumentSchema = z.object({
  data: z.array(
    z.object({
      type: z.literal("relationships"),
      id: z.string(),
      attributes: relationshipsAttributesSchema.optional(),
    }),
  ),
  links: listLinksSchema,
});
