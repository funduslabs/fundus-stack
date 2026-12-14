import { z } from "zod";
import { listLinksSchema } from "../../../shared/schemas/listLinksSchema.ts";

/**
 * The OpenAPI component `ResourcesListDocument`.
 */
export const resourcesListDocumentSchema = z.object({
  data: z.array(
    z.object({
      type: z.literal("resources"),
      id: z.string(),
      attributes: z.object({ resourceType: z.string().optional() }).optional(),
    }),
  ),
  links: listLinksSchema,
});
