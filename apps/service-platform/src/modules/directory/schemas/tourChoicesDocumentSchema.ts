import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * The OpenAPI component `TourChoicesDocument`.
 */
export const tourChoicesDocumentSchema = z.object({
  data: z.object({
    type: z.literal("tour-choices"),
    id: idSchema,
    attributes: z.object({
      isAsked: z.boolean().optional(),
      choice: z.enum(["tour", "exploration"]).optional(),
    }),
    links: z.object({ self: z.string() }).optional(),
  }),
});
