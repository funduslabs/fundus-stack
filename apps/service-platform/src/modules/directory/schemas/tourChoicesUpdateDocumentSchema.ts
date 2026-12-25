import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * The OpenAPI component `TourChoicesUpdateDocument`. An answer cannot be
 * taken back, only changed to the other one.
 */
export const tourChoicesUpdateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("tour-choices"),
    id: idSchema,
    attributes: z.object({ choice: z.enum(["tour", "exploration"]) }).strict(),
  }),
});
